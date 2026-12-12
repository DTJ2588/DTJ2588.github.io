/* ==========================================================================
   writing.js: the public blog index (writing.html).
   Lists published posts from content/posts.js, newest first, with links to
   the same post on LinkedIn, Medium and Substack. Drafts and plans stay in
   the private Writing Studio (studio.html).
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var esc = DJ.esc;
  var w = S.writing || {};

  var platforms = DJ.visible(S.links).filter(function (l) { return /linkedin|medium|substack/i.test(l.label); });
  var substack = w.substackUrl || (DJ.findLink("Substack") || {}).url || "";

  DJ.$("#hero").innerHTML =
    '<p class="eyebrow">Writing</p>' +
    '<h1>' + esc(w.heading) + '</h1>' +
    '<p class="lede">' + esc(w.intro) + '</p>' +
    '<div class="hero-actions">' +
      (substack ? '<a class="btn" href="' + esc(substack.replace(/\/+$/, "")) + '/subscribe" target="_blank" rel="noopener">' + DJ.icon("substack") + 'Subscribe on Substack</a>' : '') +
    '</div>' +
    '<div class="link-row">' + platforms.map(DJ.outLink).join("") + '</div>';

  DJ.$("#topics-body").innerHTML =
    '<h2 class="block-label">What I write about</h2>' +
    '<div class="topics">' + (w.topics || []).map(function (t, i) {
      var c = ["--b-cobalt", "--b-azure", "--b-indigo", "--b-navy"][i % 4];
      return '<span class="tool studded" style="--c: var(' + c + ')">' + esc(t) + '</span>';
    }).join("") + '</div>';

  var posts = (window.POSTS || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });

  var LABELS = { linkedin: "LinkedIn", medium: "Medium", substack: "Substack" };
  DJ.$("#posts-body").innerHTML =
    DJ.head("Posts", posts.length ? posts.length + (posts.length === 1 ? " essay" : " essays") : "") +
    (posts.length
      ? '<div class="posts">' + posts.map(function (p) {
          var page = p.slug ? "writing/" + p.slug + ".html" : (p.url || "#");
          var chips = Object.keys(LABELS).filter(function (k) { return p[k]; }).map(function (k) {
            return '<a class="chip" href="' + esc(p[k]) + '" target="_blank" rel="noopener">' + LABELS[k] + ' ↗</a>';
          }).join("");
          return '<article class="post reveal">' +
            '<span class="mono">' + esc(DJ.fmtDate(p.date)) + '</span>' +
            '<span><h3><a href="' + esc(page) + '">' + esc(p.title) + '</a></h3><p>' + esc(p.summary) + '</p></span>' +
            '<span class="chips">' + chips + '</span>' +
          '</article>';
        }).join("") + '</div>'
      : '<div class="empty"><p><b>The first essays are in draft.</b> Follow along on LinkedIn, Medium or Substack; new posts are listed here as they go out.</p>' +
        '<div class="link-row">' + platforms.map(DJ.outLink).join("") + '</div></div>');
})();
