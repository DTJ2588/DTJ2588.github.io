/* ==========================================================================
   portfolio.js: the portfolio page (portfolio/index.html), one route for reviewers.
   1. Header: name, pitch, LinkedIn, GitHub, email, CV and PDF version.
   2. Case studies: each opens with media (video, image, player or diagram),
      then the problem, what I built, my role, the result and the tools,
      with optional gallery, 3D models, research outputs, credits and tracks.
   3. Now and next: the directorial debut and the Media Lab vision with a sketch.
   4. Contact, with the PDF version.
   All content is in SITE.portfolio (content/site.js). Nothing renders without content,
   so there are no placeholder sections.
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var esc = DJ.esc;
  var u = DJ.url;
  var P = S.portfolio || {};
  var p = S.profile || {};
  var cases = DJ.visible(P.cases);
  var siteUrl = String(S.siteUrl || "").replace(/\/+$/, "");

  function pad(n) { return String(n).padStart(2, "0"); }
  function link(label) { return DJ.findLink(label); }

  /* ---------- 1. Header ---------- */

  var li = link("LinkedIn"), gh = link("GitHub");
  var headerLinks = [
    li && li.url ? '<a class="out-link" href="' + esc(li.url) + '" target="_blank" rel="noopener me">' + DJ.icon("linkedin") + 'LinkedIn <span class="arrow">↗</span></a>' : '',
    gh && gh.url ? '<a class="out-link" href="' + esc(gh.url) + '" target="_blank" rel="noopener me">' + DJ.icon("github") + 'GitHub <span class="arrow">↗</span></a>' : '',
    p.email ? '<a class="out-link" href="mailto:' + esc(p.email) + '">' + DJ.icon("mail") + esc(p.email) + '</a>' : '',
    p.cvPdf ? '<a class="btn small" href="' + esc(u(p.cvPdf)) + '" target="_blank" rel="noopener">' + DJ.icon("file") + 'CV (PDF)</a>' : '',
    P.pdf ? '<a class="btn small ghost" href="' + esc(u(P.pdf)) + '" target="_blank" rel="noopener">' + DJ.icon("download") + 'This portfolio as PDF</a>' : ''
  ].join("");

  DJ.$("#pf-header").innerHTML =
    '<p class="eyebrow">Portfolio</p>' +
    '<h1>' + esc(p.name) + '</h1>' +
    '<p class="pf-pitch">' + esc(P.pitch || p.tagline) + '</p>' +
    '<p class="pf-meta">' + esc(p.headline) + ' · ' + esc(p.location) + '</p>' +
    '<div class="pf-links">' + headerLinks + '</div>' +
    '<nav class="pf-index" aria-label="Case studies">' + cases.map(function (c, i) {
      return '<a href="#' + esc(c.id) + '"><span class="n">' + pad(i + 1) + '</span>' + esc(c.short || c.title) + '</a>';
    }).join("") + (P.now ? '<a href="#now"><span class="n">→</span>Now and next</a>' : '') + '</nav>';

  /* ---------- Diagrams (inline SVG, follow the light/dark theme) ---------- */

  /* A flow of groups, drawn wide (columns) for desktop and tall (rows) for phones. */
  function flowSvg(groups, label) {
    function wide() {
      var W = 960, n = groups.length, gap = 46, x0 = 8, colW = (W - 2 * x0 - (n - 1) * gap) / n;
      var rowH = 30, head = 52, h = 0;
      groups.forEach(function (g) { h = Math.max(h, head + g.items.length * (rowH + 6) + 14); });
      var out = "";
      groups.forEach(function (g, i) {
        var x = x0 + i * (colW + gap);
        out += '<rect class="bx' + (g.accent ? " bx-accent" : "") + '" x="' + x + '" y="1" width="' + colW + '" height="' + h + '" rx="12"/>';
        out += '<text class="t" x="' + (x + 14) + '" y="26">' + esc(g.title) + '</text>';
        if (g.sub) out += '<text class="ts" x="' + (x + 14) + '" y="43">' + esc(g.sub) + '</text>';
        g.items.forEach(function (it, k) {
          var y = head + k * (rowH + 6);
          out += '<rect class="chipbx" x="' + (x + 10) + '" y="' + y + '" width="' + (colW - 20) + '" height="' + rowH + '" rx="6"/>';
          out += '<text class="ti" x="' + (x + 20) + '" y="' + (y + 20) + '">' + esc(it) + '</text>';
        });
        if (i < n - 1) {
          var ax = x + colW + 6, ay = h / 2;
          out += '<path class="ln" d="M' + ax + ' ' + ay + ' H' + (ax + gap - 16) + '"/><path class="ah" d="M' + (ax + gap - 16) + ' ' + (ay - 6) + ' L' + (ax + gap - 6) + ' ' + ay + ' L' + (ax + gap - 16) + ' ' + (ay + 6) + ' Z"/>';
        }
      });
      return '<svg class="pf-svg dg-wide" viewBox="0 0 ' + W + ' ' + (h + 2) + '" role="img" aria-label="' + esc(label) + '">' + out + '</svg>';
    }
    function tall() {
      var W = 380, x = 6, w = W - 12, rowH = 30, y = 1, out = "";
      groups.forEach(function (g, i) {
        var cols = g.items.length > 3 ? 2 : 1, rows = Math.ceil(g.items.length / cols);
        var h = 52 + rows * (rowH + 6) + 10;
        out += '<rect class="bx' + (g.accent ? " bx-accent" : "") + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="12"/>';
        out += '<text class="t" x="' + (x + 14) + '" y="' + (y + 26) + '">' + esc(g.title) + '</text>';
        if (g.sub) out += '<text class="ts" x="' + (x + 14) + '" y="' + (y + 43) + '">' + esc(g.sub) + '</text>';
        var cw = (w - 20 - (cols - 1) * 8) / cols;
        g.items.forEach(function (it, k) {
          var cx = x + 10 + (k % cols) * (cw + 8), cy = y + 52 + Math.floor(k / cols) * (rowH + 6);
          out += '<rect class="chipbx" x="' + cx + '" y="' + cy + '" width="' + cw + '" height="' + rowH + '" rx="6"/>';
          out += '<text class="ti" x="' + (cx + 10) + '" y="' + (cy + 20) + '">' + esc(it) + '</text>';
        });
        y += h;
        if (i < groups.length - 1) {
          out += '<path class="ln" d="M' + (W / 2) + ' ' + (y + 4) + ' V' + (y + 22) + '"/><path class="ah" d="M' + (W / 2 - 6) + ' ' + (y + 20) + ' L' + (W / 2) + ' ' + (y + 30) + ' L' + (W / 2 + 6) + ' ' + (y + 20) + ' Z"/>';
          y += 34;
        }
      });
      return '<svg class="pf-svg dg-tall" viewBox="0 0 ' + W + ' ' + (y + 2) + '" role="img" aria-label="' + esc(label) + '">' + out + '</svg>';
    }
    return wide() + tall();
  }

  var DIAGRAMS = {
    ibms: function () {
      return '<div class="pf-diagram">' + flowSvg([
        { title: "Devices and sensors", sub: "in rooms and buildings", items: ["Occupancy and motion", "CO₂, temperature, humidity", "Smart locks, RFID gates", "Lighting, curtains, HVAC", "Cameras, thermography", "Smart energy meters"] },
        { title: "IoT gateway", sub: "on site", items: ["Device connectivity", "Data acquisition", "Local control"] },
        { title: "iBMS cloud", sub: "platform", accent: true, items: ["Device management", "Automation rules", "Data and analytics", "Application security"] },
        { title: "Editions", sub: "web and mobile apps", items: ["Smart Hotel", "Smart Office", "Smart Security", "Smart Building"] }
      ], "Simplified iBMS system: devices and sensors connect through an IoT gateway to the iBMS cloud, which runs the hotel, office, security and building editions") + '</div>';
    },
    grid: function () {
      var stats = [
        { v: "1,500+", l: "distribution transformers metered" },
        { v: "11", l: "districts across Lagos" },
        { v: "15.56%", l: "ATC&C losses after the programme" },
        { v: "₦13bn+", l: "in revenue recovered" }
      ];
      return '<div class="pf-diagram"><div class="stats pf-stats">' + stats.map(function (s) {
        return '<div class="stat studded"><span class="v">' + esc(s.v) + '</span><span class="l">' + esc(s.l) + '</span></div>';
      }).join("") + '</div>' + flowSvg([
        { title: "Transformers", sub: "1,500+ in 11 districts", items: ["LV and HV equipment", "CT/PT instrumentation"] },
        { title: "Precision meters", sub: "specified and tested", items: ["Itron · EDMI", "Secure · Mojec"] },
        { title: "AMR/AMI telemetry", sub: "remote reading", items: ["Central data platform", "Fault diagnosis"] },
        { title: "Loss reduction", sub: "located and acted on", accent: true, items: ["ATC&C analysis", "GIS asset tracking"] }
      ], "Metering chain: transformers, precision meters, AMR/AMI telemetry, and loss reduction with GIS asset tracking") + '</div>';
    }
  };

  /* The Media Lab concept: a bench where the measuring light also talks back. */
  function visionSketch() {
    var stripes = "";
    for (var i = 0; i < 16; i++) stripes += '<rect x="' + (i * 16) + '" y="0" width="8" height="300"/>';
    return '<svg class="pf-svg pf-sketch" viewBox="0 0 640 430" role="img" aria-label="Concept sketch: a projector and camera above a workbench measure an object, project its deviations onto it as colour, a hand reshapes it and the print head adapts">' +
      '<defs>' +
        '<linearGradient id="heat" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#2f5bff"/><stop offset=".38" stop-color="#29c7c7"/><stop offset=".66" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff5a4e"/></linearGradient>' +
        '<clipPath id="cone"><path d="M286 96 L150 322 L470 322 L334 96 Z"/></clipPath>' +
        '<marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" class="ah"/></marker>' +
      '</defs>' +
      '<g clip-path="url(#cone)" class="fringe">' + '<g transform="translate(150 96)">' + stripes + '</g></g>' +
      '<path class="cone" d="M286 96 L150 322 M334 96 L470 322"/>' +
      '<rect class="bx" x="230" y="40" width="180" height="58" rx="12"/>' +
      '<circle class="lens" cx="290" cy="69" r="14"/><circle class="lens" cx="350" cy="69" r="10"/>' +
      '<text class="ts" x="420" y="58">projector + camera</text>' +
      '<text class="ts" x="420" y="74">measure, then talk back</text>' +
      '<path d="M210 322 C 222 262, 268 236, 312 240 C 360 244, 392 280, 404 322 Z" fill="url(#heat)" class="object"/>' +
      '<rect class="bench" x="70" y="322" width="500" height="16" rx="4"/>' +
      '<path class="bench-leg" d="M100 338 V404 M540 338 V404"/>' +
      '<g class="hand" transform="translate(452 214) rotate(28)">' +
        '<rect x="0" y="0" width="58" height="42" rx="14"/>' +
        '<rect x="2" y="-30" width="11" height="38" rx="5.5"/><rect x="16" y="-37" width="11" height="44" rx="5.5"/>' +
        '<rect x="30" y="-34" width="11" height="42" rx="5.5"/><rect x="44" y="-26" width="10" height="34" rx="5"/>' +
        '<rect x="-20" y="14" width="30" height="11" rx="5.5" transform="rotate(-30 -5 20)"/>' +
        '<rect x="18" y="38" width="30" height="40" rx="10"/>' +
      '</g>' +
      '<g class="head"><rect x="104" y="150" width="58" height="34" rx="6"/><path d="M122 184 L133 204 L144 184 Z"/><path class="ln dash" d="M133 120 V148"/></g>' +
      '<text class="ts" x="64" y="140">print head adapts</text>' +
      '<path class="ln" d="M380 112 C 430 150, 440 190, 430 214" marker-end="url(#tip)"/>' +
      '<path class="ln" d="M470 300 C 430 360, 260 372, 186 340" marker-end="url(#tip)"/>' +
      '<path class="ln" d="M150 210 C 150 160, 190 112, 226 92" marker-end="url(#tip)"/>' +
      '<g class="num"><circle cx="232" cy="248" r="12"/><text x="232" y="253">1</text></g>' +
      '<text class="ts" x="96" y="252">deviations shown</text><text class="ts" x="96" y="268">on the material</text>' +
      '<g class="num"><circle cx="520" cy="200" r="12"/><text x="520" y="205">2</text></g>' +
      '<text class="ts" x="538" y="196">reshape</text><text class="ts" x="538" y="212">by hand</text>' +
      '<g class="num"><circle cx="300" cy="388" r="12"/><text x="300" y="393">3</text></g>' +
      '<text class="ts" x="318" y="392">the machine sees the change</text>' +
    '</svg>';
  }

  /* ---------- Media ---------- */

  function youtubeFacade(m) {
    var ar = m.aspect ? ' style="aspect-ratio:' + esc(m.aspect) + '"' : '';
    return '<div class="video-slot"><button class="facade" type="button"' + ar + ' data-youtube="' + esc(m.youtube) + '" data-title="' + esc(m.title || "") + '" aria-label="Play ' + esc(m.title || "video") + '">' +
      '<span class="film-tag">' + esc(m.tag || "Video") + '</span>' +
      '<span class="play">' + DJ.icon("play") + '</span>' +
      '<span class="film-title">' + esc(m.title || "") + '</span>' +
      '<span class="film-note">Plays from YouTube</span>' +
      '</button><p class="print-only">Video: https://youtu.be/' + esc(m.youtube) + '</p></div>';
  }

  function soundcloudFrame(url, tall) {
    return '<iframe class="sc-frame" title="SoundCloud player" loading="lazy" allow="autoplay" style="height:' + (tall ? 380 : 300) + 'px" ' +
      'src="https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) + '&color=%232148df&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false"></iframe>' +
      '<p class="print-only">Listen: ' + esc(url) + '</p>';
  }

  function mediaHtml(m, first) {
    if (!m) return "";
    /* A square or portrait video (aspect set) sits beside the photo instead of filling the width. */
    if (m.youtube && m.image && m.aspect) {
      var src = u(m.image);
      return '<figure class="pf-media pf-media-split">' +
        '<div class="pf-split-video">' + youtubeFacade(m) + '</div>' +
        '<button class="plate pf-split-image" type="button" data-zoom="' + esc(src) + '" data-caption="' + esc(m.alt || "") + '">' +
          '<img src="' + esc(src) + '" alt="' + esc(m.alt || "") + '"' + (first ? '' : ' loading="lazy"') + '></button>' +
        (m.caption ? '<figcaption>' + esc(m.caption) + '</figcaption>' : '') +
      '</figure>';
    }
    var body = "";
    if (m.youtube) body = youtubeFacade(m);
    else if (m.diagram && DIAGRAMS[m.diagram]) body = DIAGRAMS[m.diagram]();
    else if (m.soundcloud) body = soundcloudFrame(m.soundcloud, /\/sets\//.test(m.soundcloud));
    else if (m.image) return '<div class="pf-media">' + DJ.figure({ src: m.image, alt: m.alt, caption: m.caption }, { eager: first }) + '</div>';
    if (!body) return "";
    return '<figure class="pf-media">' + body + (m.caption ? '<figcaption>' + esc(m.caption) + '</figcaption>' : '') + '</figure>';
  }

  /* ---------- Case study parts ---------- */

  function block(label, text, cls) {
    return text ? '<div class="pf-block' + (cls ? " " + cls : "") + '"><h3 class="block-label">' + esc(label) + '</h3><p>' + esc(text) + '</p></div>' : '';
  }

  function galleryHtml(list) {
    var items = DJ.visible(list);
    return items.length ? '<div class="pf-gallery">' + items.map(function (g) { return DJ.figure(g); }).join("") + '</div>' : '';
  }

  function modelsHtml(c) {
    var ms = DJ.visible(c.models);
    if (!ms.length) return "";
    var tabs = ms.length > 1 ? '<div class="pf-model-tabs" role="group" aria-label="Choose a model">' + ms.map(function (m, i) {
      return '<button type="button" data-model="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(m.name) + '</button>';
    }).join("") + '</div>' : '';
    return '<div class="pf-models" data-models=\'' + esc(JSON.stringify(ms.map(function (m) { return { src: u(m.src), name: m.name, note: m.note }; }))) + '\'>' +
      '<div class="pf-models-head"><h3 class="block-label">3D model · drag to rotate</h3>' + tabs + '</div>' +
      '<model-viewer src="' + esc(u(ms[0].src)) + '" alt="' + esc(ms[0].name + ": " + (ms[0].note || "")) + '" camera-controls auto-rotate auto-rotate-delay="1500" ' +
        'rotation-per-second="18deg" touch-action="pan-y" interaction-prompt="none" shadow-intensity="0.8" shadow-softness="0.9" exposure="1.05" ' +
        'camera-orbit="35deg 62deg auto" loading="lazy"></model-viewer>' +
      '<p class="pf-model-note">' + esc(ms[0].note || "") + '</p>' +
      '<p class="print-only">Interactive 3D models: ' + esc(siteUrl) + '/portfolio/#' + esc(c.id) + '</p>' +
      '</div>';
  }

  function researchHtml(r) {
    var items = DJ.visible(r.items);
    if (!items.length) return "";
    return '<div class="pf-research">' +
      '<h3 class="pf-sub">Research outputs</h3>' +
      '<div class="pf-research-grid">' +
        '<ol class="pub-list">' + items.map(function (x) {
          return '<li>' +
            '<span class="pub-kind">' + esc(x.kind) + ' · ' + esc(x.year) + '</span>' +
            '<b class="pub-title">' + esc(x.title) + '</b>' +
            (x.original ? '<span class="pub-original" lang="ja">' + esc(x.original) + '</span>' : '') +
            '<span class="pub-authors">' + esc(x.authors) + '</span>' +
            '<span class="pub-venue">' + esc(x.venue) + '</span>' +
            (x.award ? '<span class="pub-award">★ ' + esc(x.award) + '</span>' : '') +
            (x.pdf ? '<a class="btn tiny ghost" href="' + esc(u(x.pdf)) + '" target="_blank" rel="noopener">' + DJ.icon("file") + 'PDF</a>' : '') +
          '</li>';
        }).join("") + '</ol>' +
        (r.photo ? DJ.figure(r.photo) : '') +
      '</div></div>';
  }

  function creditsHtml() {
    var films = DJ.visible((S.creative || {}).films);
    if (!films.length) return "";
    return '<div class="pf-credits"><h3 class="pf-sub">Credits</h3><ul>' + films.map(function (f) {
      var links = [];
      if (f.watch) links.push('<a href="' + esc(f.watch) + '" target="_blank" rel="noopener">Watch ↗</a>');
      if (f.listen) links.push('<a href="' + esc(f.listen) + '" target="_blank" rel="noopener">Score ↗</a>');
      return '<li><span class="mono">' + esc(f.year) + '</span><span><b>' + esc(f.title) + '</b> · ' + esc(f.role) +
        (f.award ? ' <span class="pub-award">★ ' + esc(f.award) + '</span>' : '') + '</span><span class="links">' + links.join(" ") + '</span></li>';
    }).join("") + '</ul></div>';
  }

  function tracksHtml(list) {
    var t = (list || []).filter(Boolean);
    return t.length ? '<div class="pf-tracks">' + t.map(function (url) { return soundcloudFrame(url, !/\/sets\//.test(url) && url.split("/").length <= 4); }).join("") + '</div>' : '';
  }

  function caseHtml(c, i) {
    var L = c.labels || {};
    var links = DJ.visible(c.links);
    return '<section class="section pf-case" id="' + esc(c.id) + '" aria-labelledby="' + esc(c.id) + '-title"><div class="wrap">' +
      '<div class="pf-case-head">' +
        '<span class="brick-badge studded" aria-hidden="true">' + pad(i + 1) + '</span>' +
        '<div><p class="eyebrow">' + esc(c.kicker) + '</p>' +
        '<h2 id="' + esc(c.id) + '-title">' + esc(c.title) + '</h2>' +
        (c.period ? '<p class="pf-period">' + esc(c.period) + '</p>' : '') + '</div>' +
      '</div>' +
      mediaHtml(c.media, i === 0) +
      '<div class="pf-body">' +
        '<div class="pf-main">' +
          block(L.problem || "The problem", c.problem) +
          block(L.built || "What I built", c.built) +
          block(L.result || "The result", c.result, "pf-result") +
        '</div>' +
        '<aside class="pf-side">' +
          block(L.role || "My role", c.role) +
          (c.tools && c.tools.length ? '<div class="pf-block"><h3 class="block-label">Tools</h3><div class="chips">' + c.tools.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join("") + '</div></div>' : '') +
          (links.length ? '<div class="pf-block pf-more">' + links.map(function (l) {
            return '<a href="' + esc(u(l.href)) + '"' + DJ.target(l.href) + '>' + esc(l.label) + (DJ.isExternal(l.href) ? ' ↗' : ' →') + '</a>';
          }).join("") + '</div>' : '') +
        '</aside>' +
      '</div>' +
      (c.research ? researchHtml(c.research) : '') +
      galleryHtml(c.gallery) +
      modelsHtml(c) +
      (c.credits ? creditsHtml() : '') +
      tracksHtml(c.tracks) +
    '</div></section>';
  }

  DJ.$("#pf-cases").innerHTML = cases.map(caseHtml).join("");

  /* ---------- 3. Now and next ---------- */

  var N = P.now || {};
  var nowParts = [];
  if (N.debut && N.debut.text) {
    nowParts.push('<article class="pf-now-card">' +
      '<p class="eyebrow">' + esc(N.debut.kicker) + '</p>' +
      '<h3>' + esc(N.debut.title) + '</h3>' +
      (N.debut.project ? '<p class="pf-period">' + esc(N.debut.project) + '</p>' : '') +
      '<p>' + esc(N.debut.text) + '</p>' +
      (N.debut.status ? '<p class="pf-status">' + esc(N.debut.status) + '</p>' : '') +
    '</article>');
  }
  if (N.vision && N.vision.text) {
    nowParts.push('<article class="pf-now-card pf-vision">' +
      '<p class="eyebrow">' + esc(N.vision.kicker) + '</p>' +
      '<h3>' + esc(N.vision.title) + '</h3>' +
      '<p>' + esc(N.vision.text) + '</p>' +
      '<figure class="pf-sketch-fig">' + visionSketch() + '<figcaption>Sketch: the projector that measures the part also shows its deviations on the material; a hand reshapes it, and the machine sees the change.</figcaption></figure>' +
    '</article>');
  }
  var next = DJ.visible(S.projects).filter(function (x) { return /next/i.test(x.status); });
  if (nowParts.length || next.length) {
    DJ.$("#pf-now").innerHTML = DJ.head("Now and next", "What I'm making now, and what I want to build next.") +
      '<div class="pf-now-grid">' + nowParts.join("") + '</div>' +
      (next.length ? '<div class="projects pf-next">' + next.map(DJ.projectCard).join("") + '</div>' : '');
  } else {
    DJ.$("#now").remove();
  }

  /* ---------- 4. Contact ---------- */

  DJ.$("#pf-contact").innerHTML = DJ.contact() +
    '<p class="pf-downloads">' +
      (P.pdf ? '<a href="' + esc(u(P.pdf)) + '" target="_blank" rel="noopener">' + DJ.icon("download") + 'Download this portfolio as a PDF</a>' : '') +
      (p.cvPdf ? '<a href="' + esc(u(p.cvPdf)) + '" target="_blank" rel="noopener">' + DJ.icon("file") + 'CV (PDF)</a>' : '') +
      '<a href="' + esc(u("index.html")) + '">' + DJ.icon("globe") + 'The full site</a>' +
    '</p>';

  /* ---------- Behaviour ---------- */

  document.addEventListener("click", function (e) {
    var yt = e.target.closest("[data-youtube]");
    if (yt) {
      var ar = yt.style.aspectRatio ? ' style="aspect-ratio:' + yt.style.aspectRatio + '"' : '';
      yt.parentNode.innerHTML = '<div class="embed"' + ar + '><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(yt.getAttribute("data-youtube")) +
        '?autoplay=1&rel=0" title="' + esc(yt.getAttribute("data-title")) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>';
      return;
    }
    var mb = e.target.closest("[data-model]");
    if (mb) {
      var box = mb.closest(".pf-models");
      var list = JSON.parse(box.getAttribute("data-models"));
      var m = list[Number(mb.getAttribute("data-model"))];
      var mv = box.querySelector("model-viewer");
      mv.setAttribute("src", m.src);
      mv.setAttribute("alt", m.name + ": " + (m.note || ""));
      box.querySelector(".pf-model-note").textContent = m.note || "";
      DJ.$$("[data-model]", box).forEach(function (b) { b.setAttribute("aria-pressed", b === mb ? "true" : "false"); });
    }
  });
})();
