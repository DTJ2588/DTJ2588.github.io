/* ==========================================================================
   profile.js: the minimalist, shareable one-page profile (profile.html).
   The essentials only: profile card, about, selected work, experience,
   skills, projects, latest writing and contact. Everything comes from
   content/site.js and content/posts.js.
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var esc = DJ.esc;
  var p = S.profile || {};

  /* ---------- Profile card ---------- */

  function renderCard() {
    var photo = p.photo
      ? '<img class="avatar" src="' + esc(p.photo) + '" alt="Portrait of ' + esc(p.name) + '" width="144" height="144">'
      : '<div class="avatar" aria-hidden="true"></div>';
    var cv = p.cvPdf
      ? '<a class="btn ghost" href="' + esc(p.cvPdf) + '" target="_blank" rel="noopener">Download CV</a>'
      : '<a class="btn ghost" href="cv.html">Visual CV</a>';
    var pf = p.portfolioPdf ? '<a class="btn ghost" href="' + esc(p.portfolioPdf) + '" target="_blank" rel="noopener">Portfolio PDF</a>' : '';
    var place = esc(p.location) + (p.relocation ? ' · ' + esc(p.relocation) : '');

    DJ.$("#profile-body").innerHTML =
      '<div class="identity">' +
        photo +
        '<h1>' + esc(p.name) + '</h1>' +
        '<p class="headline">' + esc(p.headline) + '</p>' +
        '<p class="meta"><span>' + esc(p.current) + '</span><span>' + place + '</span></p>' +
        (p.openTo ? '<p class="open-to">' + esc(p.openTo) + '</p>' : '') +
        '<div class="actions"><a class="btn" href="#contact">Contact me</a>' + cv + pf + '</div>' +
        '<div class="link-row">' + DJ.visible(S.links).map(DJ.outLink).join("") + '</div>' +
        '<div class="link-row">' + DJ.visible(S.creativeLinks).map(DJ.outLink).join("") + '</div>' +
      '</div>' +
      '<aside class="glance" aria-label="At a glance"><dl>' +
        (p.glance || []).map(function (g) { return '<div><dt>' + esc(g.label) + '</dt><dd>' + esc(g.value) + '</dd></div>'; }).join("") +
      '</dl></aside>';
  }

  /* ---------- Thumbnails for the featured cards ---------- */

  function cvThumb() {
    var seen = {}, rows = [];
    DJ.visible(S.experience).forEach(function (j) {
      var org = String(j.org || "").split(" · ")[0];
      var year = String(j.start || "").slice(-4);
      if (seen[org]) { seen[org].year = year; return; }
      seen[org] = { org: org, year: year };
      rows.push(seen[org]);
    });
    return '<div class="f-thumb type" aria-hidden="true">' + rows.slice(0, 4).map(function (r) {
      return '<span class="mono"><b>' + esc(r.year) + '</b> ' + esc(r.org) + '</span>';
    }).join("") + '</div>';
  }

  function waveThumb() {
    var n = 44, w = 240, h = 150, gap = 2, bw = (w - 24 - gap * (n - 1)) / n, bars = "";
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1);
      var env = 0.35 + 0.65 * Math.sin(Math.PI * t);
      var v = 0.2 + 0.8 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53));
      var bh = Math.max(4, (h - 44) * env * v);
      bars += '<rect x="' + (12 + i * (bw + gap)).toFixed(1) + '" y="' + ((h - bh) / 2).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="1.5"/>';
    }
    return '<div class="f-thumb type" aria-hidden="true"><svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><g style="fill: var(--accent)">' + bars + '</g></svg></div>';
  }

  /* ---------- Sections ---------- */

  function about() {
    return DJ.head("About") + '<div class="prose">' + (S.about || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join("") + '</div>';
  }

  function featured() {
    return DJ.head("Selected work", "Start here") +
      '<div class="featured">' + DJ.visible(S.featured).map(function (f) {
        var thumb = f.image
          ? '<div class="f-thumb"><img src="' + esc(f.image) + '" alt="' + esc(f.alt || "") + '" loading="lazy"></div>'
          : f.thumb === "cv" ? cvThumb() : f.thumb === "wave" ? waveThumb() : '<div class="f-thumb type" aria-hidden="true"></div>';
        return '<a class="f-card reveal" href="' + esc(f.href) + '"' + DJ.target(f.href) + '>' + thumb +
          '<div class="f-body"><span class="kind">' + esc(f.kind) + '</span><h3>' + esc(f.title) + '</h3><p>' + esc(f.text) + '</p></div></a>';
      }).join("") + '</div>';
  }

  /* A compact experience list: one line each. The full version lives on cv.html. */
  function experience() {
    return DJ.head("Experience", "From grid-scale instrumentation to optical R&D") +
      '<div class="timeline">' + DJ.visible(S.experience).map(function (j) {
        var now = /present/i.test(j.end);
        var when = j.start === j.end ? esc(j.start) : esc(j.start) + ' – ' + esc(j.end);
        return '<div class="job">' +
          '<div class="when">' + when + (now ? '<br><span class="status active now">Now</span>' : '') + '</div>' +
          '<div><h3>' + esc(j.role) + '</h3><p class="org">' + esc(j.org) + (j.place ? ' · ' + esc(j.place) : '') + '</p>' +
          ((j.points || [])[0] ? '<p class="muted" style="margin-top:6px">' + esc(j.points[0]) + '</p>' : '') +
          '</div></div>';
      }).join("") + '</div>' +
      '<p style="margin-top:20px"><a class="btn ghost small" href="cv.html">Full visual CV →</a></p>';
  }

  function skills() {
    return DJ.head("Skills") +
      '<div class="cv-grid">' + (S.skills || []).map(function (g) {
        return '<div class="skill-group"><h4>' + esc(g.group) + '</h4><div class="chips">' +
          g.items.map(function (i) { return '<span class="chip">' + esc(i) + '</span>'; }).join("") + '</div></div>';
      }).join("") + '</div>';
  }

  function projects() {
    return DJ.head("Projects", "Current and next") +
      '<div class="projects">' + DJ.visible(S.projects).map(DJ.projectCard).join("") + '</div>';
  }

  function writing() {
    var posts = (window.POSTS || []).slice(0, 3);
    var w = S.writing || {};
    var list = posts.length
      ? '<div class="posts">' + posts.map(function (post) {
          return '<div class="post"><span class="mono">' + esc(DJ.fmtDate(post.date)) + '</span>' +
            '<span><h3><a href="writing/' + esc(post.slug) + '.html">' + esc(post.title) + '</a></h3><p>' + esc(post.summary) + '</p></span><span></span></div>';
        }).join("") + '</div>'
      : '<div class="empty"><p><b>The first essays are in draft.</b> ' + esc(w.intro || "") + '</p></div>';
    var platforms = DJ.visible(S.links).filter(function (l) { return /linkedin|medium|substack/i.test(l.label); });
    return DJ.head("Writing", "Notes on design and making") + list +
      '<div class="link-row" style="margin-top:20px">' + platforms.map(DJ.outLink).join("") +
      '<a class="out-link" href="writing.html">All writing <span class="arrow">→</span></a></div>';
  }

  var SECTIONS = [
    ["about", about], ["work", featured], ["experience", experience], ["skills", skills],
    ["projects", projects], ["writing", writing], ["contact", DJ.contact]
  ].filter(function (s) { return !DJ.pageHidden(s[0]); });

  renderCard();
  DJ.$("#sections").innerHTML = SECTIONS.map(function (s) {
    return '<section class="section" id="' + s[0] + '"><div class="wrap">' + s[1]() + '</div></section>';
  }).join("");

  /* ---------- Fringe banner ----------
     Sinusoidal fringes bent by an object's height: the pattern a
     fringe-projection scanner sees. Steps through a 4-step phase shift. */

  function parseColor(c) {
    c = String(c || "").trim();
    if (c.charAt(0) === "#") {
      if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
      return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
    }
    var m = c.match(/[\d.]+/g);
    return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
  }

  function fringeBanner() {
    var canvas = DJ.$("#fringe");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var stepEl = DJ.$("#phase-step");
    var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
    var step = 0, timer = null, resizeTimer = null;

    function draw() {
      var w = Math.max(1, Math.round(canvas.clientWidth));
      var h = Math.max(1, Math.round(canvas.clientHeight));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      var cs = getComputedStyle(document.documentElement);
      var a = parseColor(cs.getPropertyValue("--accent"));
      var s = parseColor(cs.getPropertyValue("--surface"));
      var img = ctx.createImageData(w, h), d = img.data;
      var k = 2 * Math.PI / 22;
      var x0 = w * 0.74, y0 = h * 0.64, sx = Math.min(w, 1000) * 0.12, sy = h * 0.46;
      var amp = 7.5, shift = step * Math.PI / 2, strength = 0.32;
      for (var y = 0; y < h; y++) {
        var dy = (y - y0) / sy, ey = dy * dy;
        for (var x = 0; x < w; x++) {
          var dx = (x - x0) / sx;
          var phi = amp * Math.exp(-0.5 * (dx * dx + ey));
          var t = strength * (0.5 + 0.5 * Math.cos(k * x + phi + shift));
          var i = (y * w + x) * 4;
          d[i] = s[0] + (a[0] - s[0]) * t;
          d[i + 1] = s[1] + (a[1] - s[1]) * t;
          d[i + 2] = s[2] + (a[2] - s[2]) * t;
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      if (stepEl) stepEl.textContent = String(step + 1);
    }

    function stop() { if (timer) clearInterval(timer); timer = null; }
    function start() {
      stop();
      if (reduce.matches || document.hidden) return;
      timer = setInterval(function () { step = (step + 1) % 4; draw(); }, 1600);
    }

    draw();
    start();
    window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(draw, 120); });
    document.addEventListener("visibilitychange", start);
    document.addEventListener("dj:theme", draw);
  }

  fringeBanner();
})();
