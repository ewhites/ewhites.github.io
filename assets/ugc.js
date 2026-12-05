/* UGC portfolio (ugc.html).

   To add or change a sample, edit SAMPLES. Each one is a 9:16 card. The page shows the first 5.
     {
       title:  "Does this power bank hold 10,000 mAh?",
       format: "Lab test",                 // problem-solution, skeptic, unboxing, testimonial, ...
       length: "35s",
       niche:  "Tech & apps",              // shown under the card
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
    format: "Problem-solution", length: "24s", niche: "Tech & apps",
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

  /* ---------- Samples (up to 5, in a centered row) ---------- */
  (function reel() {
    var list = document.querySelector("[data-reel]");
    if (!list) return;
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

    SAMPLES.slice(0, 5).forEach(function (s) {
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
  })();
})();
