/* ==========================================================================
   cv.js: the visual CV (cv.html).
   Headline numbers as bricks, a brick timeline (one lane per kind of work,
   overlapping bricks stack), detailed experience, competencies, a toolbox
   wall, education, certifications, awards and languages.
   All content comes from content/site.js. The page prints as a clean PDF.
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var esc = DJ.esc;
  var p = S.profile || {};
  var cv = S.cv || {};

  /* ---------- Hero ---------- */

  DJ.$("#hero").innerHTML =
    '<p class="eyebrow">Visual CV</p>' +
    '<h1>' + esc(cv.heading) + '</h1>' +
    '<p class="lede">' + esc(cv.intro) + '</p>' +
    '<div class="hero-actions">' +
      (p.cvPdf
        ? '<a class="btn" href="' + esc(p.cvPdf) + '" target="_blank" rel="noopener">' + DJ.icon("download") + 'Download CV</a>'
        : '<button class="btn" type="button" id="print-cv">' + DJ.icon("print") + 'Save as PDF</button>') +
      '<a class="btn ghost" href="design.html">Industrial design case study</a>' +
      '<a class="btn ghost" href="profile.html">One-page profile</a>' +
    '</div>';

  var printBtn = DJ.$("#print-cv");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

  DJ.$("#stats-body").innerHTML = '<div class="stats">' + (S.stats || []).map(function (s) {
    return '<div class="stat studded reveal"><span class="v">' + esc(s.value) + '</span><span class="l">' + esc(s.label) + '</span></div>';
  }).join("") + '</div>';

  /* ---------- Brick timeline ---------- */

  function toYear(s, isEnd) {
    if (s === "now") { var n = new Date(); return n.getFullYear() + (n.getMonth() + 1) / 12; }
    var m = /^(\d{4})(?:-(\d{2}))?$/.exec(String(s || ""));
    if (!m) return null;
    var y = Number(m[1]);
    if (m[2]) { var mo = Number(m[2]) - 1; return y + (isEnd ? (mo + 1) / 12 : mo / 12); }
    return isEnd ? y + 1 : y;
  }

  function fmt(s) {
    if (s === "now") return "now";
    var m = /^(\d{4})(?:-(\d{2}))?$/.exec(String(s || ""));
    if (!m) return s;
    return m[2] ? DJ.MONTHS[Number(m[2]) - 1] + " " + m[1] : m[1];
  }

  function range(it) {
    var a = fmt(it.start), b = fmt(it.end);
    return a === b ? a : a + " – " + b;
  }

  function renderTimeline() {
    var t = S.timeline || {};
    var from = t.from || 2012, to = t.to || new Date().getFullYear() + 1, span = to - from;
    var lanes = (t.lanes || []).map(function (l) { return { id: l.id, label: l.label, items: [] }; });
    var byId = {};
    lanes.forEach(function (l) { byId[l.id] = l; });

    var items = DJ.visible(t.items).map(function (it, i) {
      return { i: i, it: it, s: toYear(it.start, false), e: toYear(it.end, true) };
    }).filter(function (x) { return x.s != null && x.e != null && byId[x.it.lane]; });

    items.forEach(function (x) { byId[x.it.lane].items.push(x); });

    /* Pack overlapping bricks into rows, like stacking. Bricks that touch within
       a month (one role ending the month the next begins) share a row. */
    var MONTH = 1 / 12 + 0.001;
    lanes.forEach(function (l) {
      var rows = [];
      l.items.sort(function (a, b) { return a.s - b.s; });
      l.items.forEach(function (x) {
        x.de = x.e;
        var r = rows.findIndex(function (last) { return last.e <= x.s + MONTH; });
        if (r === -1) { rows.push(x); r = rows.length - 1; }
        else {
          if (rows[r].de > x.s) rows[r].de = x.s;
          rows[r] = x;
        }
        x.row = r;
      });
      l.rows = Math.max(1, rows.length);
    });

    var years = "";
    for (var y = from; y <= to; y++) {
      years += '<span style="left:' + ((y - from) / span * 100).toFixed(3) + '%">' + y + '</span>';
    }

    var ROW = 44, PAD = 12;
    var html = '<div class="btl" style="--year-w: calc(100% / ' + span + ')">' +
      '<div class="btl-years" aria-hidden="true">' + years + '</div>' +
      lanes.map(function (l) {
        var bricks = l.items.map(function (x) {
          var left = (x.s - from) / span * 100;
          var width = Math.max(0.4, (x.de - x.s) / span * 100);
          var top = PAD + x.row * ROW;
          var cls = "btl-brick lane-" + l.id + (l.id === "art" ? " light" : "") + (width < 3.2 ? " tiny" : "") + (x.it.end === "now" ? " now" : "");
          var label = x.it.title + ", " + x.it.org + ", " + range(x.it);
          return '<span class="btl-studs lane-' + l.id + '" style="left:calc(' + left.toFixed(3) + '% + 4px);width:calc(' + width.toFixed(3) + '% - 8px);top:' + (top - 6) + 'px" aria-hidden="true"></span>' +
            '<button type="button" class="' + cls + '" data-i="' + x.i + '" aria-pressed="false" aria-label="' + esc(label) + '" title="' + esc(label) + '" ' +
            'style="left:' + left.toFixed(3) + '%;width:' + width.toFixed(3) + '%;top:' + top + 'px">' + esc(x.it.short || x.it.title) + '</button>';
        }).join("");
        return '<div class="btl-row"><div class="btl-lane-label">' + esc(l.label) + '</div>' +
          '<div class="btl-lane" style="height:' + (PAD * 2 + l.rows * ROW - 14) + 'px">' + bricks + '</div></div>';
      }).join("") +
      '</div>';

    DJ.$("#timeline-body").innerHTML =
      DJ.head("Timeline", "Built brick by brick, " + from + " to now.", "Each brick is a role, a degree or a production. Select one for the details.") +
      '<div class="btl-scroll">' + html + '</div>' +
      '<p class="btl-hint no-print">On a small screen, scroll the timeline sideways.</p>' +
      '<div class="btl-detail" id="btl-detail" aria-live="polite"></div>';

    var detail = DJ.$("#btl-detail");
    var all = DJ.visible(t.items);
    function select(i) {
      DJ.$$(".btl-brick").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-i") === String(i) ? "true" : "false"); });
      var it = all[i];
      if (!it) return;
      detail.innerHTML = '<div><p class="eyebrow">' + esc(range(it)) + '</p><h3>' + esc(it.title) + '</h3><p>' + esc(it.org) + '</p></div>' +
        (it.href ? '<a class="btn small ghost" href="' + esc(it.href) + '">Open →</a>' : '');
    }
    DJ.$$(".btl-brick").forEach(function (b) {
      b.addEventListener("click", function () { select(Number(b.getAttribute("data-i"))); });
    });
    var current = all.findIndex(function (it) { return it.end === "now"; });
    select(current >= 0 ? current : all.length - 1);
  }

  renderTimeline();

  /* ---------- Experience (detailed) ---------- */

  DJ.$("#experience-body").innerHTML =
    DJ.head("Experience", "Roles and what came of them") +
    '<div class="timeline">' + DJ.visible(S.experience).map(function (j) {
      var now = /present/i.test(j.end);
      var when = j.start === j.end ? esc(j.start) : esc(j.start) + ' – ' + esc(j.end);
      return '<div class="job reveal">' +
        '<div class="when">' + when + (now ? '<br><span class="status active now">Now</span>' : '') + '</div>' +
        '<div><h3>' + esc(j.role) + '</h3>' +
          '<p class="org">' + esc(j.org) + (j.place ? ' · ' + esc(j.place) : '') + '</p>' +
          '<ul>' + (j.points || []).map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join("") + '</ul>' +
          (j.more ? '<a class="more" href="' + esc(j.more.href) + '"' + DJ.target(j.more.href) + '>' + esc(j.more.label) + ' →</a>' : '') +
        '</div></div>';
    }).join("") + '</div>';

  /* ---------- Competencies ---------- */

  DJ.$("#competencies-body").innerHTML =
    DJ.head("Core competencies", "What I bring to a hardware team") +
    '<div class="comp-grid">' + (S.competencies || []).map(function (c) {
      return '<div class="comp studded reveal"><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></div>';
    }).join("") + '</div>';

  /* ---------- Toolbox ---------- */

  var TOOL_COLORS = [["--b-navy", false], ["--b-cobalt", false], ["--b-azure", false], ["--b-indigo", false], ["--b-sky", true]];
  DJ.$("#toolbox-body").innerHTML =
    DJ.head("Toolbox", "Software, machines and methods") +
    '<div class="toolbox">' + (S.toolbox || []).map(function (g, gi) {
      var col = TOOL_COLORS[gi % TOOL_COLORS.length];
      return '<div class="tool-group"><h3>' + esc(g.group) + '</h3><div class="tool-bricks">' +
        g.items.map(function (it) {
          return '<span class="tool studded' + (col[1] ? ' light' : '') + '" style="--c: var(' + col[0] + ')">' + esc(it) + '</span>';
        }).join("") + '</div></div>';
    }).join("") + '</div>';

  /* ---------- Education, certifications, awards, languages ---------- */

  DJ.$("#education-body").innerHTML =
    DJ.head("Education and credentials") +
    '<div class="cv-grid">' +
      '<div><h3 class="block-label">Education</h3><ul class="cv-list">' +
        DJ.visible(S.education).map(function (e) { return '<li><b>' + esc(e.title) + '</b><span>' + esc(e.detail) + '</span></li>'; }).join("") +
      '</ul></div>' +
      '<div><h3 class="block-label">Certifications</h3><ul class="cv-list plain">' +
        (S.certifications || []).map(function (c) { return '<li>' + esc(c) + '</li>'; }).join("") + '</ul>' +
        '<h3 class="block-label" style="margin-top:28px">Awards</h3><ul class="cv-list plain">' +
        (S.awards || []).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join("") + '</ul>' +
      '</div>' +
      '<div><h3 class="block-label">Languages</h3><ul class="langs">' +
        (S.languages || []).map(function (l) {
          var studs = "";
          for (var i = 1; i <= 5; i++) studs += '<i class="' + (i <= l.level ? "on" : "") + '"></i>';
          return '<li><b>' + esc(l.name) + '</b><span class="studs" role="img" aria-label="' + l.level + ' of 5">' + studs + '</span><span class="note">' + esc(l.note) + '</span></li>';
        }).join("") + '</ul></div>' +
    '</div>';
})();
