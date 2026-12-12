/* ==========================================================================
   creative.js: creative technology (creative.html).
   SoundCloud, DeviantArt and Instagram buttons, featured films that load
   only when played (no third-party requests until then), the score player,
   the film credits list and artwork tiles.
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var esc = DJ.esc;
  var c = S.creative || {};
  var p = S.profile || {};

  /* ---------- Hero ---------- */

  DJ.$("#hero").innerHTML =
    '<p class="eyebrow">Creative technology</p>' +
    '<h1>' + esc(c.heading) + '</h1>' +
    '<p class="lede">' + esc(c.intro) + '</p>' +
    '<div class="link-row" style="margin-top:6px">' + DJ.visible(S.creativeLinks).map(DJ.outLink).join("") +
      (p.creativeCvPdf ? '<a class="out-link" href="' + esc(p.creativeCvPdf) + '" target="_blank" rel="noopener">' + DJ.icon("file") + 'Creative CV (PDF) <span class="arrow">↗</span></a>' : '') +
    '</div>';

  /* ---------- Featured media ---------- */

  DJ.$("#media-body").innerHTML =
    DJ.head("Featured", "Score and screen") +
    '<div class="media">' + DJ.visible(c.media).map(function (m, i) {
      return '<article class="media-card reveal">' +
        (m.youtube
          ? '<div class="video-slot" id="video-' + i + '"><button class="facade" type="button" data-youtube="' + esc(m.youtube) + '" data-title="' + esc(m.title) + '" aria-label="Play ' + esc(m.title) + '">' +
              '<span class="film-tag">' + esc(m.year) + ' · ' + esc(m.role) + '</span>' +
              '<span class="play">' + DJ.icon("play") + '</span>' +
              '<span class="film-title">' + esc(m.title) + '</span>' +
              '<span class="film-note">Plays from YouTube</span>' +
            '</button></div>'
          : '') +
        '<div class="media-body">' +
          '<span class="kind">' + esc(m.year) + ' · ' + esc(m.role) + '</span>' +
          '<h3>' + esc(m.title) + '</h3>' +
          '<p>' + esc(m.text) + '</p>' +
          (m.soundcloud ? '<div class="sc-slot"><button class="btn small ghost" type="button" data-soundcloud="' + esc(m.soundcloud) + '">' + DJ.icon("soundcloud") + 'Listen to the score</button></div>' : '') +
        '</div>' +
      '</article>';
    }).join("") + '</div>';

  document.addEventListener("click", function (e) {
    var yt = e.target.closest("[data-youtube]");
    if (yt) {
      var id = yt.getAttribute("data-youtube");
      var slot = yt.parentNode;
      slot.innerHTML = '<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0" title="' + esc(yt.getAttribute("data-title")) +
        '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>';
      return;
    }
    var sc = e.target.closest("[data-soundcloud]");
    if (sc) {
      var url = sc.getAttribute("data-soundcloud");
      var tall = /\/sets\//.test(url);
      sc.parentNode.innerHTML = '<iframe title="SoundCloud player" style="height:' + (tall ? 300 : 166) + 'px" allow="autoplay" src="https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) +
        '&color=%232148df&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false"></iframe>';
    }
  });

  /* ---------- Credits ---------- */

  DJ.$("#credits-body").innerHTML =
    DJ.head("Film credits", "Eight productions, 2019 to 2022", "Sound recording, Foley, dialogue editing, an original score, and art direction on set.") +
    '<div class="credits" role="table" aria-label="Short film credits">' +
      '<div class="credits-head" role="row"><span role="columnheader">Year</span><span role="columnheader">Film</span><span role="columnheader">Role</span><span role="columnheader">Links</span></div>' +
      DJ.visible(c.films).map(function (f) {
        var links = [];
        if (f.watch) links.push('<a href="' + esc(f.watch) + '" target="_blank" rel="noopener">Watch ↗</a>');
        if (f.listen) links.push('<a href="' + esc(f.listen) + '" target="_blank" rel="noopener">Score ↗</a>');
        return '<div class="credit" role="row">' +
          '<span class="year" role="cell">' + esc(f.year) + '</span>' +
          '<span class="title" role="cell">' + esc(f.title) +
            (f.note ? '<span class="note">' + esc(f.note) + '</span>' : '') +
            (f.award ? '<span class="award">' + esc(f.award) + '</span>' : '') +
          '</span>' +
          '<span class="role" role="cell">' + esc(f.role) + '</span>' +
          '<span class="links" role="cell">' + links.join("") + '</span>' +
        '</div>';
      }).join("") +
    '</div>';

  /* ---------- Training, tools and artwork ---------- */

  var da = DJ.findLink("DeviantArt");
  var sc = DJ.findLink("SoundCloud");
  var art = DJ.visible(c.art);
  DJ.$("#more-body").innerHTML =
    '<div class="creative-top">' +
      '<div style="display:grid;gap:16px">' +
        DJ.head("Illustration and music", "Drawing since the comic-book days.") +
        (art.length
          ? '<div class="art-grid">' + art.map(function (a) {
              return '<a href="' + esc(a.url || a.src) + '" target="_blank" rel="noopener" title="' + esc(a.title) + '"><img src="' + esc(a.src) + '" alt="' + esc(a.title) + '" loading="lazy"></a>';
            }).join("") + '</div>'
          : '') +
        '<div class="cta-card"><div><h3>Artwork on DeviantArt</h3><p>Illustration, character studies and design sketches.</p></div>' +
          (da && da.url ? '<a class="btn" href="' + esc(da.url) + '" target="_blank" rel="noopener">' + DJ.icon("deviantart") + 'Open DeviantArt</a>' : '') + '</div>' +
        '<div class="cta-card"><div><h3>Music on SoundCloud</h3><p>Scores, beats and sound design, including the BODMAS score.</p></div>' +
          (sc && sc.url ? '<a class="btn" href="' + esc(sc.url) + '" target="_blank" rel="noopener">' + DJ.icon("soundcloud") + 'Open SoundCloud</a>' : '') + '</div>' +
      '</div>' +
      '<dl class="facts">' + (c.facts || []).map(function (f) {
        return '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd></div>';
      }).join("") + '</dl>' +
    '</div>';
})();
