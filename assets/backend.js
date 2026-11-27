/* Comments (on blog posts) and the contact form.
   Both talk to the site-api backend (a Cloudflare Worker). See README.md, "Comments and contact form".

   Comments belong to the post whose URL they were written on: /posts/how-to-learn-physics.html
   -> "how-to-learn-physics". A post only ever loads its own comments, so they can't show up on other posts. */
(function () {
  "use strict";

  var IS_LOCAL = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  var CONFIG = IS_LOCAL
    ? { // Local testing: `npm run dev` in site-api, plus Cloudflare's always-pass Turnstile test key.
        api: "http://127.0.0.1:8787",
        turnstileSiteKey: "1x00000000000000000000AA"
      }
    : { // The live backend (site-api) and the Turnstile site key (public; the secret half lives on Cloudflare).
        api: "https://site-api.thunderethan1.workers.dev",
        turnstileSiteKey: "0x4AAAAAAF9MuSkX-Q_2RVEO"
      };
  var CONFIGURED = CONFIG.api.indexOf("REPLACE-ME") === -1 && CONFIG.turnstileSiteKey.indexOf("REPLACE-ME") === -1;
  var SLUG_RE = /^[a-z0-9][a-z0-9-]{0,99}$/;

  // ---------- Turnstile (spam check), loaded once and shared by every form on the page ----------
  var turnstilePromise = null;
  function loadTurnstile() {
    if (!turnstilePromise) {
      turnstilePromise = new Promise(function (resolve, reject) {
        window.__onTurnstileLoad = function () { resolve(window.turnstile); };
        var s = document.createElement("script");
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__onTurnstileLoad";
        s.async = true;
        s.onerror = function () { turnstilePromise = null; reject(new Error("Turnstile failed to load")); };
        document.head.appendChild(s);
      });
    }
    return turnstilePromise;
  }

  // Wires a form up to the backend. getBody() returns the JSON to send, or a string error message.
  function connectForm(form, path, getBody, onSuccess) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector('button[type="submit"]');
    var widgetBox = form.querySelector(".turnstile-box");
    var widgetId = null;

    function say(text, kind) {
      status.textContent = text;
      status.className = "form-status" + (kind ? " " + kind : "");
    }

    loadTurnstile().then(function (ts) {
      widgetId = ts.render(widgetBox, { sitekey: CONFIG.turnstileSiteKey, theme: "light", size: "flexible" });
    }).catch(function () {
      say("The spam check couldn't load. If you use an ad blocker, try allowing challenges.cloudflare.com.", "error");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var body = getBody();
      if (typeof body === "string") { say(body, "error"); return; }
      var token = widgetId !== null && window.turnstile ? window.turnstile.getResponse(widgetId) : "";
      if (!token) { say("Please wait for the spam check to finish, then try again.", "error"); return; }
      body.token = token;
      body.website = form.elements.website ? form.elements.website.value : ""; // honeypot

      button.disabled = true;
      say("Sending…");
      fetch(CONFIG.api + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) { return { ok: res.ok, data: data }; });
        })
        .then(function (r) {
          if (!r.ok) throw new Error(r.data.error || "Something went wrong. Please try again.");
          form.reset();
          onSuccess(say);
        })
        .catch(function (err) {
          say(err && err.message && err.message !== "Failed to fetch" ? err.message
            : "Couldn't reach the server. Please try again in a minute.", "error");
        })
        .then(function () {
          button.disabled = false;
          if (widgetId !== null && window.turnstile) window.turnstile.reset(widgetId); // each token works once
        });
    });
  }

  function value(form, name) { return (form.elements[name].value || "").trim(); }

  // ---------- Comments ----------
  function postSlug() {
    var m = location.pathname.match(/\/posts\/([^\/]+?)(?:\.html)?\/?$/i);
    var slug = "";
    try { slug = m ? decodeURIComponent(m[1]).toLowerCase() : ""; } catch (e) { /* malformed URL: no comments */ }
    return SLUG_RE.test(slug) ? slug : null;
  }

  function formatDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  // Built with textContent only: whatever someone types is shown as plain text, never run as HTML.
  function renderComment(c) {
    var li = document.createElement("li");
    li.className = "comment";
    var head = document.createElement("div");
    head.className = "comment-head";
    var name = document.createElement("strong");
    name.textContent = c.name;
    var time = document.createElement("time");
    time.dateTime = c.created_at;
    time.textContent = formatDate(c.created_at);
    head.appendChild(name);
    head.appendChild(time);
    var body = document.createElement("p");
    body.className = "comment-body";
    body.textContent = c.body;
    li.appendChild(head);
    li.appendChild(body);
    return li;
  }

  var COMMENTS_HTML =
    '<h2 id="comments-title">Comments</h2>' +
    '<p class="comments-loading">Loading comments…</p>' +
    '<ol class="comment-list" hidden></ol>' +
    '<form class="comment-form form" novalidate>' +
    '  <h3>Leave a comment</h3>' +
    '  <div class="field"><label for="c-name">Name</label>' +
    '    <input id="c-name" name="name" type="text" maxlength="80" autocomplete="name" required></div>' +
    '  <div class="field"><label for="c-body">Comment</label>' +
    '    <textarea id="c-body" name="body" rows="5" maxlength="4000" required></textarea></div>' +
    '  <div class="hp" aria-hidden="true"><label>Leave this empty <input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>' +
    '  <div class="turnstile-box"></div>' +
    '  <p class="form-hint">Comments appear after I approve them. Please keep it kind.</p>' +
    '  <div class="btn-row"><button class="btn primary" type="submit">Post comment</button></div>' +
    '  <p class="form-status" role="status" aria-live="polite"></p>' +
    '</form>';

  function setUpComments(section) {
    var slug = postSlug();
    if (!slug || !CONFIGURED) return; // stays hidden
    section.innerHTML = COMMENTS_HTML; // fixed markup only, no visitor text
    section.setAttribute("aria-labelledby", "comments-title");
    section.hidden = false;

    var loading = section.querySelector(".comments-loading");
    var list = section.querySelector(".comment-list");

    fetch(CONFIG.api + "/comments?post=" + encodeURIComponent(slug))
      .then(function (res) { if (!res.ok) throw new Error(); return res.json(); })
      .then(function (data) {
        var comments = (data && data.comments) || [];
        if (!comments.length) { loading.textContent = "No comments yet. Be the first!"; return; }
        loading.remove();
        comments.forEach(function (c) { list.appendChild(renderComment(c)); });
        list.hidden = false;
      })
      .catch(function () { loading.textContent = "Comments couldn't load right now."; });

    var form = section.querySelector(".comment-form");
    connectForm(form, "/comments", function () {
      var name = value(form, "name"), body = value(form, "body");
      if (!name) return "Please enter your name.";
      if (!body) return "Please write a comment.";
      return { post: slug, name: name, body: body };
    }, function (say) {
      say("Thanks! Your comment will show up here once I've approved it.", "ok");
    });
  }

  // ---------- Consulting forms (consulting-request.html, consulting-volunteer.html) ----------
  // <form data-apply="project|volunteer">. Every named field is sent as an answer; the backend keeps
  // only the fields it knows for that kind. Checkbox groups (same name) are joined with ", ".
  function labelFor(form, el) {
    var group = el.closest("fieldset");
    if (group && el.type === "checkbox") return group.querySelector("legend").textContent.replace(/\s*\*$/, "");
    var label = form.querySelector('label[for="' + el.id + '"]');
    return label ? label.textContent.replace(/\s*\*$/, "") : el.name;
  }

  // Optional resume upload: read into base64 as soon as it's picked, so the submit handler stays synchronous.
  var RESUME_MAX = 2 * 1024 * 1024;
  var RESUME_EXT = /\.(pdf|docx?)$/i;
  function setUpResume(form, input) {
    var hint = input.parentNode.querySelector(".hint");
    var hintText = hint ? hint.textContent : "";
    form._resume = null;
    function note(text, bad) { if (hint) { hint.textContent = text; hint.className = "hint" + (bad ? " bad" : ""); } }
    input.addEventListener("change", function () {
      form._resume = null;
      var file = input.files && input.files[0];
      if (!file) { note(hintText); return; }
      if (!RESUME_EXT.test(file.name)) { input.value = ""; note("That file type isn't supported. Please attach a PDF or Word document.", true); return; }
      if (file.size > RESUME_MAX) { input.value = ""; note("That file is over 2 MB. Please attach a smaller one.", true); return; }
      form._resume = "reading";
      note("Attaching " + file.name + "…");
      var reader = new FileReader();
      reader.onload = function () {
        form._resume = { name: file.name, data: String(reader.result).split(",")[1] || "" };
        note("Attached: " + file.name);
      };
      reader.onerror = function () { input.value = ""; form._resume = null; note("Couldn't read that file. Please try again.", true); };
      reader.readAsDataURL(file);
    });
    form._resetResume = function () { form._resume = null; note(hintText); };
  }

  function setUpApplication(form) {
    var kind = form.getAttribute("data-apply");
    if (!CONFIGURED) {
      form.hidden = true;
      var fallback = document.querySelector("[data-apply-fallback]");
      if (fallback) fallback.hidden = false;
      return;
    }
    var resumeInput = form.querySelector('input[type="file"][name="resume"]');
    if (resumeInput) setUpResume(form, resumeInput);
    connectForm(form, "/apply", function () {
      if (form._resume === "reading") return "Your resume is still attaching. Try again in a second.";
      var answers = {}, missing = [];
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.name === "website" || el.type === "submit" || el.type === "file" || el.closest(".hp")) return;
        if (el.type === "checkbox") {
          if (el.checked) answers[el.name] = answers[el.name] ? answers[el.name] + ", " + el.value : el.value;
          else if (!(el.name in answers)) answers[el.name] = "";
          return;
        }
        if (el.type === "radio") { if (el.checked) answers[el.name] = el.value; else if (!(el.name in answers)) answers[el.name] = ""; return; }
        answers[el.name] = (el.value || "").trim();
        if (el.required && !answers[el.name]) missing.push(labelFor(form, el));
      });
      form.querySelectorAll("fieldset[data-required]").forEach(function (fs) {
        var name = fs.querySelector("input").name;
        if (!answers[name]) missing.push(labelFor(form, fs.querySelector("input")));
      });
      if (missing.length) return "Please fill in: " + missing.join("; ").replace(/[^?]$/, "$&.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email)) return "Please enter a valid email so I can reply.";
      var name = answers.name, email = answers.email;
      delete answers.name; delete answers.email;
      var body = { kind: kind, name: name, email: email, answers: answers };
      if (form._resume) body.resume = form._resume;
      return body;
    }, function (say) {
      if (form._resetResume) form._resetResume();
      say(kind === "volunteer"
        ? "Thanks for applying! I read every application and will email you soon."
        : "Thanks! I got your request and will email you within a week to set up a call.", "ok");
      form.querySelector(".form-status").scrollIntoView({ block: "center" });
    });
  }

  var commentsSection = document.getElementById("comments");
  if (commentsSection) setUpComments(commentsSection);
  var applyForm = document.querySelector("form[data-apply]");
  if (applyForm) setUpApplication(applyForm);
})();
