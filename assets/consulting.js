/* Case-study carousel on consulting.html.

   To add a case study, add an object to CASE_STUDIES. Only "org" and "title" are required.
     {
       org: "Riverside Food Pantry",
       title: "An assistant that answers volunteer questions",
       summary: "What the problem was and what we built.",
       outcome: "Saved about 5 staff hours a week.",
       image: "assets/cases/riverside.jpg",   // optional; put the picture in assets/cases/
       link: "posts/riverside-food-pantry.html" // optional; a longer write-up
     }
   With no entries, the carousel shows a "coming soon" card. */
var CASE_STUDIES = [
];

(function () {
  "use strict";
  var root = document.querySelector("[data-carousel]");
  if (!root) return;
  var track = root.querySelector(".carousel-track");
  var controls = root.querySelector(".carousel-controls");
  var dots = root.querySelector(".carousel-dots");
  var INTERVAL = 6000;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  if (!CASE_STUDIES.length) {
    var empty = el("div", "case case-empty");
    empty.appendChild(el("p", "eyebrow", "Coming soon"));
    empty.appendChild(el("h3", "", "The first projects are underway"));
    empty.appendChild(el("p", "", "Write-ups of finished projects will show up here. Want yours to be one of them? "));
    var a = el("a", "", "Tell me about your project.");
    a.href = "consulting-request.html";
    empty.lastChild.appendChild(a);
    track.appendChild(empty);
    return;
  }

  var slides = CASE_STUDIES.map(function (c, i) {
    var s = el("article", "case");
    s.setAttribute("role", "group");
    s.setAttribute("aria-roledescription", "slide");
    s.setAttribute("aria-label", (i + 1) + " of " + CASE_STUDIES.length);
    if (c.image) {
      var img = el("img", "case-img");
      img.src = c.image; img.alt = ""; img.loading = "lazy";
      s.appendChild(img);
    }
    var body = el("div", "case-body");
    body.appendChild(el("p", "eyebrow", c.org));
    body.appendChild(el("h3", "", c.title));
    if (c.summary) body.appendChild(el("p", "", c.summary));
    if (c.outcome) body.appendChild(el("p", "case-outcome", c.outcome));
    if (c.link) { var l = el("a", "", "Read the full story"); l.href = c.link; body.appendChild(l); }
    s.appendChild(body);
    track.appendChild(s);

    var d = el("button", "carousel-dot");
    d.type = "button";
    d.setAttribute("aria-label", "Show case study " + (i + 1));
    d.addEventListener("click", function () { show(i); restart(); });
    dots.appendChild(d);
    return s;
  });

  var current = 0, timer = null, paused = false;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, j) { s.hidden = j !== current; });
    Array.prototype.forEach.call(dots.children, function (d, j) {
      if (j === current) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
    });
  }
  function restart() {
    clearInterval(timer);
    if (slides.length < 2 || reduceMotion) return;
    timer = setInterval(function () { if (!paused) show(current + 1); }, INTERVAL);
  }

  if (slides.length > 1) {
    controls.hidden = false;
    root.querySelector("[data-prev]").addEventListener("click", function () { show(current - 1); restart(); });
    root.querySelector("[data-next]").addEventListener("click", function () { show(current + 1); restart(); });
    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    root.addEventListener("focusin", function () { paused = true; });
    root.addEventListener("focusout", function () { paused = false; });
  }
  show(0);
  restart();
})();
