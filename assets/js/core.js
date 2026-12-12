/* ==========================================================================
   core.js: shared by every page.
   Helpers (escaping, links, icons, toast, clipboard), the top bar, the theme
   toggle, the footer, the image lightbox and the scroll fade-in.
   Each page has its own small script (landing.js, cv.js, ...) that renders
   the page body from content/site.js. core.js finishes the page afterwards.
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ = {};

  /* Pages in a sub-folder (e.g. portfolio/index.html) set <body data-base="../">
     so links and images from content/site.js still resolve. */
  var BASE = (document.body && document.body.getAttribute("data-base")) || "";
  DJ.base = BASE;
  DJ.url = function (p) {
    if (!p) return p;
    if (/^(https?:|mailto:|tel:|data:|#|\/)/i.test(p)) return p;
    return BASE + p;
  };

  /* ---------- Small helpers ---------- */

  DJ.$ = function (sel, root) { return (root || document).querySelector(sel); };
  DJ.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  DJ.esc = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var esc = DJ.esc;

  DJ.visible = function (list) { return (list || []).filter(function (x) { return x && x.show !== false; }); };

  DJ.isExternal = function (href) { return /^https?:\/\//.test(href || "") || /\.(pdf|zip)$/i.test(href || ""); };
  DJ.target = function (href) { return DJ.isExternal(href) ? ' target="_blank" rel="noopener"' : ""; };

  DJ.slugify = function (s) {
    return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70) || "post";
  };

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  DJ.MONTHS = MONTHS;
  DJ.fmtDate = function (iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!m) return iso || "";
    return Number(m[3]) + " " + MONTHS[Number(m[2]) - 1] + " " + m[1];
  };

  DJ.head = function (eyebrow, title, text) {
    return '<div class="section-head">' +
      (eyebrow ? '<p class="eyebrow">' + esc(eyebrow) + '</p>' : '') +
      (title ? '<h2>' + esc(title) + '</h2>' : '') +
      (text ? '<p>' + esc(text) + '</p>' : '') +
      '</div>';
  };

  var STATUS_CLASS = { "in progress": "active", "next": "next", "scheduled": "next", "published": "active" };
  DJ.statusChip = function (s) {
    return '<span class="status ' + (STATUS_CLASS[String(s).toLowerCase()] || "") + '">' + esc(s) + '</span>';
  };

  DJ.figure = function (img, opts) {
    opts = opts || {};
    var src = DJ.url(img.src);
    return '<figure class="figure">' +
      '<button class="plate" type="button" data-zoom="' + esc(src) + '" data-caption="' + esc(img.caption) + '">' +
      '<img src="' + esc(src) + '" alt="' + esc(img.alt || img.caption) + '"' + (opts.eager ? '' : ' loading="lazy"') + '>' +
      '</button>' +
      (img.caption ? '<figcaption>' + esc(img.caption) + '</figcaption>' : '') +
      '</figure>';
  };

  /* ---------- Icons (inline SVG, inherit the text colour) ---------- */

  var STROKE = {
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3.5"/><path d="M8 10.5v6M8 7.6v.01M11.5 16.5v-3.6c0-1.4.9-2.4 2.2-2.4s2.3 1 2.3 2.4v3.6M11.5 10.5v6"/>',
    soundcloud: '<path d="M2.5 16.5v-2M5 16.5v-4M7.5 16.5v-5.5M10 16.5V9.5"/><path d="M12.5 16.5V8.3c.9-.5 1.9-.8 3-.8 2.8 0 5.1 2.1 5.4 4.8a2.2 2.2 0 0 1-.3 4.2z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.3 6.7v.01"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><path d="M10.4 9.4v5.2l4.4-2.6z" fill="currentColor"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    arrow: '<path d="M7 17 17 7M9 7h8v8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    print: '<path d="M7 9V3.5h10V9M7 17H4.5V9.5h15V17H17M7 14h10v6.5H7z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'
  };
  var FILL = {
    github: { box: "0 0 16 16", d: '<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>' },
    substack: { box: "0 0 24 24", d: '<path d="M4 3h16v2.6H4zM4 7.4h16V10H4zM4 11.8h16V21l-8-4.4L4 21z"/>' },
    medium: { box: "0 0 24 24", d: '<ellipse cx="7" cy="12" rx="5" ry="5.6"/><ellipse cx="15.6" cy="12" rx="2.6" ry="5.3"/><ellipse cx="20.5" cy="12" rx="1" ry="4.8"/>' },
    deviantart: { box: "0 0 24 24", d: '<path d="M17.5 2.5H14l-.5.9-2.3 4.4H6.5v5h3.1l-3.1 8.7H10l.5-.9 2.3-4.4h4.7v-5h-3.1z"/>' },
    play: { box: "0 0 24 24", d: '<path d="M7 4.8v14.4L19 12z"/>' }
  };

  DJ.icon = function (name, cls) {
    var c = 'class="icon' + (cls ? " " + cls : "") + '" aria-hidden="true" focusable="false"';
    if (FILL[name]) return '<svg ' + c + ' viewBox="' + FILL[name].box + '" fill="currentColor">' + FILL[name].d + '</svg>';
    if (STROKE[name]) return '<svg ' + c + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + STROKE[name] + '</svg>';
    return "";
  };

  /* The brick logo used in the top bar and as the favicon. */
  DJ.brandMark = function () {
    return '<svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="M12 3.5 21 8v8.5L12 21 3 16.5V8z" fill="#2148df"/>' +
      '<path d="M12 3.5 21 8l-9 4.5L3 8z" fill="#5b8cff"/>' +
      '<path d="M12 12.5 21 8v8.5L12 21z" fill="#1530a8"/>' +
      '<g fill="#8fb0ff"><ellipse cx="12" cy="5.6" rx="1.8" ry=".95"/><ellipse cx="7.6" cy="7.9" rx="1.8" ry=".95"/><ellipse cx="16.4" cy="7.9" rx="1.8" ry=".95"/><ellipse cx="12" cy="10.2" rx="1.8" ry=".95"/></g>' +
      '</svg>';
  };

  /* ---------- Links ---------- */

  /* Links without a URL show as dashed "soon" buttons, unless showPendingLinks is false
     (then they are left out entirely, so a public review copy has no placeholders). */
  var SHOW_PENDING = S.showPendingLinks !== false;

  DJ.outLink = function (l) {
    var ic = l.icon ? DJ.icon(l.icon) : "";
    if (!l.url) {
      if (!SHOW_PENDING) return "";
      return '<span class="out-link pending" title="Link coming soon">' + ic + esc(l.label) + ' <span class="arrow">soon</span></span>';
    }
    var ext = DJ.isExternal(l.url) ? ' target="_blank" rel="noopener me"' : '';
    return '<a class="out-link" href="' + esc(DJ.url(l.url)) + '"' + ext + '>' + ic + esc(l.label) + ' <span class="arrow">' + (ext ? '↗' : '→') + '</span></a>';
  };

  DJ.socialLink = function (l) {
    var ic = l.icon ? DJ.icon(l.icon) : "";
    if (!l.url) return SHOW_PENDING ? '<span class="pending" title="Link coming soon">' + ic + esc(l.label) + ' <small>soon</small></span>' : "";
    return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener me">' + ic + esc(l.label) + '</a>';
  };

  /* Pages listed in SITE.hiddenPages are left out of menus and lists. */
  DJ.pageHidden = function (id) { return (S.hiddenPages || []).indexOf(id) !== -1; };

  DJ.findLink = function (label) {
    return DJ.visible(S.links).concat(DJ.visible(S.creativeLinks)).filter(function (l) { return l.label.toLowerCase() === String(label).toLowerCase(); })[0] || null;
  };

  /* A project card (Projects sections on the landing page and profile). */
  DJ.projectCard = function (p) {
    return '<article class="p-card reveal">' +
      '<div class="top">' + DJ.statusChip(p.status) + '<span class="mono">' + esc(p.year) + '</span></div>' +
      '<h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p>' +
      (p.link ? '<a href="' + esc(DJ.url(p.link.href)) + '"' + DJ.target(p.link.href) + '>' + esc(p.link.label) + ' →</a>' : '') +
    '</article>';
  };

  /* The blue contact block used at the bottom of several pages. */
  DJ.contact = function () {
    var c = S.contact || {};
    var p = S.profile || {};
    var li = DJ.findLink("LinkedIn");
    return '<div class="contact">' +
      '<p class="eyebrow">Contact</p>' +
      '<h2>' + esc(c.heading) + '</h2>' +
      '<div class="row">' +
        '<span class="addr">' + esc(p.email) + '</span>' +
        '<button class="btn small" type="button" data-copy="' + esc(p.email) + '" data-copy-msg="Email address copied">Copy email</button>' +
        '<a class="btn small ghost" href="mailto:' + esc(p.email) + '">Send email</a>' +
        (li && li.url ? '<a class="btn small ghost" href="' + esc(li.url) + '" target="_blank" rel="noopener">Message on LinkedIn ↗</a>' : '') +
      '</div>' +
      (c.note ? '<p class="place">' + esc(c.note) + '</p>' : '') +
    '</div>';
  };

  /* ---------- Toast and clipboard ---------- */

  var toastTimer = null;
  DJ.toast = function (msg, ms) {
    var el = DJ.$("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, ms || 2600);
  };

  function fallbackCopy(text, msg) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    DJ.toast(ok ? msg : "Couldn't copy automatically. Select the text and copy it.");
    return ok;
  }

  DJ.copyText = function (text, msg) {
    msg = msg || "Copied";
    return new Promise(function (resolve) {
      try {
        navigator.clipboard.writeText(text).then(function () { DJ.toast(msg); resolve(true); },
          function () { resolve(fallbackCopy(text, msg)); });
      } catch (e) {
        resolve(fallbackCopy(text, msg));
      }
    });
  };

  DJ.copyRich = function (html, text, msg) {
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        var item = new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" })
        });
        return navigator.clipboard.write([item]).then(function () { DJ.toast(msg); return true; },
          function () { return DJ.copyText(text, msg); });
      }
    } catch (e) { /* fall through */ }
    return DJ.copyText(text, msg);
  };

  DJ.download = function (filename, text, type) {
    var blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  /* ---------- Theme ---------- */

  var THEME_KEY = "dj-theme";
  function storedTheme() { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } }
  function applyTheme(t) {
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
  }
  DJ.theme = function () {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };
  function updateToggle() {
    var b = DJ.$("#theme-toggle");
    if (!b) return;
    var dark = DJ.theme() === "dark";
    b.innerHTML = DJ.icon(dark ? "sun" : "moon");
    b.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    b.title = b.getAttribute("aria-label");
  }
  function toggleTheme() {
    var next = DJ.theme() === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* storage blocked: theme lasts this visit */ }
    updateToggle();
    document.dispatchEvent(new CustomEvent("dj:theme"));
  }
  applyTheme(storedTheme());
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onScheme = function () { updateToggle(); document.dispatchEvent(new CustomEvent("dj:theme")); };
    if (mq.addEventListener) mq.addEventListener("change", onScheme); else if (mq.addListener) mq.addListener(onScheme);
  }

  /* ---------- Top bar and footer ---------- */

  DJ.NAV = [
    { id: "portfolio", label: "Portfolio", href: "portfolio/" },
    { id: "design", label: "Design", href: "design.html" },
    { id: "cv", label: "CV", href: "cv.html" },
    { id: "creative", label: "Creative", href: "creative.html" },
    { id: "writing", label: "Writing", href: "writing.html" },
    { id: "profile", label: "Profile", href: "profile.html" }
  ];

  function renderTopbar() {
    var el = DJ.$("#topbar");
    if (!el || el.getAttribute("data-static") === "true") return;
    var page = document.body.getAttribute("data-page");
    var p = S.profile || {};
    el.innerHTML = '<div class="wrap">' +
      '<a class="brand" href="' + DJ.url("index.html") + '" aria-label="' + esc(p.name) + ', home">' + DJ.brandMark() + esc(p.name) + '</a>' +
      '<nav class="nav" aria-label="Pages">' + DJ.NAV.filter(function (n) { return !DJ.pageHidden(n.id); }).map(function (n) {
        return '<a href="' + DJ.url(n.href) + '"' + (n.id === page ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
      }).join("") + '</nav>' +
      '<button class="theme-toggle" id="theme-toggle" type="button"></button>' +
      '</div>';
    DJ.$("#theme-toggle").addEventListener("click", toggleTheme);
    updateToggle();

    if (document.body.classList.contains("page-home")) {
      var onScroll = function () { el.classList.toggle("scrolled", window.scrollY > 40); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  function renderFooter() {
    var el = DJ.$("#footer");
    if (!el) return;
    var p = S.profile || {};
    el.innerHTML = '<div class="wrap">' +
      '<span>© ' + new Date().getFullYear() + ' ' + esc(p.name) + ' · Career platform v' + esc(S.version || "0.2") + ' · Built brick by brick with HTML, CSS and one content file</span>' +
      '<span><a href="' + DJ.url("portfolio/") + '">Portfolio</a> · <a href="' + DJ.url("profile.html") + '">One-page profile</a>' +
      (S.showStudioLink ? ' · <a href="' + DJ.url("studio.html") + '">Writing studio</a>' : '') +
      ' · <a href="#top">Back to top</a></span>' +
      '</div>';
  }

  /* ---------- Lightbox and copy buttons ---------- */

  function wireClicks() {
    var box = null;
    function ensureBox() {
      if (box) return box;
      box = document.createElement("dialog");
      box.className = "lightbox";
      box.innerHTML = '<div class="inner"><img alt=""><div class="bar"><span class="cap"></span><button type="button">Close</button></div></div>';
      document.body.appendChild(box);
      box.querySelector("button").addEventListener("click", function () { box.close(); });
      box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
      return box;
    }
    document.addEventListener("click", function (e) {
      var z = e.target.closest("[data-zoom]");
      if (z) {
        var b = ensureBox();
        if (!b.showModal) return;
        b.querySelector("img").src = z.getAttribute("data-zoom");
        b.querySelector("img").alt = z.getAttribute("data-caption") || "";
        b.querySelector(".cap").textContent = z.getAttribute("data-caption") || "";
        b.showModal();
        return;
      }
      var c = e.target.closest("[data-copy]");
      if (c) DJ.copyText(c.getAttribute("data-copy"), c.getAttribute("data-copy-msg") || "Copied");
    });
  }

  /* ---------- Fade-in on scroll ---------- */

  DJ.reveal = function (root) {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("js-reveal");
    var io = DJ._io || (DJ._io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }));
    DJ.$$(".reveal:not(.in)", root).forEach(function (el) { io.observe(el); });
  };

  /* ---------- Search-engine data ---------- */

  function personData() {
    var p = S.profile || {};
    var same = DJ.visible(S.links).concat(DJ.visible(S.creativeLinks))
      .filter(function (l) { return l.url; }).map(function (l) { return l.url; });
    var tag = document.createElement("script");
    tag.type = "application/ld+json";
    tag.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      name: p.name,
      jobTitle: p.headline,
      url: S.siteUrl,
      email: p.email ? "mailto:" + p.email : undefined,
      address: p.location,
      sameAs: same
    });
    document.head.appendChild(tag);
  }

  /* ---------- Boot: runs after the page script has rendered ---------- */

  function boot() {
    renderTopbar();
    renderFooter();
    wireClicks();
    var page = document.body.getAttribute("data-page");
    if (page === "home" || page === "profile") personData();
    DJ.reveal();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 0);
})();
