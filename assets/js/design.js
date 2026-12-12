/* ==========================================================================
   design.js: the industrial product design portfolio (design.html).
   The developed prototype as a case study: specs, problem and solution,
   an interactive exploded view, the process, gallery, decisions and outcome.
   All text comes from SITE.design in content/site.js.
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var esc = DJ.esc;
  var d = S.design || {};
  var p = S.profile || {};

  /* ---------- Hero ---------- */

  DJ.$("#hero").innerHTML =
    '<p class="eyebrow">Industrial product design</p>' +
    '<h1>' + esc(d.heading) + '</h1>' +
    '<p class="lede">' + esc(d.intro) + '</p>' +
    '<div class="hero-actions">' +
      (p.portfolioPdf ? '<a class="btn" href="' + esc(p.portfolioPdf) + '" target="_blank" rel="noopener">' + DJ.icon("file") + 'Portfolio PDF</a>' : '') +
      '<a class="btn ghost" href="#inside">Inside the device</a>' +
      '<a class="btn ghost" href="mailto:' + esc(p.email) + '?subject=' + encodeURIComponent("Your 3D measurement prototype") + '">Ask about this project</a>' +
    '</div>';

  /* ---------- Case study header, specs and lead image ---------- */

  DJ.$("#case").innerHTML =
    '<p class="eyebrow">Product case study</p>' +
    '<h2 class="case-title" style="margin-top:8px">' + esc(d.title) + '</h2>' +
    '<p class="case-meta">' + esc(d.meta) + '</p>' +
    '<dl class="specs">' + (d.specs || []).map(function (s) {
      return '<div class="spec"><dt>' + esc(s.label) + '</dt><dd>' + esc(s.value) + (s.note ? '<small>' + esc(s.note) + '</small>' : '') + '</dd></div>';
    }).join("") + '</dl>' +
    (d.leadImage ? DJ.figure(d.leadImage, { eager: true }) : '') +
    '<div class="cols-2">' +
      '<div class="reveal"><h3>The problem</h3><p>' + esc(d.problem) + '</p></div>' +
      '<div class="reveal"><h3>What I designed</h3><p>' + esc(d.designed) + '</p></div>' +
    '</div>';

  /* ---------- Exploded view ----------
     Each component is drawn as an isometric block, stacked top to bottom.
     Collapsed, the blocks sit together; exploded, they separate with labels. */

  function isoFaces(w, dd, h) {
    var a = w / 2, b = dd / 2, c = 0.866, s = 0.5;
    function P(x, y, z) { return ((x - z) * c).toFixed(1) + "," + ((x + z) * s - y).toFixed(1); }
    return {
      top: [P(-a, h, -b), P(a, h, -b), P(a, h, b), P(-a, h, b)].join(" "),
      left: [P(-a, 0, b), P(a, 0, b), P(a, h, b), P(-a, h, b)].join(" "),
      right: [P(a, 0, -b), P(a, 0, b), P(a, h, b), P(a, h, -b)].join(" "),
      ax: (a + b) * c,
      ay: (a - b) * s - h
    };
  }

  function explodedView() {
    var comps = d.components || [];
    var n = comps.length, k = 1.5, gapC = 3, gapE = 46;
    var ys = [], ysE = [], y = 0, yE = 0;
    for (var i = n - 1; i >= 0; i--) {
      ys[i] = y;
      ysE[i] = yE;
      y += comps[i].size[2] * k + gapC;
      yE += comps[i].size[2] * k + gapE;
    }
    var maxHalf = 0;
    comps.forEach(function (c) { maxHalf = Math.max(maxHalf, (c.size[0] + c.size[1]) / 2 * k * 0.866); });
    var labelX = maxHalf + 34;
    var groups = "";
    for (var j = n - 1; j >= 0; j--) {
      var c = comps[j];
      var f = isoFaces(c.size[0] * k, c.size[1] * k, c.size[2] * k);
      groups += '<g class="layer" data-i="' + j + '" data-y="' + ys[j].toFixed(1) + '" data-ye="' + ysE[j].toFixed(1) + '" style="transform: translateY(' + (-ys[j]).toFixed(1) + 'px)">' +
        '<polygon class="left" points="' + f.left + '"/>' +
        '<polygon class="right" points="' + f.right + '"/>' +
        '<polygon class="top" points="' + f.top + '"/>' +
        '<line class="leader" x1="' + (f.ax + 4).toFixed(1) + '" y1="' + f.ay.toFixed(1) + '" x2="' + labelX.toFixed(1) + '" y2="' + f.ay.toFixed(1) + '"/>' +
        '<text class="tag" x="' + (labelX + 6).toFixed(1) + '" y="' + (f.ay + 4).toFixed(1) + '">' + String(j + 1).padStart(2, "0") + ' ' + esc(c.name) + '</text>' +
        '</g>';
    }
    var top = -yE - 40, bottom = maxHalf * 0.6 + 16;
    var svg = '<svg viewBox="' + (-maxHalf - 12).toFixed(0) + ' ' + top.toFixed(0) + ' ' + (maxHalf + 12 + labelX + 190).toFixed(0) + ' ' + (bottom - top).toFixed(0) + '" role="img" aria-label="Schematic exploded view of the measurement device, with ' + n + ' layers">' + groups + '</svg>';

    var list = '<ol class="parts">' + comps.map(function (c, i) {
      return '<li><button type="button" data-part="' + i + '"><span class="n">' + String(i + 1).padStart(2, "0") + '</span><span><b>' + esc(c.name) + '</b><span class="d">' + esc(c.detail) + '</span></span></button></li>';
    }).join("") + '</ol>';

    return DJ.head("Inside the device", "Seven parts, one compact instrument.", "Select a part to see what it does. The fringe is shifted by switching LEDs, so nothing in the optical head moves.") +
      '<div class="explode" id="explode">' +
        '<div><div class="explode-figure">' + svg + '</div>' +
          '<p class="explode-note">Schematic, not to scale · <button type="button" class="btn tiny ghost" id="explode-toggle">Assemble</button></p></div>' +
        '<div>' + list + '</div>' +
      '</div>';
  }

  DJ.$("#inside-body").innerHTML = explodedView();

  (function wireExplode() {
    var root = DJ.$("#explode");
    if (!root) return;
    var layers = DJ.$$(".layer", root), buttons = DJ.$$(".parts button", root), toggle = DJ.$("#explode-toggle");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function setOpen(open) {
      root.classList.toggle("open", open);
      layers.forEach(function (g) {
        var yy = open ? g.getAttribute("data-ye") : g.getAttribute("data-y");
        g.style.transform = "translateY(" + (-Number(yy)).toFixed(1) + "px)";
        if (reduce) g.style.transition = "none";
      });
      toggle.textContent = open ? "Assemble" : "Explode";
    }
    function select(i) {
      layers.forEach(function (g) { g.classList.toggle("on", g.getAttribute("data-i") === String(i)); });
      buttons.forEach(function (b) {
        var on = b.getAttribute("data-part") === String(i);
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    layers.forEach(function (g) {
      g.addEventListener("click", function () { if (!root.classList.contains("open")) setOpen(true); select(g.getAttribute("data-i")); });
      g.addEventListener("mouseenter", function () { if (root.classList.contains("open")) select(g.getAttribute("data-i")); });
    });
    buttons.forEach(function (b) {
      b.addEventListener("click", function () { if (!root.classList.contains("open")) setOpen(true); select(b.getAttribute("data-part")); });
    });
    toggle.addEventListener("click", function () { setOpen(!root.classList.contains("open")); });

    setOpen(false);
    select(0);
    if (reduce || !("IntersectionObserver" in window)) { setOpen(true); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { setTimeout(function () { setOpen(true); }, 300); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(root);
  })();

  /* ---------- Process ---------- */

  DJ.$("#process-body").innerHTML =
    DJ.head("How it was built", "Concept to calibrated prototype in six steps.") +
    '<div class="process">' + (d.process || []).map(function (s, i) {
      return '<div class="step reveal"><span class="brick-badge studded">' + String(i + 1).padStart(2, "0") + '</span><h3>' + esc(s.step) + '</h3><p>' + esc(s.text) + '</p></div>';
    }).join("") + '</div>';

  /* ---------- Gallery ---------- */

  DJ.$("#gallery-body").innerHTML =
    DJ.head("Gallery", "The system, the projector and the tests.", "Select an image to enlarge it.") +
    '<div class="gallery">' + DJ.visible(d.gallery).map(function (g) { return DJ.figure(g); }).join("") + '</div>';

  /* ---------- Decisions ---------- */

  DJ.$("#decisions-body").innerHTML =
    DJ.head("Design decisions", "Why it looks the way it does.") +
    '<div class="decisions">' + (d.decisions || []).map(function (x) {
      return '<div class="decision studded reveal"><h3>' + esc(x.title) + '</h3><p>' + esc(x.text) + '</p></div>';
    }).join("") + '</div>';

  /* ---------- Role, tools and outcome ---------- */

  DJ.$("#role-body").innerHTML =
    '<div class="cols-2" style="margin-block:0">' +
      '<div><h3>My role and contribution</h3><ul class="square-list">' + (d.role || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join("") + '</ul></div>' +
      '<div><h3>Tools and methods</h3><div class="chips">' + (d.tools || []).map(function (t) { return '<span class="chip outline">' + esc(t) + '</span>'; }).join("") + '</div>' +
        '<p class="block-label" style="margin-top:28px">Outcome</p>' +
        '<p class="outcome">' + esc(d.outcome) + '</p>' +
      '</div>' +
    '</div>';

  /* ---------- Next ---------- */

  var next = DJ.visible(S.projects).filter(function (x) { return /next|progress/i.test(x.status) && /print|loop/i.test(x.title); })[0];
  DJ.$("#next-body").innerHTML =
    DJ.head("What comes next") +
    '<div class="projects" style="grid-template-columns:minmax(0,1fr)">' + (next ? DJ.projectCard(next) : '') + '</div>' +
    '<div class="cta-card" style="margin-top:16px"><div><h3>Want the full case study?</h3><p>The five-page portfolio PDF has the drawings, calibration and results.</p></div>' +
      '<div class="link-row">' + (p.portfolioPdf ? '<a class="btn" href="' + esc(p.portfolioPdf) + '" target="_blank" rel="noopener">Open the PDF</a>' : '') +
      '<a class="btn ghost" href="cv.html">See the visual CV</a></div></div>';
})();
