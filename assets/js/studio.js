/* ==========================================================================
   studio.js: the private Writing Studio (studio.html).

   Tabs (in the address bar after #):
     plan      board and calendar of planned posts, pillar balance
     write/ID  Markdown editor with previews and publishing for each platform
     position  career positioning: headline, About, keywords, pillars, proof
     connect   the optional connector (Cloudflare Worker) that publishes for you
     data      export, import, cloud sync, reset

   Storage: everything lives in this browser (localStorage) until you export
   it or sync it through the connector. The connector address and key are
   stored separately and are never included in exports.

   Publishing, per platform:
     Your site  connector -> GitHub commit, or download the page and upload it
     LinkedIn   connector -> LinkedIn Posts API, or copy and open the composer
     Medium     connector -> legacy integration token, or Medium's URL import
     Substack   no API exists: copy the formatted article and open the editor
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var MD = window.MD;
  var esc = DJ.esc;
  var D = S.studioDefaults || {};

  var KEY = "dj-studio-v2";
  var KEY_CONN = "dj-studio-connector";
  var LI_LIMIT = 3000, LI_FOLD = 210, SUMMARY_LIMIT = 160, HEADLINE_LIMIT = 220, ABOUT_LIMIT = 2600;

  var STAGES = [
    { id: "idea", label: "Idea" },
    { id: "drafting", label: "Drafting" },
    { id: "ready", label: "Ready" },
    { id: "scheduled", label: "Scheduled" },
    { id: "published", label: "Published" }
  ];
  var CHANNELS = [
    { id: "site", label: "Your site", short: "Site" },
    { id: "linkedin", label: "LinkedIn", short: "in" },
    { id: "medium", label: "Medium", short: "M" },
    { id: "substack", label: "Substack", short: "S" }
  ];
  var STATUS = [
    { id: "planned", label: "Planned" },
    { id: "published", label: "Published" },
    { id: "skip", label: "Skip" }
  ];
  var TABS = [
    { id: "plan", label: "Plan" },
    { id: "write", label: "Write" },
    { id: "position", label: "Positioning" },
    { id: "connect", label: "Connect" },
    { id: "data", label: "Data" }
  ];
  var SIDE = [
    { id: "preview", label: "Preview" },
    { id: "site", label: "Your site" },
    { id: "linkedin", label: "LinkedIn" },
    { id: "medium", label: "Medium" },
    { id: "substack", label: "Substack" }
  ];

  /* ---------- Small helpers ---------- */

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function today() { return isoDate(new Date()); }
  function hhmm(d) { return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function shortDate(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? Number(m[3]) + " " + DJ.MONTHS[Number(m[2]) - 1] : ""; }
  function hostOf(u) { try { return new URL(u).host; } catch (e) { return ""; } }
  function field(id, label, control, cls) {
    return '<div class="field' + (cls ? " " + cls : "") + '"><label for="' + id + '">' + label + '</label>' + control + '</div>';
  }
  function hashtagify(word) {
    var w = String(word || "").replace(/^#/, "").replace(/[^\p{L}\p{N}]+(.)?/gu, function (m, c) { return c ? c.toUpperCase() : ""; });
    return w ? "#" + w.charAt(0).toUpperCase() + w.slice(1) : "";
  }
  function readMinutes(post) { return Math.max(1, Math.round(MD.words(post.body) / 220)); }

  /* ---------- State ---------- */

  function blankChannels() {
    return {
      site: { status: "planned", url: "", date: "" },
      linkedin: { status: "planned", url: "", date: "", text: "", custom: false },
      medium: { status: "planned", url: "", date: "", mode: "draft" },
      substack: { status: "planned", url: "", date: "" }
    };
  }

  function makePost(over) {
    var now = new Date().toISOString();
    var p = { id: uid(), title: "", slug: "", slugLocked: false, summary: "", pillar: "", tags: [], target: "", stage: "idea",
      body: "", example: false, channels: blankChannels(), created: now, updated: now };
    over = over || {};
    Object.keys(over).forEach(function (k) {
      if (k === "channels") {
        Object.keys(over.channels || {}).forEach(function (c) { if (p.channels[c]) Object.assign(p.channels[c], over.channels[c]); });
      } else {
        p[k] = over[k];
      }
    });
    if (!Array.isArray(p.tags)) p.tags = String(p.tags || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean);
    if (!STAGES.some(function (s) { return s.id === p.stage; })) p.stage = "idea";
    ["title", "summary", "body", "pillar", "target", "slug"].forEach(function (k) { if (typeof p[k] !== "string") p[k] = p[k] == null ? "" : String(p[k]); });
    if (!p.slug && p.title) p.slug = DJ.slugify(p.title);
    return p;
  }

  function stageLabel(id) { var s = STAGES.filter(function (x) { return x.id === id; })[0]; return s ? s.label : id; }

  function pillarNames() { return (D.pillars || []).map(function (x) { return x.name; }); }

  function seedPosts() {
    var P = pillarNames();
    return [
      makePost({
        title: "What my M.Eng research built, and why it matters for 3D printing",
        stage: "drafting", target: "2026-12-03", pillar: P[0] || "", tags: ["3D printing", "quality control", "fringe projection"],
        summary: "A real-time 3D measurement device that sits inside a 3D printer and catches defects while the part is still printing.",
        body: [
          "FDM printers don't know when they're failing. A layer shifts, a corner warps, and you only find out when the print is finished and the filament is spent.",
          "",
          "For my M.Eng at the University of Fukui, I built a device that watches the print while it happens.",
          "",
          "## The problem",
          "3D shape measurement and 3D printing exist as separate technologies. Layer shifting, stringing and warping are usually caught after the material and time are already wasted.",
          "",
          "## What I built",
          "- A compact 110 × 110 × 200 mm instrument that mounts on the printer and moves with its 3-axis motion platform",
          "- An industrial camera (720 × 540 px, 6.0 mm lens), a custom LED projector with a cylindrical lens array, an RGB LED and MCU control",
          "- Full-colour 3D point clouds of the part, captured during the print",
          "",
          "## Why it matters",
          "Each point cloud is compared with the CAD model, so a defect can be found while there is still time to correct it. That is the first half of a closed loop between measurement and manufacturing.",
          "",
          "## What comes next",
          "(Your notes: closed-loop correction, cost, speed.)"
        ].join("\n")
      }),
      makePost({
        title: "Why my scanner has no moving parts",
        stage: "idea", target: "2027-01-14", pillar: P[1] || "", tags: ["optical measurement", "DFM"], example: true,
        summary: "Shifting the fringe pattern electronically instead of moving a grating.",
        body: [
          "Most fringe-projection systems shift the pattern by physically moving a grating. Moving parts wear, drift and need aligning.",
          "",
          "## Light-source stepping",
          "(Outline how switching LEDs in the array shifts the fringe phase.)",
          "",
          "## What it changed",
          "- Fewer components to make, align and wear",
          "- A smaller, simpler optical head",
          "",
          "## Trade-offs",
          "(Your notes.)"
        ].join("\n")
      }),
      makePost({
        title: "Scoring BODMAS: sound design on a short-film budget",
        stage: "idea", target: "2027-02-11", pillar: P[2] || "", tags: ["sound design", "film"], example: true,
        channels: { medium: { status: "skip" } },
        summary: "Writing the original score and designing the sound for a 12-minute short.",
        body: [
          "BODMAS is a 12-minute short about the pressure children face in school. I wrote the original score and designed the sound.",
          "",
          "## Outline",
          "- The brief and the budget",
          "- Writing the score in Ableton Live",
          "- Location sound lessons from A Psalm for Abigail",
          "- What engineering taught me about sound, and the other way round",
          "",
          "Listen to the score: https://soundcloud.com/dtj2588/sets/bodmas-original-score"
        ].join("\n")
      }),
      makePost({
        title: "From Lagos grid metering to optical R&D in Fukui: what transferred",
        stage: "idea", target: "", pillar: P[3] || "", tags: ["engineering career"], example: true,
        summary: "What commissioning 1,500+ field instruments taught me about designing hardware.",
        body: [
          "## Outline",
          "- Specifying, commissioning and acceptance-testing 1,500+ instruments across 11 districts",
          "- What field fault-finding teaches a designer",
          "- Moving to Japan for an M.Eng, and learning to work in Japanese",
          "- What I'm looking for next"
        ].join("\n")
      })
    ];
  }

  function defaultPositioning() {
    var p = S.profile || {};
    return {
      headline: (D.variants && D.variants[0] && D.variants[0].headline) || p.headline || "",
      about: (S.about || []).join("\n\n"),
      roles: (D.targetRoles || []).slice(),
      proofs: (D.proofPoints || []).slice(),
      keywords: (D.keywords || []).slice(),
      pillars: (D.pillars || []).map(function (x) { return { name: x.name, color: x.color }; }),
      variants: (D.variants || []).map(function (x) { return { audience: x.audience, headline: x.headline }; })
    };
  }

  function defaultSettings() {
    return { siteUrl: S.siteUrl || "", substackUrl: (S.writing || {}).substackUrl || "", hashtags: (D.hashtags || []).slice(), autoSync: false, lastSync: "" };
  }

  function freshState() {
    return { version: 2, posts: seedPosts(), positioning: defaultPositioning(), settings: defaultSettings(), updated: new Date().toISOString() };
  }

  function normalise(s) {
    s.posts = (s.posts || []).map(makePost);
    s.positioning = Object.assign(defaultPositioning(), s.positioning || {});
    s.settings = Object.assign(defaultSettings(), s.settings || {});
    s.version = 2;
    return s;
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.version === 2 && Array.isArray(s.posts)) return normalise(s);
      }
    } catch (e) { /* fall through to a fresh state */ }
    return freshState();
  }

  var state = load();
  var saveTimer = null, syncTimer = null;

  function setSaved(msg, warn) {
    var el = DJ.$("#saved");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("warn", !!warn);
  }

  function persist() {
    saveTimer = null;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setSaved("Saved in this browser · " + hhmm(new Date()));
    } catch (e) {
      setSaved("Not saved: this browser blocks storage. Export from the Data tab to keep your work.", true);
    }
    if (state.settings.autoSync && conn().url && conn().key) {
      clearTimeout(syncTimer);
      syncTimer = setTimeout(function () { pushCloud(true); }, 8000);
    }
  }

  function save() {
    state.updated = new Date().toISOString();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 300);
  }

  window.addEventListener("beforeunload", function () { if (saveTimer) { clearTimeout(saveTimer); persist(); } });

  function find(id) { return state.posts.filter(function (p) { return p.id === id; })[0] || null; }
  function touch(p) { p.updated = new Date().toISOString(); }

  function siteBase() { return String(state.settings.siteUrl || S.siteUrl || "").replace(/\/+$/, ""); }
  function substackBase() {
    return String(state.settings.substackUrl || (S.writing || {}).substackUrl || (DJ.findLink("Substack") || {}).url || "").replace(/\/+$/, "");
  }
  function pageUrl(post) { return siteBase() && post.slug ? siteBase() + "/writing/" + post.slug + ".html" : ""; }
  function postUrl(post) { return post.channels.site.url || pageUrl(post); }
  function sitePublished(post) { return post.channels.site.status === "published"; }
  function pillarColor(name) {
    var p = state.positioning.pillars.filter(function (x) { return x.name === name; })[0];
    return p ? p.color : "#8a90a2";
  }

  /* ---------- Connector ---------- */

  function conn() { try { return JSON.parse(localStorage.getItem(KEY_CONN)) || {}; } catch (e) { return {}; } }
  function setConn(c) { try { localStorage.setItem(KEY_CONN, JSON.stringify(c)); return true; } catch (e) { return false; } }

  var health = null;

  function api(path, opts) {
    var c = conn();
    if (!c.url || !c.key) return Promise.reject(new Error("Add your connector address and studio key in the Connect tab first."));
    opts = opts || {};
    var hasBody = opts.body !== undefined;
    var headers = { "Authorization": "Bearer " + c.key };
    if (hasBody) headers["Content-Type"] = "application/json";
    return fetch(c.url.replace(/\/+$/, "") + path, {
      method: opts.method || (hasBody ? "POST" : "GET"),
      headers: headers,
      body: hasBody ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = {};
        try { j = t ? JSON.parse(t) : {}; } catch (e) { j = { error: t.slice(0, 300) }; }
        if (!r.ok) throw new Error(j.error || ("The connector answered " + r.status));
        return j;
      });
    }, function () {
      throw new Error("Couldn't reach the connector. Check its address, and that ALLOWED_ORIGINS includes this site.");
    });
  }

  function refreshHealth() {
    var c = conn();
    if (!c.url || !c.key) { health = null; return Promise.resolve(null); }
    return api("/health").then(function (h) { health = h; return h; }, function (e) { health = { error: e.message }; return health; });
  }

  function can(what) {
    if (!health || health.error) return false;
    if (what === "linkedin") return !!(health.linkedin && health.linkedin.connected);
    if (what === "medium") return !!(health.medium && health.medium.configured);
    if (what === "site") return !!(health.github && health.github.configured);
    if (what === "sync") return !!(health.sync && health.sync.configured);
    return false;
  }

  function setBusy(sel, on) {
    var b = DJ.$(sel);
    if (!b) return;
    if (on) { b.dataset.label = b.innerHTML; b.textContent = "Working…"; b.disabled = true; }
    else { if (b.dataset.label) b.innerHTML = b.dataset.label; b.disabled = false; }
  }

  /* ---------- Router ---------- */

  var ui = { tab: "plan", view: "board", month: new Date(new Date().getFullYear(), new Date().getMonth(), 1), channel: "all", pillar: "all", postId: null, side: "preview" };

  function parseHash() {
    var h = location.hash.replace(/^#/, "");
    try { h = decodeURIComponent(h); } catch (e) { /* keep it as typed */ }
    var m = /^(\w+)(?:\/([\w-]+))?(?::(.*))?$/.exec(h) || [];
    ui.tab = TABS.some(function (t) { return t.id === m[1]; }) ? m[1] : "plan";
    if (ui.tab === "write" && m[2]) ui.postId = m[2];
    if (m[3]) {
      if (m[3] === "li-ok") DJ.toast("LinkedIn connected", 3500);
      else if (/^li-error/.test(m[3])) DJ.toast("LinkedIn didn't connect: " + (m[3].split(":").slice(1).join(":") || "unknown error"), 6000);
      history.replaceState(null, "", "#" + ui.tab);
    }
  }

  function render() {
    DJ.$("#studio-tabs").innerHTML = TABS.map(function (t) {
      var href = t.id === "write" && ui.postId ? "write/" + ui.postId : t.id;
      return '<a href="#' + href + '"' + (t.id === ui.tab ? ' aria-current="page"' : '') + '>' + t.label + '</a>';
    }).join("");
    var v = DJ.$("#studio-view");
    ({ plan: renderPlan, write: renderWrite, position: renderPosition, connect: renderConnect, data: renderData })[ui.tab](v);
  }

  window.addEventListener("hashchange", function () { parseHash(); render(); window.scrollTo(0, 0); });

  /* ======================================================================
     PLAN
     ====================================================================== */

  function filtered() {
    return state.posts.filter(function (p) {
      return (ui.pillar === "all" || p.pillar === ui.pillar) && (ui.channel === "all" || p.channels[ui.channel].status !== "skip");
    });
  }

  function byTarget(a, b) { return (a.target || "9999").localeCompare(b.target || "9999"); }

  function dotsHtml(p) {
    return CHANNELS.map(function (c) {
      var st = p.channels[c.id].status;
      return '<span class="dot ' + st + '" title="' + c.label + ': ' + st + '">' + c.short + '</span>';
    }).join("");
  }

  function cardHtml(p) {
    return '<article class="s-card" draggable="true" tabindex="0" data-id="' + p.id + '" aria-label="' + esc(p.title || "Untitled") + '">' +
      '<div class="meta"><span class="pillar" style="--c:' + esc(pillarColor(p.pillar)) + '">' + esc(p.pillar || "No pillar") + '</span>' +
      '<span>' + esc(p.target ? shortDate(p.target) : "No date") + '</span></div>' +
      '<h4>' + esc(p.title || "Untitled") + '</h4>' +
      (p.example ? '<span class="example">Example idea</span>' : '') +
      '<div class="dots">' + dotsHtml(p) + '</div></article>';
  }

  function boardHtml(posts) {
    return '<div class="board">' + STAGES.map(function (st) {
      var list = posts.filter(function (p) { return p.stage === st.id; }).sort(byTarget);
      return '<section class="s-col" aria-label="' + st.label + '">' +
        '<header><span>' + st.label + '</span><span class="n">' + list.length + '</span></header>' +
        '<div class="s-col-body" data-stage="' + st.id + '">' + list.map(cardHtml).join("") + '</div>' +
        '<button class="s-add" type="button" data-add="' + st.id + '">+ Add</button>' +
      '</section>';
    }).join("") + '</div>' +
    '<p class="hint">Drag cards between columns, or focus a card and press Alt + → or Alt + ←. Press Enter to open it.</p>';
  }

  function calendarHtml(posts) {
    var y = ui.month.getFullYear(), mo = ui.month.getMonth();
    var startDow = (new Date(y, mo, 1).getDay() + 6) % 7;
    var cells = [];
    for (var i = 0; i < 42; i++) cells.push(new Date(y, mo, 1 - startDow + i));
    if (cells[35].getMonth() !== mo) cells = cells.slice(0, 35);
    var byDay = {};
    posts.forEach(function (p) { if (p.target) (byDay[p.target] = byDay[p.target] || []).push(p); });
    var t = today();
    var name = ui.month.toLocaleString("en-GB", { month: "long", year: "numeric" });
    function item(p) {
      return '<button class="cal-item" type="button" data-open="' + p.id + '" style="--c:' + esc(pillarColor(p.pillar)) + '">' +
        esc(p.title || "Untitled") + '<span class="dots">' + dotsHtml(p) + '</span></button>';
    }
    var undated = posts.filter(function (p) { return !p.target; });
    return '<div class="cal-head"><button class="btn tiny ghost" type="button" data-month="-1" aria-label="Previous month">←</button>' +
      '<h2>' + esc(name) + '</h2>' +
      '<button class="btn tiny ghost" type="button" data-month="1" aria-label="Next month">→</button>' +
      '<button class="btn tiny ghost" type="button" data-month="0">This month</button></div>' +
      '<div class="cal-scroll"><div class="cal">' + ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (d) { return '<div class="dow">' + d + '</div>'; }).join("") +
      cells.map(function (d) {
        var iso = isoDate(d);
        return '<div class="day' + (d.getMonth() !== mo ? ' out' : '') + (iso === t ? ' today' : '') + '"><span class="num">' + d.getDate() + '</span>' +
          (byDay[iso] || []).map(item).join("") + '</div>';
      }).join("") + '</div></div>' +
      (undated.length ? '<div class="undated"><h3 class="block-label">No date yet</h3><div class="undated-list">' + undated.map(item).join("") + '</div></div>' : '');
  }

  function balanceHtml() {
    var pillars = state.positioning.pillars;
    var counts = pillars.map(function (pl) {
      var all = state.posts.filter(function (p) { return p.pillar === pl.name; });
      return { pl: pl, all: all.length, pub: all.filter(function (p) { return p.stage === "published"; }).length };
    });
    var max = Math.max(1, Math.max.apply(null, counts.map(function (c) { return c.all; }).concat([1])));
    return '<div class="balance">' + counts.map(function (c) {
      return '<div class="bal-row"><span class="pillar" style="--c:' + esc(c.pl.color) + '">' + esc(c.pl.name) + '</span>' +
        '<span class="bal-bar" style="--c:' + esc(c.pl.color) + '"><span class="pub" style="width:' + (c.pub / max * 100).toFixed(1) + '%"></span>' +
        '<span class="plan" style="width:' + ((c.all - c.pub) / max * 100).toFixed(1) + '%"></span></span>' +
        '<span class="mono">' + c.pub + '/' + c.all + '</span></div>';
    }).join("") + '</div>' +
    '<p class="hint">Solid: published. Light: planned. A steady mix across pillars keeps your positioning clear.</p>';
  }

  function renderPlan(v) {
    var posts = filtered();
    var counts = STAGES.map(function (s) { return state.posts.filter(function (p) { return p.stage === s.id; }).length; });
    v.innerHTML =
      '<div class="s-bar">' +
        '<div class="seg" role="group" aria-label="View">' +
          '<button type="button" data-view="board" aria-pressed="' + (ui.view === "board") + '">Board</button>' +
          '<button type="button" data-view="calendar" aria-pressed="' + (ui.view === "calendar") + '">Calendar</button>' +
        '</div>' +
        '<select class="s-select" id="f-channel" aria-label="Filter by platform"><option value="all">All platforms</option>' +
          CHANNELS.map(function (c) { return '<option value="' + c.id + '"' + (ui.channel === c.id ? " selected" : "") + '>' + c.label + '</option>'; }).join("") + '</select>' +
        '<select class="s-select" id="f-pillar" aria-label="Filter by pillar"><option value="all">All pillars</option>' +
          state.positioning.pillars.map(function (p) { return '<option' + (ui.pillar === p.name ? " selected" : "") + '>' + esc(p.name) + '</option>'; }).join("") + '</select>' +
        '<span class="grow"></span>' +
        '<span class="hint mono">' + STAGES.map(function (s, i) { return s.label + " " + counts[i]; }).join(" · ") + '</span>' +
        '<button class="btn small" type="button" id="new-post">' + DJ.icon("plus") + 'New post</button>' +
      '</div>' +
      (ui.view === "board" ? boardHtml(posts) : calendarHtml(posts)) +
      '<div class="s-section"><h2 class="block-label">Pillar balance</h2>' + balanceHtml() + '</div>';

    DJ.$$("[data-view]", v).forEach(function (b) { b.addEventListener("click", function () { ui.view = b.getAttribute("data-view"); render(); }); });
    DJ.$("#f-channel", v).addEventListener("change", function (e) { ui.channel = e.target.value; render(); });
    DJ.$("#f-pillar", v).addEventListener("change", function (e) { ui.pillar = e.target.value; render(); });
    DJ.$("#new-post", v).addEventListener("click", function () { addPost("idea"); });
    DJ.$$("[data-add]", v).forEach(function (b) { b.addEventListener("click", function () { addPost(b.getAttribute("data-add")); }); });
    DJ.$$("[data-open]", v).forEach(function (b) { b.addEventListener("click", function () { openPost(b.getAttribute("data-open")); }); });
    DJ.$$("[data-month]", v).forEach(function (b) {
      b.addEventListener("click", function () {
        var n = Number(b.getAttribute("data-month"));
        var now = new Date();
        ui.month = n === 0 ? new Date(now.getFullYear(), now.getMonth(), 1) : new Date(ui.month.getFullYear(), ui.month.getMonth() + n, 1);
        render();
      });
    });

    DJ.$$(".s-card", v).forEach(function (card) {
      var id = card.getAttribute("data-id");
      card.addEventListener("dragstart", function (e) {
        e.dataTransfer.setData("text/plain", id);
        e.dataTransfer.effectAllowed = "move";
        card.classList.add("dragging");
      });
      card.addEventListener("dragend", function () { card.classList.remove("dragging"); });
      card.addEventListener("click", function () { openPost(id); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { openPost(id); return; }
        if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); moveStage(id, e.key === "ArrowRight" ? 1 : -1); }
      });
    });
    DJ.$$(".s-col-body", v).forEach(function (col) {
      col.addEventListener("dragover", function (e) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; col.classList.add("over"); });
      col.addEventListener("dragleave", function (e) { if (!col.contains(e.relatedTarget)) col.classList.remove("over"); });
      col.addEventListener("drop", function (e) {
        e.preventDefault();
        col.classList.remove("over");
        var p = find(e.dataTransfer.getData("text/plain"));
        var stage = col.getAttribute("data-stage");
        if (p && p.stage !== stage) { p.stage = stage; touch(p); save(); render(); }
      });
    });
  }

  function openPost(id) { ui.postId = id; ui.side = "preview"; location.hash = "write/" + id; }

  function addPost(stage) {
    var p = makePost({ stage: stage || "idea", pillar: (state.positioning.pillars[0] || {}).name || "" });
    state.posts.unshift(p);
    save();
    openPost(p.id);
  }

  function moveStage(id, dir) {
    var p = find(id);
    if (!p) return;
    var i = STAGES.findIndex(function (s) { return s.id === p.stage; });
    var j = Math.max(0, Math.min(STAGES.length - 1, i + dir));
    if (i === j) return;
    p.stage = STAGES[j].id;
    touch(p);
    save();
    render();
    var card = DJ.$('.s-card[data-id="' + id + '"]');
    if (card) card.focus();
    DJ.toast("Moved to " + STAGES[j].label);
  }

  /* ======================================================================
     WRITE
     ====================================================================== */

  var TOOLBAR = [
    { id: "h2", label: "H2", title: "Section heading" },
    { id: "b", label: "B", title: "Bold" },
    { id: "i", label: "I", title: "Italic" },
    { id: "link", label: "Link", title: "Link" },
    { id: "ul", label: "• List", title: "Bulleted list" },
    { id: "ol", label: "1. List", title: "Numbered list" },
    { id: "quote", label: "“ Quote", title: "Quote" },
    { id: "img", label: "Image", title: "Image (path or https:// address)" },
    { id: "hr", label: "—", title: "Divider" }
  ];

  function replaceRange(ta, start, end, text, selStart, selEnd) {
    ta.focus();
    ta.setSelectionRange(start, end);
    var ok = false;
    try { ok = document.execCommand("insertText", false, text); } catch (e) { ok = false; }
    if (!ok) ta.setRangeText(text, start, end, "end");
    if (selStart != null) ta.setSelectionRange(selStart, selEnd);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function applyMd(ta, kind) {
    var s = ta.selectionStart, e = ta.selectionEnd, val = ta.value, sel = val.slice(s, e);
    function wrap(a, b, ph) {
      var t = sel || ph;
      replaceRange(ta, s, e, a + t + b, s + a.length, s + a.length + t.length);
    }
    function prefix(p) {
      var ls = val.lastIndexOf("\n", s - 1) + 1;
      var le = val.indexOf("\n", e);
      if (le === -1) le = val.length;
      var out = val.slice(ls, le).split("\n").map(function (l, i) { return (p === "1. " ? (i + 1) + ". " : p) + l; }).join("\n");
      replaceRange(ta, ls, le, out, ls, ls + out.length);
    }
    switch (kind) {
      case "b": wrap("**", "**", "bold text"); break;
      case "i": wrap("*", "*", "italic text"); break;
      case "link": wrap("[", "](https://)", "link text"); break;
      case "img": wrap("![", "](assets/img/)", "Describe the image"); break;
      case "h2": prefix("## "); break;
      case "ul": prefix("- "); break;
      case "ol": prefix("1. "); break;
      case "quote": prefix("> "); break;
      case "hr":
        var ins = (s > 0 && !/\n\n$/.test(val.slice(0, s)) ? "\n\n" : "") + "---\n\n";
        replaceRange(ta, s, e, ins, s + ins.length, s + ins.length);
        break;
    }
  }

  function pillarOptions(current) {
    var names = state.positioning.pillars.map(function (p) { return p.name; });
    if (current && names.indexOf(current) === -1) names.push(current);
    return '<option value="">No pillar</option>' + names.map(function (n) { return '<option' + (n === current ? " selected" : "") + '>' + esc(n) + '</option>'; }).join("");
  }

  function renderPicker(v) {
    var posts = state.posts.slice().sort(byTarget);
    v.innerHTML = '<div class="s-bar"><h2 class="picker-title">Choose a post to write</h2><span class="grow"></span>' +
      '<button class="btn small" type="button" id="new-post">' + DJ.icon("plus") + 'New post</button></div>' +
      '<div class="picker">' + posts.map(function (p) {
        return '<button type="button" class="picker-row" data-open="' + p.id + '"><span class="pillar" style="--c:' + esc(pillarColor(p.pillar)) + '"></span>' +
          '<b>' + esc(p.title || "Untitled") + '</b><span class="mono muted">' + esc(stageLabel(p.stage)) +
          (p.target ? ' · ' + esc(shortDate(p.target)) : '') + '</span></button>';
      }).join("") + '</div>';
    DJ.$("#new-post", v).addEventListener("click", function () { addPost("idea"); });
    DJ.$$("[data-open]", v).forEach(function (b) { b.addEventListener("click", function () { openPost(b.getAttribute("data-open")); }); });
  }

  function renderWrite(v) {
    var post = ui.postId ? find(ui.postId) : null;
    if (!post) { renderPicker(v); return; }

    v.innerHTML =
      '<div class="w-top">' +
        '<a class="btn tiny ghost" href="#plan">← Plan</a>' +
        '<label class="inline">Stage <select class="s-select" id="w-stage">' +
          STAGES.map(function (s) { return '<option value="' + s.id + '"' + (post.stage === s.id ? " selected" : "") + '>' + s.label + '</option>'; }).join("") +
        '</select></label>' +
        '<span class="grow"></span>' +
        '<span class="dots" id="w-dots">' + dotsHtml(post) + '</span>' +
        '<button class="btn tiny danger" type="button" id="w-delete">Delete</button>' +
      '</div>' +
      '<div class="w-grid">' +
        '<div class="w-main">' +
          '<textarea class="w-title" id="w-title" rows="1" placeholder="Title" aria-label="Title">' + esc(post.title) + '</textarea>' +
          '<div class="w-meta">' +
            field("w-target", "Target date", '<input id="w-target" type="date" value="' + esc(post.target) + '">') +
            field("w-pillar", "Pillar", '<select id="w-pillar">' + pillarOptions(post.pillar) + '</select>') +
            field("w-tags", "Tags", '<input id="w-tags" type="text" placeholder="comma, separated" value="' + esc(post.tags.join(", ")) + '">') +
          '</div>' +
          field("w-summary", "Summary · used as the page description and Substack subtitle",
            '<textarea id="w-summary" rows="2">' + esc(post.summary) + '</textarea><span class="counter" id="w-summary-count"></span>') +
          '<div class="field" style="margin-top:14px"><label for="w-body">Article · Markdown</label>' +
            '<div class="md-toolbar" role="toolbar" aria-label="Formatting">' + TOOLBAR.map(function (b) {
              return '<button type="button" data-md="' + b.id + '" title="' + b.title + '">' + b.label + '</button>';
            }).join("") + '</div>' +
            '<textarea class="w-body" id="w-body" spellcheck="true" placeholder="Write the full article here. This version goes to your site, Medium and Substack.">' + esc(post.body) + '</textarea>' +
            '<div class="w-stats mono" id="w-stats"></div>' +
          '</div>' +
        '</div>' +
        '<aside class="w-side" aria-label="Preview and publish">' +
          '<div class="w-tabs" role="tablist">' + SIDE.map(function (s) {
            return '<button type="button" role="tab" data-side="' + s.id + '" aria-selected="' + (ui.side === s.id) + '">' + s.label + '</button>';
          }).join("") + '</div>' +
          '<div class="w-panel" id="w-panel" role="tabpanel"></div>' +
        '</aside>' +
      '</div>';

    var sideTimer = null;
    function changed(rerenderSide) {
      touch(post);
      save();
      updateStats(post);
      if (rerenderSide) { clearTimeout(sideTimer); sideTimer = setTimeout(function () { renderSide(post); }, 250); }
    }

    var titleEl = DJ.$("#w-title");
    function fitTitle() { titleEl.style.height = "auto"; titleEl.style.height = titleEl.scrollHeight + "px"; }
    titleEl.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); DJ.$("#w-summary").focus(); } });
    titleEl.addEventListener("input", function (e) {
      var clean = e.target.value.replace(/\s*\n\s*/g, " ");
      if (clean !== e.target.value) e.target.value = clean;
      post.title = clean;
      if (!post.slugLocked && !sitePublished(post)) post.slug = DJ.slugify(post.title);
      fitTitle();
      changed(true);
    });
    requestAnimationFrame(fitTitle);
    DJ.$("#w-stage").addEventListener("change", function (e) { post.stage = e.target.value; changed(false); });
    DJ.$("#w-target").addEventListener("change", function (e) { post.target = e.target.value; changed(true); });
    DJ.$("#w-pillar").addEventListener("change", function (e) { post.pillar = e.target.value; changed(true); });
    DJ.$("#w-tags").addEventListener("input", function (e) {
      post.tags = e.target.value.split(",").map(function (t) { return t.trim(); }).filter(Boolean);
      changed(true);
    });
    DJ.$("#w-summary").addEventListener("input", function (e) { post.summary = e.target.value; changed(true); });
    DJ.$("#w-body").addEventListener("input", function (e) { post.body = e.target.value; changed(true); });
    DJ.$$("[data-md]", v).forEach(function (b) { b.addEventListener("click", function () { applyMd(DJ.$("#w-body"), b.getAttribute("data-md")); }); });
    DJ.$("#w-delete").addEventListener("click", function () {
      if (!confirm("Delete \"" + (post.title || "Untitled") + "\" from the Studio? This can't be undone (unless you exported a backup).")) return;
      state.posts = state.posts.filter(function (p) { return p.id !== post.id; });
      ui.postId = null;
      save();
      location.hash = "plan";
    });
    DJ.$$("[data-side]", v).forEach(function (b) {
      b.addEventListener("click", function () {
        ui.side = b.getAttribute("data-side");
        DJ.$$("[data-side]", v).forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        renderSide(post);
      });
    });

    updateStats(post);
    renderSide(post);
  }

  function updateStats(post) {
    var el = DJ.$("#w-stats");
    if (el) el.textContent = MD.words(post.body).toLocaleString() + " words · " + readMinutes(post) + " min read · LinkedIn post " + liText(post).length.toLocaleString() + " / " + LI_LIMIT.toLocaleString();
    var sc = DJ.$("#w-summary-count");
    if (sc) { sc.textContent = post.summary.length + " / " + SUMMARY_LIMIT; sc.classList.toggle("over", post.summary.length > SUMMARY_LIMIT); }
    var dots = DJ.$("#w-dots");
    if (dots) dots.innerHTML = dotsHtml(post);
  }

  /* ---------- Text for each platform ---------- */

  function defaultTags(post) {
    var pool = (post.tags || []).map(hashtagify);
    var text = (post.title + " " + post.body).toLowerCase();
    state.positioning.keywords.forEach(function (k) { if (k && text.indexOf(k.toLowerCase()) !== -1) pool.push(hashtagify(k)); });
    var seen = {};
    return pool.filter(function (h) { var k = h.toLowerCase(); if (!h || seen[k]) return false; seen[k] = true; return true; });
  }

  function linkedinDefault(post) {
    var first = MD.firstParagraph(post.body) || post.summary || post.title || "";
    var heads = MD.headings(post.body).filter(function (h) { return !/^outline$/i.test(h); }).slice(0, 4);
    var url = postUrl(post);
    var parts = [first];
    if (post.summary && post.summary !== first) parts.push(post.summary);
    if (heads.length) parts.push("In the full piece:\n" + heads.map(function (h) { return "→ " + h; }).join("\n"));
    if (url) parts.push("Read it here: " + url);
    var tags = defaultTags(post).slice(0, 3);
    if (tags.length) parts.push(tags.join(" "));
    return parts.join("\n\n");
  }

  function liText(post) {
    var c = post.channels.linkedin;
    return c.custom && c.text ? c.text : linkedinDefault(post);
  }

  function suggestHashtags(post) {
    var have = (liText(post).match(/#[\p{L}\p{N}_]+/gu) || []).map(function (x) { return x.toLowerCase(); });
    var pool = defaultTags(post).concat(state.settings.hashtags || []);
    var seen = {};
    return pool.filter(function (h) {
      var k = h.toLowerCase();
      if (!h || seen[k] || have.indexOf(k) !== -1) return false;
      seen[k] = true;
      return true;
    }).slice(0, 10);
  }

  function substackHtml(post) {
    var url = postUrl(post);
    return MD.html(post.body) + (url && sitePublished(post) ? '\n<p><em>Originally published at <a href="' + esc(url) + '">' + esc(hostOf(url)) + '</a>.</em></p>' : '');
  }

  /* The static page for your site: full HTML, no JavaScript, so Medium's importer,
     LinkedIn link previews and search engines all read it. */
  function sitePage(post, date) {
    var p = S.profile || {};
    var base = siteBase();
    var url = base + "/writing/" + post.slug + ".html";
    var desc = post.summary || MD.firstParagraph(post.body).slice(0, 200);
    var img = MD.firstImage(post.body);
    var image = img ? (/^https?:/i.test(img) ? img : base + "/" + img.replace(/^\.?\//, "").replace(/^\.\.\//, "")) : base + "/assets/img/og-cover.jpg";
    var body = MD.html(post.body).replace(/(src|href)="(?!https?:|mailto:|#|\/|\.\.\/)([^"]+)"/g, '$1="../$2"');
    var also = CHANNELS.filter(function (c) { return c.id !== "site" && post.channels[c.id].status === "published" && post.channels[c.id].url; })
      .map(function (c) { return '<a href="' + esc(post.channels[c.id].url) + '" target="_blank" rel="noopener">' + c.label + '</a>'; });
    var ld = {
      "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: desc,
      datePublished: date, dateModified: today(), image: image, mainEntityOfPage: url,
      author: { "@type": "Person", name: p.name, url: base + "/" }
    };
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<title>' + esc(post.title) + ' · ' + esc(p.name) + '</title>',
      '<meta name="description" content="' + esc(desc) + '">',
      '<link rel="canonical" href="' + esc(url) + '">',
      '<meta property="og:type" content="article">',
      '<meta property="og:title" content="' + esc(post.title) + '">',
      '<meta property="og:description" content="' + esc(desc) + '">',
      '<meta property="og:url" content="' + esc(url) + '">',
      '<meta property="og:image" content="' + esc(image) + '">',
      '<meta property="article:published_time" content="' + esc(date) + '">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta name="author" content="' + esc(p.name) + '">',
      '<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">',
      '<link rel="preconnect" href="https://fonts.googleapis.com">',
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap">',
      '<link rel="stylesheet" href="../assets/css/site.css">',
      '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + '</script>',
      '</head>',
      '<body data-page="post">',
      '<header class="topbar"><div class="wrap"><a class="brand" href="../index.html">' + esc(p.name) + '</a>',
      '<nav class="nav" aria-label="Pages"><a href="../design.html">Design</a><a href="../cv.html">CV</a><a href="../creative.html">Creative</a><a href="../writing.html" aria-current="page">Writing</a><a href="../profile.html">Profile</a></nav></div></header>',
      '<main class="section"><article class="wrap article">',
      '<p class="eyebrow">' + esc(post.pillar || "Writing") + '</p>',
      '<h1>' + esc(post.title) + '</h1>',
      '<p class="article-meta">' + esc(DJ.fmtDate(date)) + ' · ' + readMinutes(post) + ' min read</p>',
      '<div class="article-body">',
      body,
      '</div>',
      '<footer class="article-foot">',
      '<p>Written by <a href="../profile.html">' + esc(p.name) + '</a>, ' + esc(p.headline) + '.</p>',
      also.length ? '<p>Also on ' + also.join(" · ") + '.</p>' : '',
      '<p><a href="../writing.html">← All writing</a></p>',
      '</footer>',
      '</article></main>',
      '<footer class="footer"><div class="wrap"><span>© ' + date.slice(0, 4) + ' ' + esc(p.name) + '</span><span><a href="../index.html">Home</a></span></div></footer>',
      '</body>',
      '</html>',
      ''
    ].filter(function (l) { return l !== ''; }).join("\n") + "\n";
  }

  function postsEntry(post, date) {
    function pub(ch) { var c = post.channels[ch]; return c.status === "published" ? c.url : ""; }
    return {
      date: date, title: post.title, summary: post.summary || MD.firstParagraph(post.body).slice(0, 200),
      slug: post.slug, pillar: post.pillar, linkedin: pub("linkedin"), medium: pub("medium"), substack: pub("substack")
    };
  }

  function markPublished(post, ch, url, draftOnly) {
    var c = post.channels[ch];
    if (url) c.url = url;
    if (!draftOnly) {
      c.status = "published";
      c.date = c.date || today();
    }
    var open = CHANNELS.filter(function (x) { return post.channels[x.id].status === "planned"; });
    if (!open.length && CHANNELS.some(function (x) { return post.channels[x.id].status === "published"; })) post.stage = "published";
    touch(post);
    save();
    var st = DJ.$("#w-stage");
    if (st) st.value = post.stage;
    updateStats(post);
  }

  /* ---------- Side panels ---------- */

  function publishBox(ch, post, actions, note) {
    var c = post.channels[ch];
    return '<div class="pub-box">' +
      (actions ? '<div class="link-row">' + actions + '</div>' : '') +
      (note ? '<p class="hint">' + note + '</p>' : '') +
      '<div class="pub-status">' +
        '<div class="field"><label for="st-' + ch + '">Status</label><select id="st-' + ch + '" data-status="' + ch + '">' +
          STATUS.map(function (s) { return '<option value="' + s.id + '"' + (c.status === s.id ? " selected" : "") + '>' + s.label + '</option>'; }).join("") +
        '</select></div>' +
        '<div class="field"><label for="url-' + ch + '">Link to the post</label><input id="url-' + ch + '" type="url" data-url="' + ch + '" placeholder="https://" value="' + esc(c.url) + '"></div>' +
      '</div>' +
      (c.date ? '<p class="hint mono">Published ' + esc(DJ.fmtDate(c.date)) + '</p>' : '') +
    '</div>';
  }

  function previewPanel(post) {
    return '<div class="preview article">' +
      (post.pillar ? '<p class="eyebrow">' + esc(post.pillar) + '</p>' : '') +
      '<h1>' + esc(post.title || "Untitled") + '</h1>' +
      '<p class="article-meta">' + esc(post.target ? DJ.fmtDate(post.target) : "Not scheduled") + ' · ' + readMinutes(post) + ' min read</p>' +
      '<div class="article-body">' + (MD.html(post.body) || '<p class="muted">Start writing in the editor.</p>') + '</div></div>';
  }

  function sitePanel(post) {
    var on = can("site");
    return '<div class="note-box">Your site is the original. Publish here first, then share to the other platforms so they all point back to it.</div>' +
      '<div class="field"><label for="st-slug">Page address</label><div class="slug-row"><span class="mono muted">' + esc(siteBase()) + '/writing/</span>' +
        '<input id="st-slug" type="text" value="' + esc(post.slug) + '" aria-label="Page name"' + (sitePublished(post) ? ' readonly' : '') + '><span class="mono muted">.html</span></div></div>' +
      publishBox("site", post,
        (on ? '<button class="btn small" type="button" id="site-publish">' + DJ.icon("globe") + 'Publish to site</button>' : '') +
        '<button class="btn small' + (on ? ' ghost' : '') + '" type="button" id="site-download">' + DJ.icon("download") + 'Download page</button>' +
        '<button class="btn small ghost" type="button" id="site-entry">' + DJ.icon("copy") + 'Copy posts.js entry</button>',
        on ? 'Commits the page and the posts list to your GitHub repository. GitHub Pages republishes in about a minute.'
           : 'Save the downloaded page in your site\'s <b>writing/</b> folder, paste the entry into <b>content/posts.js</b>, then upload both. Or set up the connector to do it in one click.');
  }

  function liPreview(post, text) {
    var p = S.profile || {};
    var shown = text.length > LI_FOLD
      ? esc(text.slice(0, LI_FOLD).replace(/\s+\S*$/, "")) + '<span class="li-more">…see more</span>'
      : esc(text);
    var url = postUrl(post);
    var link = url && sitePublished(post);
    return '<div class="li-card">' +
      '<div class="li-head">' + (p.photo ? '<img class="li-avatar" src="' + esc(p.photo) + '" alt="">' : '<span class="li-avatar"></span>') +
        '<div><b>' + esc(p.name) + '</b><span>' + esc(state.positioning.headline) + '</span></div></div>' +
      '<div class="li-text">' + shown + '</div>' +
      (link ? '<div class="li-link"><b>' + esc(post.title || "Untitled") + '</b><span>' + esc(hostOf(url)) + '</span></div>' : '') +
    '</div>';
  }

  function linkedinPanel(post) {
    var text = liText(post);
    var on = can("linkedin");
    var siteLive = sitePublished(post);
    return '<div class="field"><label for="li-text">LinkedIn post · plain text, no Markdown</label>' +
        '<textarea id="li-text" rows="12">' + esc(text) + '</textarea><span class="counter" id="li-count"></span></div>' +
      '<div class="link-row"><button class="btn tiny ghost" type="button" id="li-regen">Rebuild from the article</button>' +
        '<button class="btn tiny ghost" type="button" id="li-copy">' + DJ.icon("copy") + 'Copy</button></div>' +
      '<div><p class="block-label">Add a hashtag</p><div class="tag-sugg" id="li-tags">' + suggestHashtags(post).map(function (h) {
        return '<button type="button" data-tag="' + esc(h) + '">' + esc(h) + '</button>';
      }).join("") + '</div></div>' +
      '<div><p class="block-label">Preview · the fold falls at about ' + LI_FOLD + ' characters</p><div id="li-preview">' + liPreview(post, text) + '</div></div>' +
      publishBox("linkedin", post,
        on ? '<button class="btn small" type="button" id="li-post">' + DJ.icon("linkedin") + 'Post to LinkedIn now</button>'
           : '<button class="btn small" type="button" id="li-assist">' + DJ.icon("linkedin") + 'Copy and open LinkedIn</button>',
        on ? 'Posts to your profile through the connector' + (siteLive ? ', with a link card to the page on your site.' : '. Publish to your site first to attach a link card.')
           : 'Copies the post and opens LinkedIn\'s composer; paste if it isn\'t filled in. To post in one click, connect LinkedIn in the Connect tab.');
  }

  function mediumPanel(post) {
    var c = post.channels.medium, on = can("medium"), url = postUrl(post), live = sitePublished(post);
    var tags = (post.tags || []).slice(0, 5);
    return '<div class="note-box">Medium credits your site as the original through a canonical link, so search engines send readers to you.</div>' +
      '<dl class="kv">' +
        '<div><dt>Canonical link</dt><dd>' + (live ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url) + '</a>' : '<span class="muted">Publish to your site first</span>') + '</dd></div>' +
        '<div><dt>Tags · Medium\'s API uses the first three</dt><dd>' + (tags.length ? tags.map(esc).join(", ") : '<span class="muted">Add tags in the editor</span>') + '</dd></div>' +
      '</dl>' +
      (on ? field("md-mode", "Send as", '<select id="md-mode">' + [["draft", "Draft: review it in Medium first"], ["public", "Public"], ["unlisted", "Unlisted"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (c.mode === o[0] ? " selected" : "") + '>' + o[1] + '</option>';
      }).join("") + '</select>') : '') +
      publishBox("medium", post,
        on ? '<button class="btn small" type="button" id="md-post">' + DJ.icon("medium") + 'Send to Medium</button>'
           : '<button class="btn small" type="button" id="md-import">' + DJ.icon("medium") + 'Copy link and open Medium import</button>' +
             '<button class="btn small ghost" type="button" id="md-copy">' + DJ.icon("copy") + 'Copy article</button>',
        on ? 'Uses your Medium integration token through the connector.'
           : 'Medium no longer issues new API tokens, so the import tool is the reliable route: it reads the page on your site and keeps the canonical link.');
  }

  function substackPanel(post) {
    var base = substackBase();
    return '<div class="note-box">Substack has no publishing API. Copy the formatted article and paste it into a new post; the title and subtitle go into Substack\'s own fields.</div>' +
      '<div class="link-row">' +
        '<button class="btn small" type="button" id="ss-copy">' + DJ.icon("copy") + 'Copy formatted article</button>' +
        '<button class="btn tiny ghost" type="button" id="ss-title">Copy title</button>' +
        '<button class="btn tiny ghost" type="button" id="ss-sub">Copy subtitle</button>' +
      '</div>' +
      (base ? '<p><a class="btn small ghost" href="' + esc(base) + '/publish/post?type=newsletter" target="_blank" rel="noopener">' + DJ.icon("substack") + 'Open the Substack editor ↗</a></p>'
            : '<p class="hint">Add your Substack address in the Connect tab to get an "Open editor" button.</p>') +
      '<div class="preview article"><div class="article-body">' + (substackHtml(post) || '<p class="muted">Nothing to copy yet.</p>') + '</div></div>' +
      publishBox("substack", post, "", "After you publish on Substack, paste the post's address here so your site can link to it.");
  }

  var PANELS = { preview: previewPanel, site: sitePanel, linkedin: linkedinPanel, medium: mediumPanel, substack: substackPanel };

  function renderSide(post) {
    var el = DJ.$("#w-panel");
    if (!el) return;
    var scroll = el.scrollTop;
    el.innerHTML = PANELS[ui.side](post);
    el.scrollTop = scroll;
    wireSide(el, post);
  }

  function wireSide(el, post) {
    DJ.$$("[data-status]", el).forEach(function (s) {
      s.addEventListener("change", function () {
        var ch = s.getAttribute("data-status");
        post.channels[ch].status = s.value;
        if (s.value === "published" && !post.channels[ch].date) post.channels[ch].date = today();
        markPublished(post, ch, null, s.value !== "published");
      });
    });
    DJ.$$("[data-url]", el).forEach(function (i) {
      i.addEventListener("input", function () { post.channels[i.getAttribute("data-url")].url = i.value.trim(); touch(post); save(); });
    });

    var on = function (sel, fn) { var b = DJ.$(sel, el); if (b) b.addEventListener("click", fn); };

    /* Your site */
    var slug = DJ.$("#st-slug", el);
    if (slug) slug.addEventListener("input", function () { post.slug = DJ.slugify(slug.value); post.slugLocked = true; touch(post); save(); });
    on("#site-download", function () {
      if (!post.title.trim() || !post.body.trim()) { DJ.toast("Add a title and the article first"); return; }
      if (!post.slug) post.slug = DJ.slugify(post.title);
      var date = post.channels.site.date || today();
      DJ.download(post.slug + ".html", sitePage(post, date), "text/html;charset=utf-8");
      DJ.toast("Page downloaded. Put it in your site's writing/ folder.", 4000);
    });
    on("#site-entry", function () {
      var date = post.channels.site.date || today();
      DJ.copyText(JSON.stringify(postsEntry(post, date), null, 2), "Entry copied. Paste it inside the [ ] in content/posts.js (add a comma between entries)");
    });
    on("#site-publish", function () {
      if (!post.title.trim() || !post.body.trim()) { DJ.toast("Add a title and the article first"); return; }
      if (!post.slug) post.slug = DJ.slugify(post.title);
      if (!confirm("Publish \"" + post.title + "\" to your site at /writing/" + post.slug + ".html? It will be public.")) return;
      var date = post.channels.site.date || today();
      setBusy("#site-publish", true);
      api("/site/publish", { body: { slug: post.slug, html: sitePage(post, date), entry: postsEntry(post, date) } }).then(function (r) {
        post.channels.site.date = date;
        markPublished(post, "site", r.url || pageUrl(post));
        DJ.toast("Published. GitHub Pages updates in about a minute.", 4500);
        renderSide(post);
      }, function (e) { setBusy("#site-publish", false); DJ.toast(e.message, 6000); });
    });

    /* LinkedIn */
    var li = DJ.$("#li-text", el);
    function liCount() {
      var n = li.value.length, c = DJ.$("#li-count", el);
      c.textContent = n.toLocaleString() + " / " + LI_LIMIT.toLocaleString();
      c.classList.toggle("over", n > LI_LIMIT);
    }
    if (li) {
      liCount();
      li.addEventListener("input", function () {
        post.channels.linkedin.text = li.value;
        post.channels.linkedin.custom = true;
        touch(post);
        save();
        liCount();
        updateStats(post);
        DJ.$("#li-preview", el).innerHTML = liPreview(post, li.value);
      });
    }
    on("#li-regen", function () {
      if (post.channels.linkedin.custom && !confirm("Replace your edited LinkedIn post with a fresh version built from the article?")) return;
      post.channels.linkedin.custom = false;
      post.channels.linkedin.text = "";
      touch(post);
      save();
      renderSide(post);
    });
    on("#li-copy", function () { DJ.copyText(liText(post), "LinkedIn post copied"); });
    DJ.$$("[data-tag]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var t = liText(post).replace(/\s+$/, "");
        post.channels.linkedin.text = t + (/#[\p{L}\p{N}_]+$/u.test(t) ? " " : "\n\n") + b.getAttribute("data-tag");
        post.channels.linkedin.custom = true;
        touch(post);
        save();
        renderSide(post);
      });
    });
    on("#li-assist", function () {
      var text = liText(post);
      if (!text.trim()) { DJ.toast("Write the LinkedIn post first"); return; }
      DJ.copyText(text, "Post copied. Paste it into LinkedIn if it isn't filled in").then(function () {
        var u = "https://www.linkedin.com/feed/?shareActive=true&text=" + encodeURIComponent(text);
        window.open(u.length < 7000 ? u : "https://www.linkedin.com/feed/?shareActive=true", "_blank", "noopener");
      });
    });
    on("#li-post", function () {
      var text = liText(post);
      if (!text.trim()) { DJ.toast("Write the LinkedIn post first"); return; }
      if (text.length > LI_LIMIT) { DJ.toast("The post is over LinkedIn's 3,000-character limit"); return; }
      if (!confirm("Post this to your LinkedIn profile now? It will be public.")) return;
      var body = { text: text, visibility: "PUBLIC" };
      if (sitePublished(post) && postUrl(post)) body.link = { url: postUrl(post), title: post.title, description: post.summary };
      setBusy("#li-post", true);
      api("/linkedin/post", { body: body }).then(function (r) {
        markPublished(post, "linkedin", r.url);
        DJ.toast("Posted to LinkedIn", 3500);
        renderSide(post);
      }, function (e) { setBusy("#li-post", false); DJ.toast(e.message, 6000); });
    });

    /* Medium */
    var mode = DJ.$("#md-mode", el);
    if (mode) mode.addEventListener("change", function () { post.channels.medium.mode = mode.value; touch(post); save(); });
    on("#md-copy", function () { DJ.copyText("# " + post.title + "\n\n" + post.body, "Article copied as Markdown"); });
    on("#md-import", function () {
      if (!sitePublished(post) || !postUrl(post)) { DJ.toast("Publish to your site first: Medium imports from that page", 4500); return; }
      DJ.copyText(postUrl(post), "Link copied. Paste it into Medium's import box").then(function () {
        window.open("https://medium.com/p/import", "_blank", "noopener");
      });
    });
    on("#md-post", function () {
      if (!post.title.trim() || !post.body.trim()) { DJ.toast("Add a title and the article first"); return; }
      var m = post.channels.medium.mode || "draft";
      if (!confirm("Send this to Medium as " + (m === "draft" ? "a draft" : m) + "?")) return;
      setBusy("#md-post", true);
      api("/medium/post", { body: {
        title: post.title, markdown: post.body, tags: (post.tags || []).slice(0, 5),
        canonicalUrl: sitePublished(post) ? postUrl(post) : "", publishStatus: m
      } }).then(function (r) {
        markPublished(post, "medium", r.url, m === "draft");
        DJ.toast(m === "draft" ? "Draft created on Medium. Publish it there when ready." : "Published on Medium", 4500);
        renderSide(post);
      }, function (e) { setBusy("#md-post", false); DJ.toast(e.message, 6000); });
    });

    /* Substack */
    on("#ss-copy", function () {
      if (!post.body.trim()) { DJ.toast("Write the article first"); return; }
      DJ.copyRich(substackHtml(post), MD.text(post.body), "Article copied. Paste it into Substack's editor");
    });
    on("#ss-title", function () { DJ.copyText(post.title, "Title copied"); });
    on("#ss-sub", function () { DJ.copyText(post.summary, "Subtitle copied"); });
  }

  /* ======================================================================
     POSITIONING
     ====================================================================== */

  function lines(s) { return String(s || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }

  function keywordTable() {
    var P = state.positioning;
    var head = P.headline.toLowerCase(), about = P.about.toLowerCase();
    return '<table class="kw-table"><thead><tr><th>Keyword</th><th>Headline</th><th>About</th><th>Posts</th></tr></thead><tbody>' +
      P.keywords.map(function (k) {
        var kl = k.toLowerCase();
        var posts = state.posts.filter(function (p) { return (p.title + " " + p.body + " " + p.tags.join(" ")).toLowerCase().indexOf(kl) !== -1; }).length;
        function mark(yes) { return yes ? '<span class="ok">✓</span>' : '<span class="no">–</span>'; }
        return '<tr><td>' + esc(k) + '</td><td>' + mark(head.indexOf(kl) !== -1) + '</td><td>' + mark(about.indexOf(kl) !== -1) + '</td><td class="mono">' + posts + '</td></tr>';
      }).join("") + '</tbody></table>' +
      '<p class="hint">Recruiters search LinkedIn by keyword. Aim for your top keywords in both your headline and About, and in a few posts.</p>';
  }

  function renderPosition(v) {
    var P = state.positioning;
    v.innerHTML =
      '<div class="pos-intro note-box">One place to keep your story consistent: the headline and About you use on LinkedIn, the roles you are aiming for, the proof that backs them, and the pillars your posts build on.</div>' +
      '<div class="pos-grid">' +
        '<div>' +
          field("pos-headline", "Headline · LinkedIn allows 220 characters",
            '<textarea id="pos-headline" rows="2">' + esc(P.headline) + '</textarea><span class="counter" id="pos-headline-count"></span>' +
            '<div class="link-row"><button class="btn tiny ghost" type="button" data-copyfield="pos-headline">' + DJ.icon("copy") + 'Copy</button></div>') +
          field("pos-about", "About · LinkedIn allows 2,600 characters",
            '<textarea id="pos-about" rows="10">' + esc(P.about) + '</textarea><span class="counter" id="pos-about-count"></span>' +
            '<div class="link-row"><button class="btn tiny ghost" type="button" data-copyfield="pos-about">' + DJ.icon("copy") + 'Copy</button></div>') +
          field("pos-roles", "Target roles · one per line", '<textarea id="pos-roles" rows="4">' + esc(P.roles.join("\n")) + '</textarea>') +
          field("pos-proofs", "Proof points · one per line, with numbers where you can", '<textarea id="pos-proofs" rows="6">' + esc(P.proofs.join("\n")) + '</textarea>') +
        '</div>' +
        '<div>' +
          field("pos-keywords", "Keywords · comma separated", '<textarea id="pos-keywords" rows="3">' + esc(P.keywords.join(", ")) + '</textarea>') +
          '<div id="kw-table">' + keywordTable() + '</div>' +
          field("pos-hashtags", "Your usual hashtags", '<input id="pos-hashtags" type="text" value="' + esc(state.settings.hashtags.join(" ")) + '">') +
          '<div class="s-section"><h3 class="block-label">Content pillars</h3><div id="pillars">' + pillarsEditor() + '</div>' +
            '<button class="btn tiny ghost" type="button" id="pillar-add">' + DJ.icon("plus") + 'Add pillar</button></div>' +
          '<div class="s-section"><h3 class="block-label">Headline variants by audience</h3><div id="variants">' + variantsEditor() + '</div>' +
            '<button class="btn tiny ghost" type="button" id="variant-add">' + DJ.icon("plus") + 'Add variant</button></div>' +
        '</div>' +
      '</div>';

    function counts() {
      [["pos-headline", HEADLINE_LIMIT], ["pos-about", ABOUT_LIMIT]].forEach(function (x) {
        var n = DJ.$("#" + x[0]).value.length, c = DJ.$("#" + x[0] + "-count");
        c.textContent = n.toLocaleString() + " / " + x[1].toLocaleString();
        c.classList.toggle("over", n > x[1]);
      });
    }
    function refreshTable() { DJ.$("#kw-table").innerHTML = keywordTable(); }
    counts();

    DJ.$("#pos-headline").addEventListener("input", function (e) { P.headline = e.target.value; save(); counts(); refreshTable(); });
    DJ.$("#pos-about").addEventListener("input", function (e) { P.about = e.target.value; save(); counts(); refreshTable(); });
    DJ.$("#pos-roles").addEventListener("input", function (e) { P.roles = lines(e.target.value); save(); });
    DJ.$("#pos-proofs").addEventListener("input", function (e) { P.proofs = lines(e.target.value); save(); });
    DJ.$("#pos-keywords").addEventListener("input", function (e) {
      P.keywords = e.target.value.split(",").map(function (k) { return k.trim(); }).filter(Boolean);
      save();
      refreshTable();
    });
    DJ.$("#pos-hashtags").addEventListener("input", function (e) {
      state.settings.hashtags = e.target.value.split(/[\s,]+/).map(hashtagify).filter(Boolean);
      save();
    });
    DJ.$$("[data-copyfield]", v).forEach(function (b) {
      b.addEventListener("click", function () { DJ.copyText(DJ.$("#" + b.getAttribute("data-copyfield")).value, "Copied"); });
    });
    wirePillars(v);
    wireVariants(v);
    DJ.$("#pillar-add").addEventListener("click", function () {
      P.pillars.push({ name: "New pillar", color: "#3f7cff" });
      save();
      DJ.$("#pillars").innerHTML = pillarsEditor();
      wirePillars(v);
    });
    DJ.$("#variant-add").addEventListener("click", function () {
      P.variants.push({ audience: "", headline: "" });
      save();
      DJ.$("#variants").innerHTML = variantsEditor();
      wireVariants(v);
    });
  }

  function pillarsEditor() {
    return state.positioning.pillars.map(function (pl, i) {
      var n = state.posts.filter(function (p) { return p.pillar === pl.name; }).length;
      return '<div class="pillar-row"><input type="color" value="' + esc(pl.color) + '" data-pcolor="' + i + '" aria-label="Colour for ' + esc(pl.name) + '">' +
        '<input type="text" class="s-input" value="' + esc(pl.name) + '" data-pname="' + i + '" aria-label="Pillar name">' +
        '<span class="mono muted">' + n + ' post' + (n === 1 ? "" : "s") + '</span>' +
        '<button class="btn tiny ghost" type="button" data-pdel="' + i + '" aria-label="Remove ' + esc(pl.name) + '">Remove</button></div>';
    }).join("");
  }

  function wirePillars(v) {
    var P = state.positioning;
    DJ.$$("[data-pcolor]", v).forEach(function (inp) {
      inp.addEventListener("input", function () { P.pillars[Number(inp.getAttribute("data-pcolor"))].color = inp.value; save(); });
    });
    DJ.$$("[data-pname]", v).forEach(function (inp) {
      var i = Number(inp.getAttribute("data-pname"));
      var old = P.pillars[i].name;
      inp.addEventListener("change", function () {
        var name = inp.value.trim() || old;
        state.posts.forEach(function (p) { if (p.pillar === old) p.pillar = name; });
        P.pillars[i].name = name;
        old = name;
        save();
      });
    });
    DJ.$$("[data-pdel]", v).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-pdel"));
        if (!confirm("Remove the pillar \"" + P.pillars[i].name + "\"? Posts keep their text but lose this pillar.")) return;
        var name = P.pillars[i].name;
        state.posts.forEach(function (p) { if (p.pillar === name) p.pillar = ""; });
        P.pillars.splice(i, 1);
        save();
        DJ.$("#pillars").innerHTML = pillarsEditor();
        wirePillars(v);
      });
    });
  }

  function variantsEditor() {
    return state.positioning.variants.map(function (x, i) {
      return '<div class="variant-row">' +
        '<input type="text" class="s-input" placeholder="Audience" value="' + esc(x.audience) + '" data-vaud="' + i + '" aria-label="Audience">' +
        '<textarea class="s-input" rows="2" placeholder="Headline for this audience" data-vhead="' + i + '" aria-label="Headline">' + esc(x.headline) + '</textarea>' +
        '<div class="link-row"><button class="btn tiny ghost" type="button" data-vuse="' + i + '">Use as headline</button>' +
        '<button class="btn tiny ghost" type="button" data-vdel="' + i + '">Remove</button></div></div>';
    }).join("");
  }

  function wireVariants(v) {
    var P = state.positioning;
    DJ.$$("[data-vaud]", v).forEach(function (inp) {
      inp.addEventListener("input", function () { P.variants[Number(inp.getAttribute("data-vaud"))].audience = inp.value; save(); });
    });
    DJ.$$("[data-vhead]", v).forEach(function (inp) {
      inp.addEventListener("input", function () { P.variants[Number(inp.getAttribute("data-vhead"))].headline = inp.value; save(); });
    });
    DJ.$$("[data-vuse]", v).forEach(function (b) {
      b.addEventListener("click", function () {
        P.headline = P.variants[Number(b.getAttribute("data-vuse"))].headline;
        save();
        render();
        DJ.toast("Headline updated");
      });
    });
    DJ.$$("[data-vdel]", v).forEach(function (b) {
      b.addEventListener("click", function () {
        P.variants.splice(Number(b.getAttribute("data-vdel")), 1);
        save();
        DJ.$("#variants").innerHTML = variantsEditor();
        wireVariants(v);
      });
    });
  }

  /* ======================================================================
     CONNECT
     ====================================================================== */

  function healthLine() {
    var c = conn();
    if (!c.url || !c.key) return "Not set up. The Studio is in assisted mode: copy, paste and publish by hand.";
    if (!health) return "Checking the connector…";
    if (health.error) return "Couldn't use the connector: " + esc(health.error);
    return "Connected to your connector" + (health.warnings && health.warnings.length ? " · " + esc(health.warnings.join(" · ")) : "") + ".";
  }

  function pill(on, yes, no) { return '<span class="pill ' + (on ? "on" : "") + '">' + (on ? yes : no) + '</span>'; }

  function connCards() {
    var h = health && !health.error ? health : null;
    var li = h && h.linkedin || {};
    var days = li.expiresAt ? Math.max(0, Math.round((new Date(li.expiresAt) - new Date()) / 86400000)) : null;
    return [
      '<div class="conn-card"><h3>' + DJ.icon("linkedin") + 'LinkedIn ' + pill(li.connected, "Connected", li.configured ? "Not connected" : "Not set up") + '</h3>' +
        '<p>Posts to your profile through LinkedIn\'s official Posts API (the "Share on LinkedIn" product). Access lasts about 60 days, then you reconnect.</p>' +
        (li.connected ? '<p class="mono">' + esc(li.name || "Your profile") + (days != null ? ' · expires in ' + days + ' days' : '') + '</p>' : '') +
        (h && li.configured ? '<div class="link-row"><button class="btn small" type="button" id="li-connect">' + (li.connected ? "Reconnect" : "Connect LinkedIn") + '</button>' +
          (li.connected ? '<button class="btn small ghost" type="button" id="li-disconnect">Disconnect</button>' : '') + '</div>'
          : '<p class="hint">Needs LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET on the connector.</p>') +
      '</div>',
      '<div class="conn-card"><h3>' + DJ.icon("globe") + 'Your site ' + pill(h && h.github && h.github.configured, "Ready", "Not set up") + '</h3>' +
        '<p>Publishes a post as a page on your site by committing it to your GitHub repository.</p>' +
        (h && h.github && h.github.configured ? '<p class="mono">' + esc(h.github.repo) + ' · ' + esc(h.github.branch) + '</p>' : '<p class="hint">Needs GITHUB_TOKEN and GITHUB_REPO on the connector.</p>') +
      '</div>',
      '<div class="conn-card"><h3>' + DJ.icon("medium") + 'Medium ' + pill(h && h.medium && h.medium.configured, "Token set", "Import only") + '</h3>' +
        '<p>Medium stopped issuing new API tokens. If you already have one, add it as MEDIUM_TOKEN and posts go to Medium as drafts. Otherwise the Studio uses Medium\'s import tool, which also keeps the canonical link.</p>' +
      '</div>',
      '<div class="conn-card"><h3>' + DJ.icon("substack") + 'Substack <span class="pill">Assisted</span></h3>' +
        '<p>Substack has no publishing API. The Studio copies a formatted version and opens your editor. Tools that post to Substack use your login cookie and break without warning, so they are not used here.</p>' +
      '</div>',
      '<div class="conn-card"><h3>' + DJ.icon("download") + 'Cloud sync ' + pill(h && h.sync && h.sync.configured, "Ready", "Not set up") + '</h3>' +
        '<p>Keeps a copy of the Studio on your connector so it follows you between computers. Use it from the Data tab.</p>' +
      '</div>'
    ].join("");
  }

  function renderConnect(v) {
    var c = conn();
    v.innerHTML =
      '<div class="note-box">Connectors run through your own small server: a free Cloudflare Worker that keeps your API keys secret. Set it up once with <b>connector/README.md</b>, then paste its address and your studio key here. Without it, every platform still works in assisted mode.</div>' +
      '<div class="conn-setup">' +
        field("c-url", "Connector address", '<input id="c-url" type="url" placeholder="https://career-connector.your-name.workers.dev" value="' + esc(c.url || "") + '">') +
        field("c-key", "Studio key", '<input id="c-key" type="password" autocomplete="off" placeholder="The STUDIO_KEY secret you set on the Worker" value="' + esc(c.key || "") + '">') +
        '<div class="link-row"><button class="btn small" type="button" id="c-save">Save and test</button>' +
          '<button class="btn small ghost" type="button" id="c-forget">Forget on this device</button></div>' +
        '<p class="hint" id="c-result">' + healthLine() + '</p>' +
      '</div>' +
      '<div class="conn-grid">' + connCards() + '</div>' +
      '<div class="s-section"><h2 class="block-label">Addresses the Studio uses</h2>' +
        '<div class="conn-setup">' +
          field("set-site", "Your site", '<input id="set-site" type="url" value="' + esc(state.settings.siteUrl) + '">') +
          field("set-substack", "Your Substack", '<input id="set-substack" type="url" placeholder="https://yourname.substack.com" value="' + esc(state.settings.substackUrl) + '">') +
        '</div>' +
      '</div>';

    DJ.$("#c-save").addEventListener("click", function () {
      var url = DJ.$("#c-url").value.trim(), key = DJ.$("#c-key").value.trim();
      if (url && !/^https:\/\//i.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(url)) { DJ.toast("Use the https:// address of your Worker"); return; }
      if (!setConn({ url: url, key: key })) { DJ.toast("This browser blocks storage, so the connector can't be saved"); return; }
      DJ.$("#c-result").textContent = "Checking the connector…";
      refreshHealth().then(function () { render(); DJ.toast(health && !health.error ? "Connector OK" : "The connector didn't answer", 3500); });
    });
    DJ.$("#c-forget").addEventListener("click", function () {
      try { localStorage.removeItem(KEY_CONN); } catch (e) { /* nothing stored */ }
      health = null;
      render();
      DJ.toast("Connector details removed from this browser");
    });
    var lic = DJ.$("#li-connect");
    if (lic) lic.addEventListener("click", function () {
      var back = location.href.split("#")[0] + "#connect";
      api("/linkedin/auth-url", { body: { returnTo: back } }).then(function (r) { location.href = r.url; }, function (e) { DJ.toast(e.message, 6000); });
    });
    var lid = DJ.$("#li-disconnect");
    if (lid) lid.addEventListener("click", function () {
      if (!confirm("Disconnect LinkedIn? You can reconnect any time.")) return;
      api("/linkedin/disconnect", { body: {} }).then(function () { return refreshHealth(); }).then(render, function (e) { DJ.toast(e.message, 6000); });
    });
    DJ.$("#set-site").addEventListener("change", function (e) { state.settings.siteUrl = e.target.value.trim().replace(/\/+$/, ""); save(); });
    DJ.$("#set-substack").addEventListener("change", function (e) { state.settings.substackUrl = e.target.value.trim().replace(/\/+$/, ""); save(); });
  }

  /* ======================================================================
     DATA
     ====================================================================== */

  function pushCloud(quiet) {
    return api("/sync", { method: "PUT", body: state }).then(function (r) {
      state.settings.lastSync = r.updated || new Date().toISOString();
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked */ }
      if (!quiet) DJ.toast("Saved to the cloud");
      if (ui.tab === "data") render();
    }, function (e) { if (!quiet) DJ.toast(e.message, 6000); });
  }

  function pullCloud() {
    api("/sync").then(function (r) {
      if (!r || !r.state) { DJ.toast("Nothing saved in the cloud yet"); return; }
      if (!confirm("Replace the Studio in this browser with the cloud copy from " + new Date(r.state.updated || r.updated).toLocaleString() + "?")) return;
      state = normalise(r.state);
      persist();
      render();
      DJ.toast("Loaded from the cloud");
    }, function (e) { DJ.toast(e.message, 6000); });
  }

  function renderData(v) {
    var sync = can("sync");
    function card(title, text, actions) { return '<div class="conn-card"><h3>' + title + '</h3><p>' + text + '</p><div class="link-row">' + actions + '</div></div>'; }
    v.innerHTML =
      '<div class="conn-grid">' +
        card("Back up", "Download everything in the Studio (posts, plans, positioning) as one JSON file. Your connector key is never included.",
          '<button class="btn small" type="button" id="d-export">' + DJ.icon("download") + 'Export JSON</button>') +
        card("Restore", "Load a JSON file exported from the Studio. It replaces what is in this browser.",
          '<label class="btn small ghost" for="d-import">Import JSON</label><input id="d-import" type="file" accept="application/json,.json" hidden>') +
        card("Cloud sync", sync ? "Keep a copy on your connector so the Studio follows you between devices." + (state.settings.lastSync ? " Last saved " + esc(new Date(state.settings.lastSync).toLocaleString()) + "." : "")
                                : "Available once your connector has its KV store (see connector/README.md).",
          sync ? '<button class="btn small" type="button" id="d-push">Save to cloud</button><button class="btn small ghost" type="button" id="d-pull">Load from cloud</button>' +
                 '<label class="check"><input type="checkbox" id="d-auto"' + (state.settings.autoSync ? " checked" : "") + '> Save to the cloud after edits</label>'
               : '<span class="pill">Not set up</span>') +
        card("Start over", "Replace everything with the sample plan. Export first if you want to keep your work.",
          '<button class="btn small danger" type="button" id="d-reset">Reset to sample data</button>') +
      '</div>' +
      '<p class="hint mono" style="margin-top:16px">' + state.posts.length + ' posts · last change ' + esc(new Date(state.updated).toLocaleString()) + '</p>';

    DJ.$("#d-export").addEventListener("click", function () {
      DJ.download("writing-studio-" + today() + ".json", JSON.stringify(state, null, 2), "application/json");
    });
    DJ.$("#d-import").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var s = JSON.parse(reader.result);
          if (!s || s.version !== 2 || !Array.isArray(s.posts)) throw new Error("not a Studio file");
          if (!confirm("Replace the Studio in this browser with \"" + f.name + "\" (" + s.posts.length + " posts)?")) return;
          state = normalise(s);
          persist();
          render();
          DJ.toast("Imported " + s.posts.length + " posts");
        } catch (err) {
          DJ.toast("That file isn't a Writing Studio export", 4000);
        }
      };
      reader.readAsText(f);
    });
    if (sync) {
      DJ.$("#d-push").addEventListener("click", function () { pushCloud(false); });
      DJ.$("#d-pull").addEventListener("click", pullCloud);
      DJ.$("#d-auto").addEventListener("change", function (e) { state.settings.autoSync = e.target.checked; save(); });
    }
    DJ.$("#d-reset").addEventListener("click", function () {
      if (!confirm("Replace everything in the Studio with the sample plan? Your current posts in this browser will be lost unless you exported them.")) return;
      state = freshState();
      persist();
      ui.postId = null;
      render();
      DJ.toast("Studio reset to the sample plan");
    });
  }

  /* ---------- Start ---------- */

  parseHash();
  render();
  setSaved("Drafts are saved in this browser");
  /* When the connector answers, refresh only what depends on it, so typing isn't interrupted. */
  refreshHealth().then(function (h) {
    if (!h) return;
    if (ui.tab === "write") { var post = ui.postId ? find(ui.postId) : null; if (post) renderSide(post); }
    else if (ui.tab === "connect" || ui.tab === "data") render();
  });
})();
