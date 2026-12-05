/* UGC portfolio (ugc.html).

   To add or change a sample, edit SAMPLES. Each one is a 9:16 card.
     {
       title:  "Does this power bank hold 10,000 mAh?",
       format: "Lab test",                 // problem → product, skeptic, unboxing, testimonial, ...
       length: "35s",
       niche:  "Tech & apps",              // must match a filter button: "Tech & apps", "AI tools", "Money", "Lifestyle"
       hooks:  ["Hook A", "Hook B", "Hook C"],
       beats:  [["0–3s", "What happens"], ...],
       src:    "assets/ugc/power-bank.mp4", // optional. Without it the card shows as a storyboard
       poster: "assets/ugc/power-bank.jpg", // optional still frame for the video
       featured: true                      // optional. Shows the "Signature format" badge
     }
   Put video files in assets/ugc/. Keep each clip under about 15 MB (export at 1080x1920, H.264). */
var SAMPLES = [
  {
    title: "Does this power bank hold 10,000 mAh?",
    format: "Lab test", length: "35s", niche: "Tech & apps", featured: true,
    hooks: [
      "This power bank says 10,000 mAh. I measured it.",
      "I put a $25 power bank on a lab bench.",
      "Stop trusting the number on the box."
    ],
    beats: [
      ["0–3s", "Hook to camera, product in hand"],
      ["3–12s", "Drain it into a USB meter, as a timelapse"],
      ["12–25s", "The real number, and why it reads lower"],
      ["25–35s", "Who it's still great for, and one thing I'd change"]
    ]
  },
  {
    title: "The tab hoarder fix",
    format: "Problem → product", length: "24s", niche: "Tech & apps",
    hooks: [
      "I had 87 tabs open. Again.",
      "Your laptop isn't slow. You have 87 tabs open.",
      "This is what 87 tabs does to a laptop."
    ],
    beats: [
      ["0–3s", "Hook over a screen full of tabs"],
      ["3–8s", "The fan spins up, the browser freezes"],
      ["8–18s", "The app groups everything in one click"],
      ["18–24s", "Clean screen, app named on camera, link below"]
    ]
  },
  {
    title: "The budgeting app that stayed",
    format: "Skeptic", length: "30s", niche: "Money",
    hooks: [
      "I quit every budgeting app by February.",
      "I've deleted four budgeting apps. This one stayed.",
      "Budgeting apps don't work for me. Except one."
    ],
    beats: [
      ["0–3s", "Hook to camera, thumb over Delete App"],
      ["3–8s", "Why the others failed: too much logging"],
      ["8–18s", "Screen demo on sample data: it sorts itself"],
      ["18–30s", "Still using it in March, and the link"]
    ]
  },
  {
    title: "Eleven subscriptions, four used",
    format: "Before / after", length: "25s", niche: "Money",
    hooks: [
      "I was paying for 11 subscriptions. I used 4.",
      "This app found $63 a month I was wasting.",
      "Check your subscriptions before you scroll past this."
    ],
    beats: [
      ["0–3s", "Hook with the full list on screen"],
      ["3–12s", "Connect the app (sample data)"],
      ["12–20s", "The cancel list, one tap each"],
      ["20–25s", "Monthly total, before and after"]
    ]
  },
  {
    title: "Six weeks with an AI note-taker",
    format: "Testimonial", length: "45s", niche: "AI tools",
    hooks: [
      "Six weeks ago I stopped taking notes in lecture.",
      "I let an AI take my grad school notes for six weeks.",
      "My notes got better when I stopped writing them."
    ],
    beats: [
      ["0–3s", "Hook to camera, laptop closed"],
      ["3–15s", "Week one: what I expected"],
      ["15–35s", "Week six: what changed, and one real con"],
      ["35–45s", "Who it's for, and who should skip it"]
    ]
  },
  {
    title: "Lecture to flashcards in 20 seconds",
    format: "No-face demo", length: "20s", niche: "AI tools",
    hooks: [
      "Watch a 50-minute lecture turn into flashcards.",
      "I didn't make a single one of these flashcards.",
      "Studying smarter looks like this."
    ],
    beats: [
      ["0–3s", "Hook burned in over the screen recording"],
      ["3–14s", "Upload, cards appear, captions explain"],
      ["14–20s", "Quiz myself, app name and link"]
    ]
  },
  {
    title: "The $30 desk fix",
    format: "Unboxing", length: "15s", niche: "Tech & apps",
    hooks: [
      "My desk had seven cables. Now it has one.",
      "The $30 thing that fixed my desk.",
      "Unboxing the least exciting thing I love."
    ],
    beats: [
      ["0–3s", "Box opens, product in hand by second 3"],
      ["3–10s", "Set up in one take"],
      ["10–15s", "Desk before and after"]
    ]
  },
  {
    title: "A grad student's morning",
    format: "Day in the life", length: "30s", niche: "Lifestyle",
    hooks: [
      "6:40 a.m. in Boston, grad school edition.",
      "The three things that run my mornings.",
      "My morning routine, minus the 5 a.m. stuff."
    ],
    beats: [
      ["0–3s", "Hook over the first shot of the day"],
      ["3–22s", "Coffee, commute, desk, with the product as step two"],
      ["22–30s", "The one thing I'd keep, and the link"]
    ]
  }
];

/* The 30-second ad in "How a 30-second ad is built" */
var BEATS = [
  { name: "Hook", from: 0, to: 3, job: "Stop the scroll. This part gets three versions.",
    caption: "I quit every budgeting app by February.", shot: "Face to camera. Thumb over Delete App." },
  { name: "Problem", from: 3, to: 8, job: "Name a pain the viewer already has.",
    caption: "Too many categories. I stopped logging by week three.", shot: "Screen recording: a spreadsheet with 40 categories." },
  { name: "Demo", from: 8, to: 18, job: "Show it working instead of describing it.",
    caption: "This one sorts my spending itself. I check it once a week.", shot: "Screen recording on sample data: transactions sort themselves." },
  { name: "Proof", from: 18, to: 25, job: "One honest, specific result.",
    caption: "It's March. I still open it every Sunday.", shot: "Calendar on March, then the weekly summary." },
  { name: "CTA", from: 25, to: 30, job: "Tell them what to do next.",
    caption: "If you're a February quitter too, it's linked below.", shot: "Face to camera, pointing down at the link." }
];

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* Write a caption word by word. Words with a digit get the highlight color. */
  function setCaption(node, text) {
    node.textContent = "";
    text.split(" ").forEach(function (word, i) {
      var w = el("span", /\d/.test(word) ? "w hl" : "w", word);
      w.style.setProperty("--d", (i * 0.085).toFixed(3) + "s");
      node.appendChild(w);
      node.appendChild(document.createTextNode(" "));
    });
  }

  function fmtTime(s) {
    var whole = Math.floor(s);
    return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
  }

  /* ---------- Mail links: prefill what to send ---------- */
  var body = "Hi Ethan,\n\nProduct link:\nHow many videos, and how long:\nWhere they'll run (organic, paid ads, whitelisting):\nDeadline:\n";
  document.querySelectorAll("[data-mailto]").forEach(function (a) {
    a.href = "mailto:ethanwhiiite@gmail.com?subject=" + encodeURIComponent("UGC project") + "&body=" + encodeURIComponent(body);
  });

  /* ---------- Hero: one body, three hooks ---------- */
  (function hookDemo() {
    var root = document.querySelector("[data-hook-demo]");
    if (!root) return;
    var HOOKS = SAMPLES[0].hooks;
    var BODY = "Measured: 6,480 mAh. Here's where the rest went.";
    var METER_END = 6480;
    var caption = root.querySelector("[data-caption]");
    var phase = root.querySelector("[data-phase]");
    var ring = root.querySelector("[data-ring]");
    var ringNum = root.querySelector("[data-ring-num]");
    var timecode = root.querySelector("[data-timecode]");
    var meter = root.querySelector("[data-meter]");
    var hookBtns = root.querySelectorAll("[data-hook]");
    var pauseBtn = root.querySelector("[data-pause]");
    var timers = [];
    var current = 0;
    var userPaused = false;
    var offscreen = false;
    var raf = 0;

    function clear() {
      timers.forEach(clearTimeout);
      timers = [];
      cancelAnimationFrame(raf);
    }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function running() { return !reduceMotion && !userPaused && !offscreen; }

    function markHook(i) {
      hookBtns.forEach(function (b, j) { b.setAttribute("aria-pressed", String(i === j)); });
    }

    function showHook(i) {
      clear();
      current = i;
      root.classList.remove("is-body");
      markHook(i);
      phase.textContent = "Hook " + "ABC"[i];
      setCaption(caption, HOOKS[i]);
      meter.textContent = "0";
      timecode.textContent = "0:00";
      ringNum.textContent = "3";
      ring.classList.remove("run");
      void ring.getBoundingClientRect(); // restart the ring animation
      if (!running()) return;
      ring.classList.add("run");
      [1, 2].forEach(function (s) {
        later(function () { ringNum.textContent = String(3 - s); timecode.textContent = fmtTime(s); }, s * 1000);
      });
      later(showBody, 3000);
    }

    function showBody() {
      root.classList.add("is-body");
      phase.textContent = "Body, same for all three";
      setCaption(caption, BODY);
      var start = performance.now();
      (function tick(now) {
        var t = Math.min(1, (now - start) / 2600);
        var eased = 1 - Math.pow(1 - t, 3);
        meter.textContent = Math.round(METER_END * eased).toLocaleString("en-US");
        timecode.textContent = fmtTime(3 + t * 4);
        if (t < 1) raf = requestAnimationFrame(tick);
      })(start);
      later(function () { showHook((current + 1) % HOOKS.length); }, 4600);
    }

    hookBtns.forEach(function (b) {
      b.addEventListener("click", function () { showHook(Number(b.dataset.hook)); });
    });

    if (reduceMotion) {
      pauseBtn.hidden = true;
    } else {
      pauseBtn.addEventListener("click", function () {
        userPaused = !userPaused;
        pauseBtn.setAttribute("aria-pressed", String(userPaused));
        pauseBtn.textContent = userPaused ? "Play" : "Pause";
        showHook(current);
      });
      // Stop the loop while the hero is scrolled away
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          var wasOff = offscreen;
          offscreen = !entries[0].isIntersecting;
          if (offscreen) clear();
          else if (wasOff) showHook(current);
        }).observe(root);
      }
    }
    showHook(0);
  })();

  /* ---------- Samples reel ---------- */
  (function reel() {
    var list = document.querySelector("[data-reel]");
    if (!list) return;
    var prev = document.querySelector("[data-reel-prev]");
    var next = document.querySelector("[data-reel-next]");
    var lightbox = document.querySelector("[data-lightbox]");
    var lbVideo = document.querySelector("[data-lightbox-video]");

    function openVideo(sample) {
      lbVideo.src = sample.src;
      if (sample.poster) lbVideo.poster = sample.poster;
      lightbox.showModal();
      lbVideo.play().catch(function () {});
    }
    if (lightbox) {
      lightbox.querySelector("[data-close]").addEventListener("click", function () { lightbox.close(); });
      lightbox.addEventListener("click", function (e) { if (e.target === lightbox) lightbox.close(); });
      lightbox.addEventListener("close", function () { lbVideo.pause(); lbVideo.removeAttribute("src"); lbVideo.load(); });
    }

    function storyboard(sample) {
      var frame = el("div", "u-frame");
      frame.tabIndex = 0;
      frame.setAttribute("role", "img");
      frame.setAttribute("aria-label", "Storyboard with three hooks: " +
        sample.hooks.map(function (h, i) { return "ABC"[i] + ", " + h; }).join(" "));
      var dots = el("div", "u-hookdots");
      sample.hooks.forEach(function (_, i) { dots.appendChild(el("i", i === 0 ? "on" : "")); });
      frame.appendChild(dots);
      if (sample.featured) frame.appendChild(el("span", "u-badge", "Signature format"));
      var cap = el("p", "u-caption");
      cap.setAttribute("aria-hidden", "true");
      cap.textContent = sample.hooks[0];
      frame.appendChild(cap);
      var meta = el("div", "u-frame-meta");
      meta.setAttribute("aria-hidden", "true");
      meta.appendChild(el("span", "", sample.format));
      meta.appendChild(el("span", "", sample.length));
      frame.appendChild(meta);

      // Hover, focus, or tap: step through the three hooks
      var i = 0, timer = 0;
      function show(n) {
        i = n % sample.hooks.length;
        setCaption(cap, sample.hooks[i]);
        dots.querySelectorAll("i").forEach(function (d, j) { d.classList.toggle("on", j === i); });
      }
      function start() {
        if (timer) return;
        if (reduceMotion) return;
        show(1);
        timer = setInterval(function () { show(i + 1); }, 1700);
      }
      function stop() {
        clearInterval(timer); timer = 0;
        cap.textContent = sample.hooks[0];
        dots.querySelectorAll("i").forEach(function (d, j) { d.classList.toggle("on", j === 0); });
        i = 0;
      }
      frame.addEventListener("mouseenter", start);
      frame.addEventListener("mouseleave", function () { if (document.activeElement !== frame) stop(); });
      frame.addEventListener("focus", start);
      frame.addEventListener("blur", stop);
      frame.addEventListener("click", function () { if (reduceMotion || timer) show(i + 1); });
      return frame;
    }

    function videoFrame(sample) {
      var frame = el("button", "u-frame has-video");
      frame.type = "button";
      frame.dataset.play = "";
      frame.setAttribute("aria-label", "Play " + sample.title + " with sound");
      var v = el("video");
      v.src = sample.src;
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata";
      if (sample.poster) v.poster = sample.poster;
      v.setAttribute("aria-hidden", "true");
      frame.appendChild(v);
      if (sample.featured) frame.appendChild(el("span", "u-badge", "Signature format"));
      if (!reduceMotion) {
        frame.addEventListener("mouseenter", function () { v.play().catch(function () {}); });
        frame.addEventListener("mouseleave", function () { v.pause(); });
      }
      frame.addEventListener("click", function () { v.pause(); openVideo(sample); });
      return frame;
    }

    SAMPLES.forEach(function (s) {
      var li = el("li", "u-card");
      li.dataset.niche = s.niche;
      li.appendChild(s.src ? videoFrame(s) : storyboard(s));
      li.appendChild(el("h3", "", s.title));
      li.appendChild(el("p", "u-card-meta", s.src ? s.format + ", " + s.length + ", " + s.niche : s.niche));
      var beats = el("ul", "u-card-beats");
      s.beats.forEach(function (b) {
        var item = el("li");
        item.appendChild(el("b", "", b[0]));
        item.appendChild(document.createTextNode(b[1]));
        beats.appendChild(item);
      });
      li.appendChild(beats);
      list.appendChild(li);
    });

    function updateArrows() {
      var max = list.scrollWidth - list.clientWidth - 2;
      prev.disabled = list.scrollLeft <= 2;
      next.disabled = list.scrollLeft >= max;
    }
    function step(dir) {
      var card = list.querySelector(".u-card:not([hidden])");
      var w = card ? card.getBoundingClientRect().width + 22 : 260;
      list.scrollBy({ left: dir * w * 2, behavior: reduceMotion ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    list.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    updateArrows();

    var chips = document.querySelectorAll("[data-filter]");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var f = chip.dataset.filter;
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
        list.querySelectorAll(".u-card").forEach(function (card) {
          card.hidden = !(f === "all" || card.dataset.niche === f);
        });
        list.scrollLeft = 0;
        updateArrows();
      });
    });
  })();

  /* ---------- Anatomy scrubber ---------- */
  (function anatomy() {
    var range = document.querySelector("[data-scrub]");
    if (!range) return;
    var track = document.querySelector("[data-track]");
    var beatList = document.querySelector("[data-beats]");
    var caption = document.querySelector("[data-scrub-caption]");
    var shot = document.querySelector("[data-scrub-shot]");
    var time = document.querySelector("[data-scrub-time]");
    var total = BEATS[BEATS.length - 1].to;
    var shown = -1;
    var segs = [], btns = [];

    BEATS.forEach(function (b, i) {
      var seg = el("span", "", b.name);
      seg.style.flex = String(b.to - b.from);
      track.appendChild(seg);
      segs.push(seg);

      var li = el("li");
      var btn = el("button");
      btn.type = "button";
      btn.appendChild(el("span", "t", b.from + "–" + b.to + "s"));
      btn.appendChild(el("span", "n", b.name));
      btn.appendChild(el("span", "j", b.job));
      btn.addEventListener("click", function () { range.value = String(b.from + 0.5); update(); });
      li.appendChild(btn);
      beatList.appendChild(li);
      btns.push(btn);
    });

    function beatAt(t) {
      for (var i = 0; i < BEATS.length; i++) if (t < BEATS[i].to) return i;
      return BEATS.length - 1;
    }
    function update() {
      var t = Math.min(total, Math.max(0, Number(range.value)));
      var i = beatAt(t);
      time.textContent = fmtTime(t);
      range.setAttribute("aria-valuetext", fmtTime(t) + ", " + BEATS[i].name);
      if (i === shown) return;
      shown = i;
      setCaption(caption, BEATS[i].caption);
      shot.textContent = BEATS[i].shot;
      segs.forEach(function (s, j) { s.classList.toggle("on", j === i); });
      btns.forEach(function (b, j) { b.setAttribute("aria-current", String(j === i)); });
    }
    range.addEventListener("input", update);
    update();
  })();
})();
