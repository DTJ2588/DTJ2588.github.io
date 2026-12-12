/* ==========================================================================
   lego.js: the 3D brick baseplate on the landing page.
   Uses Three.js r149 (loaded from a CDN in index.html as a plain script).

   - A 26 x 18 stud baseplate with five brick builds, one per page.
     The builds, their labels and links come from SITE.landing.modules.
   - Bricks drop in and click into place on load.
   - Drag to turn the plate, hover a build to lift it, click it to open the page.
   - Click the empty plate to drop a brick there (they stack).
   - Colours come from the CSS brick tokens, so light/dark themes just work.
   - Respects prefers-reduced-motion; falls back to a static picture without WebGL.

   To change a build, edit the BUILDS functions below. Units: 1 = one stud,
   a brick is 1.2 tall, a plate 0.4.
   ========================================================================== */

(function () {
  "use strict";

  var api = window.LegoStage = { ready: false };

  var BH = 1.2, PH = 0.4, GAP = 0.04, STUD_R = 0.3, STUD_H = 0.18;
  var COLS = 26, ROWS = 18;

  /* ---------- The brick builds (one per page) ----------
     Each returns a list of bricks: { w, d, h, x, z, y, c, studs, rot }
     x/z are stud offsets from the build's corner; c is a palette role. */
  var BUILDS = {
    /* The measurement device as a sculpture: base, projector glow, column, bracket and camera. */
    tower: function () {
      return [
        { w: 4, d: 4, h: PH, x: 0, z: 0, y: 0, c: "navy" },
        { w: 2, d: 2, h: BH, x: 1, z: 1, y: PH, c: "cobalt", studs: false },
        { w: 2, d: 2, h: BH, x: 1, z: 1, y: PH + BH, c: "trans", studs: false },
        { w: 2, d: 2, h: BH, x: 1, z: 1, y: PH + 2 * BH, c: "cobalt", studs: false },
        { w: 2, d: 2, h: BH, x: 1, z: 1, y: PH + 3 * BH, c: "azure", studs: false },
        { w: 2, d: 3, h: PH, x: 1, z: 0, y: PH + 4 * BH, c: "ice" },
        { w: 2, d: 1, h: BH, x: 1, z: 0, y: 2 * PH + 4 * BH, c: "navy" }
      ];
    },
    /* Career stairs: one step per stage, getting lighter as it climbs. */
    stairs: function () {
      var out = [{ w: 4, d: 2, h: PH, x: 0, z: 0, y: 0, c: "ice" }];
      var roles = ["navy", "indigo", "cobalt", "azure"];
      for (var i = 0; i < 4; i++) {
        for (var k = 0; k <= i; k++) {
          out.push({ w: 1, d: 2, h: BH, x: i, z: 0, y: PH + k * BH, c: roles[i], studs: k === i });
        }
      }
      return out;
    },
    /* Sound: an equalizer of 1 x 1 columns with glowing peaks. */
    equalizer: function () {
      var heights = [1, 2, 4, 3, 4, 2, 3, 1];
      var out = [{ w: 8, d: 2, h: PH, x: 0, z: 0, y: 0, c: "navy" }];
      heights.forEach(function (n, i) {
        for (var k = 0; k < n; k++) {
          var top = k === n - 1;
          out.push({ w: 1, d: 1, h: BH, x: i, z: 1, y: PH + k * BH, c: top ? "trans" : (k % 2 ? "azure" : "sky"), studs: top });
        }
        out.push({ w: 1, d: 1, h: PH, x: i, z: 0, y: PH, c: i % 2 ? "white" : "ice" });
      });
      return out;
    },
    /* Writing: a slightly messy stack of pages with a cover and a pen. */
    pages: function () {
      var rots = [0, 0.07, -0.05, 0.1, -0.02];
      var roles = ["white", "ice", "white", "ice", "cobalt"];
      var out = [];
      rots.forEach(function (r, i) {
        out.push({ w: 4, d: 3, h: PH, x: 0, z: 0, y: i * PH, c: roles[i], studs: false, rot: r });
      });
      out.push({ w: 2, d: 1, h: PH, x: 1, z: 1, y: 5 * PH, c: "sky", studs: false });
      out.push({ w: 4, d: 1, h: PH, x: 4.6, z: 1.2, y: 0, c: "navy", studs: false, rot: -0.5, free: true });
      return out;
    },
    /* Profile: a nameplate with a glowing "open to roles" light. */
    nameplate: function () {
      return [
        { w: 4, d: 3, h: PH, x: 0, z: 0, y: 0, c: "ice" },
        { w: 4, d: 2, h: BH, x: 0, z: 0, y: PH, c: "cobalt", studs: false },
        { w: 4, d: 2, h: PH, x: 0, z: 0, y: PH + BH, c: "white", studs: false },
        { w: 1, d: 1, h: BH, x: 3, z: 2, y: PH, c: "trans" }
      ];
    }
  };

  /* Loose bricks scattered on the plate: [w, d, col, row, role] */
  /* (Kept off the left of the plate, which sits under the hero text on desktop.) */
  var EXTRAS = [
    [2, 2, 13, 15, "sky"], [1, 4, 20, 0, "navy"], [2, 3, 22, 15, "white"], [1, 2, 8, 3, "trans"],
    [2, 2, 9, 14, "azure"], [1, 1, 24, 2, "ice"], [2, 1, 1, 6, "cobalt"], [1, 2, 24, 8, "sky"]
  ];

  var DROP_SIZES = [[2, 2], [1, 2], [2, 1], [1, 1], [2, 3], [3, 2], [1, 3], [2, 4]];
  var DROP_ROLES = ["navy", "indigo", "cobalt", "azure", "sky", "ice", "white", "trans"];

  function hasWebGL() {
    try {
      var c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) { return false; }
  }

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  /* ---------- Static fallback: the same builds as an isometric SVG ---------- */
  api.drawFallback = function (host, modules) {
    if (!host) return;
    var s = 15, boxes = [{ x0: 0, x1: COLS, z0: 0, z1: ROWS, y0: -0.32, y1: 0, c: "plate" }];
    (modules || []).forEach(function (mod) {
      var at = mod.at || [0, 0];
      (BUILDS[mod.build] || BUILDS.tower)().forEach(function (b) {
        if (b.free) return;
        boxes.push({ x0: at[0] + b.x, x1: at[0] + b.x + b.w, z0: at[1] + b.z, z1: at[1] + b.z + b.d, y0: b.y, y1: b.y + b.h, c: b.c });
      });
    });
    boxes.sort(function (a, b) { return (a.x0 + a.z0) - (b.x0 + b.z0) || a.y0 - b.y0; });
    var fills = { plate: "var(--surface)", navy: "var(--b-navy)", indigo: "var(--b-indigo)", cobalt: "var(--b-cobalt)", azure: "var(--b-azure)",
      sky: "var(--b-sky)", ice: "var(--b-ice)", white: "var(--b-white)", trans: "rgba(134,170,255,.75)" };
    function pt(x, y, z) { return [((x - z) * 0.866 * s).toFixed(1), ((x + z) * 0.5 * s - y * s).toFixed(1)]; }
    function poly(pts, fill, shade) {
      var d = pts.map(function (p) { return p.join(","); }).join(" ");
      return '<polygon points="' + d + '" style="fill:' + fill + '"/>' + (shade ? '<polygon points="' + d + '" fill="#000" fill-opacity="' + shade + '"/>' : '');
    }
    var out = boxes.map(function (b) {
      var f = fills[b.c] || fills.cobalt;
      return poly([pt(b.x0, b.y1, b.z0), pt(b.x1, b.y1, b.z0), pt(b.x1, b.y1, b.z1), pt(b.x0, b.y1, b.z1)], f, 0) +
        poly([pt(b.x0, b.y0, b.z1), pt(b.x1, b.y0, b.z1), pt(b.x1, b.y1, b.z1), pt(b.x0, b.y1, b.z1)], f, 0.12) +
        poly([pt(b.x1, b.y0, b.z0), pt(b.x1, b.y0, b.z1), pt(b.x1, b.y1, b.z1), pt(b.x1, b.y1, b.z0)], f, 0.26);
    }).join("");
    var minX = -ROWS * 0.866 * s - 4, maxX = COLS * 0.866 * s + 4, minY = -8 * s, maxY = (COLS + ROWS) * 0.5 * s + 0.4 * s;
    host.innerHTML = '<svg viewBox="' + minX.toFixed(0) + ' ' + minY.toFixed(0) + ' ' + (maxX - minX).toFixed(0) + ' ' + (maxY - minY).toFixed(0) +
      '" role="img" aria-label="Brick builds on a baseplate" style="width:100%;height:auto;display:block">' +
      '<g stroke="rgba(255,255,255,.35)" stroke-width=".6" stroke-linejoin="round">' + out + '</g></svg>';
  };

  api.init = function (opts) {
    var T = window.THREE;
    var stage = opts.stage, canvas = opts.canvas, labelsEl = opts.labels;
    var modules = opts.modules || [];
    if (!T || !canvas || !hasWebGL()) { stage.classList.add("no-webgl"); return false; }

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (T.ColorManagement && "legacyMode" in T.ColorManagement) T.ColorManagement.legacyMode = false;

    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (e) {
      stage.classList.add("no-webgl");
      return false;
    }
    var small = Math.min(window.innerWidth, window.innerHeight) < 600;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(30, 1, 0.1, 400);
    var target = new T.Vector3(0, 1.4, 0);

    /* ---------- Lights ---------- */
    var hemi = new T.HemisphereLight(0xeef3ff, 0x22337a, 0.95);
    scene.add(hemi);
    var sun = new T.DirectionalLight(0xffffff, 1.35);
    sun.position.set(9, 20, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    var sc = sun.shadow.camera;
    sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 70;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    scene.add(sun);
    var rim = new T.DirectionalLight(0xa9c2ff, 0.5);
    rim.position.set(-14, 9, -12);
    scene.add(rim);

    /* ---------- Materials (one per palette role) ---------- */
    var ROLE_VARS = {
      navy: ["--b-navy", "#0f1d63"], indigo: ["--b-indigo", "#3a2fb8"], cobalt: ["--b-cobalt", "#2148df"],
      azure: ["--b-azure", "#3f7cff"], sky: ["--b-sky", "#9cb8ff"], ice: ["--b-ice", "#dbe5ff"],
      white: ["--b-white", "#f6f8ff"], trans: [null, "#86aaff"]
    };
    var mats = {}, matsHi = {};
    Object.keys(ROLE_VARS).forEach(function (role) {
      var trans = role === "trans";
      var base = {
        color: 0xffffff,
        roughness: trans ? 0.12 : 0.34,
        metalness: 0,
        clearcoat: trans ? 1 : 0.5,
        clearcoatRoughness: trans ? 0.08 : 0.3
      };
      if (trans) { base.transparent = true; base.opacity = 0.62; }
      mats[role] = new T.MeshPhysicalMaterial(base);
      matsHi[role] = new T.MeshPhysicalMaterial(base);
      if (trans) { mats[role].emissive = new T.Color(0x3d6bff); mats[role].emissiveIntensity = 0.35; }
    });
    var plateMat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5 });

    function applyPalette() {
      var dark = (window.DJ && window.DJ.theme && window.DJ.theme() === "dark");
      Object.keys(ROLE_VARS).forEach(function (role) {
        var spec = ROLE_VARS[role];
        var hex = spec[0] ? cssVar(spec[0], spec[1]) : spec[1];
        mats[role].color.set(hex);
        matsHi[role].color.set(hex);
        matsHi[role].emissive = new T.Color(dark ? 0x3355ff : 0x2a52ff);
        matsHi[role].emissiveIntensity = dark ? 0.35 : 0.22;
      });
      plateMat.color.set(dark ? "#16226a" : "#f5f8ff");
      hemi.color.set(dark ? 0xb8c8ff : 0xeef3ff);
      hemi.groundColor.set(dark ? 0x0a1240 : 0x2a3b85);
      hemi.intensity = dark ? 0.75 : 0.95;
      sun.intensity = dark ? 1.15 : 1.35;
      shadowCatcher.material.opacity = dark ? 0.35 : 0.16;
    }

    /* ---------- Geometry ---------- */
    var geoCache = {};

    function roundedRect(w, d, r) {
      var s = new T.Shape(), x = -w / 2, y = -d / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + d - r);
      s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
      s.lineTo(x + r, y + d);
      s.quadraticCurveTo(x, y + d, x, y + d - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }

    function merge(list) {
      var pos = [], nor = [], total = 0;
      list.forEach(function (g) {
        var ng = g.index ? g.toNonIndexed() : g;
        if (!ng.getAttribute("normal")) ng.computeVertexNormals();
        pos.push(ng.getAttribute("position").array);
        nor.push(ng.getAttribute("normal").array);
        total += ng.getAttribute("position").array.length;
      });
      var P = new Float32Array(total), N = new Float32Array(total), o = 0;
      for (var i = 0; i < pos.length; i++) { P.set(pos[i], o); N.set(nor[i], o); o += pos[i].length; }
      var out = new T.BufferGeometry();
      out.setAttribute("position", new T.BufferAttribute(P, 3));
      out.setAttribute("normal", new T.BufferAttribute(N, 3));
      out.computeBoundingBox();
      out.computeBoundingSphere();
      return out;
    }

    function brickGeometry(w, d, h, studs) {
      var key = w + "x" + d + "x" + h + (studs ? "s" : "");
      if (geoCache[key]) return geoCache[key];
      var bev = 0.035;
      var W = w - GAP - 2 * bev, D = d - GAP - 2 * bev;
      var body = new T.ExtrudeGeometry(roundedRect(W, D, 0.07), {
        depth: h - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 3
      });
      body.rotateX(-Math.PI / 2);
      body.translate(0, bev, 0);
      var parts = [body];
      if (studs) {
        var stud = new T.CylinderGeometry(STUD_R, STUD_R, STUD_H, 20);
        for (var i = 0; i < w; i++) {
          for (var j = 0; j < d; j++) {
            var s = stud.clone();
            s.translate(i - (w - 1) / 2, h + STUD_H / 2 - 0.004, j - (d - 1) / 2);
            parts.push(s);
          }
        }
      }
      return (geoCache[key] = merge(parts));
    }

    function makeBrick(w, d, h, role, studs) {
      var m = new T.Mesh(brickGeometry(w, d, h, studs !== false), mats[role] || mats.cobalt);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.role = role;
      return m;
    }

    /* ---------- Baseplate ---------- */
    var world = new T.Group();
    scene.add(world);

    var plate = new T.Mesh(new T.BoxGeometry(COLS - 0.02, 0.32, ROWS - 0.02), plateMat);
    plate.position.y = -0.16;
    plate.receiveShadow = true;
    plate.castShadow = true;
    plate.userData.plate = true;
    world.add(plate);

    var studGeo = new T.CylinderGeometry(STUD_R, STUD_R, STUD_H, 16);
    var studs = new T.InstancedMesh(studGeo, plateMat, COLS * ROWS);
    var mtx = new T.Matrix4(), n = 0;
    for (var gx = 0; gx < COLS; gx++) {
      for (var gz = 0; gz < ROWS; gz++) {
        mtx.makeTranslation(-COLS / 2 + gx + 0.5, STUD_H / 2, -ROWS / 2 + gz + 0.5);
        studs.setMatrixAt(n++, mtx);
      }
    }
    studs.receiveShadow = true;
    studs.userData.plate = true;
    world.add(studs);

    var shadowCatcher = new T.Mesh(new T.PlaneGeometry(140, 140), new T.ShadowMaterial({ opacity: 0.16 }));
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = -1.6;
    shadowCatcher.receiveShadow = true;
    scene.add(shadowCatcher);

    /* Height of the tallest brick on each stud, so dropped bricks stack. */
    var heights = [];
    for (var hx = 0; hx < COLS; hx++) { heights.push(new Array(ROWS).fill(0)); }
    function footprintTop(gx0, gz0, w, d) {
      var top = 0;
      for (var x = gx0; x < gx0 + w; x++) for (var z = gz0; z < gz0 + d; z++) {
        if (x >= 0 && x < COLS && z >= 0 && z < ROWS) top = Math.max(top, heights[x][z]);
      }
      return top;
    }
    function markFootprint(gx0, gz0, w, d, top) {
      for (var x = Math.floor(gx0); x < Math.ceil(gx0 + w); x++) for (var z = Math.floor(gz0); z < Math.ceil(gz0 + d); z++) {
        if (x >= 0 && x < COLS && z >= 0 && z < ROWS) heights[x][z] = Math.max(heights[x][z], top);
      }
    }

    /* ---------- Bricks, animation bookkeeping ---------- */
    var animated = [];     // every brick that drops in
    var pickables = [plate, studs];
    var startTime = performance.now();

    function addDrop(mesh, y, delay) {
      mesh.userData.y = y;
      mesh.userData.delay = delay;
      mesh.userData.fall = 8 + Math.random() * 3;
      mesh.userData.t0 = performance.now();
      mesh.position.y = reduce ? y : y + mesh.userData.fall + 40;
      animated.push(mesh);
    }

    function dropOffset(t, h) {
      if (t <= 0) return h + 40;
      if (t < 0.72) { var u = t / 0.72; return h * (1 - u * u); }
      if (t < 1) { var v = (t - 0.72) / 0.28; return 0.22 * Math.sin(Math.PI * v) * (1 - v); }
      return 0;
    }

    /* ---------- Build the modules ---------- */
    var mods = [];
    modules.forEach(function (mod, mi) {
      var build = BUILDS[mod.build] || BUILDS.tower;
      var parts = build();
      var group = new T.Group();
      group.userData.module = mod;
      world.add(group);

      var maxX = 0, maxZ = 0, top = 0;
      parts.forEach(function (b) { if (!b.free) { maxX = Math.max(maxX, b.x + b.w); maxZ = Math.max(maxZ, b.z + b.d); } });
      var at = mod.at || [0, 0];
      var gx0 = Math.max(0, Math.min(COLS - maxX, at[0]));
      var gz0 = Math.max(0, Math.min(ROWS - maxZ, at[1]));

      parts.forEach(function (b, bi) {
        var m = makeBrick(b.w, b.d, b.h, b.c, b.studs);
        m.position.x = -COLS / 2 + gx0 + b.x + b.w / 2;
        m.position.z = -ROWS / 2 + gz0 + b.z + b.d / 2;
        if (b.rot) m.rotation.y = b.rot;
        m.userData.module = mod;
        group.add(m);
        pickables.push(m);
        addDrop(m, b.y, 350 + mi * 260 + bi * 70);
        top = Math.max(top, b.y + b.h);
        if (!b.free) markFootprint(gx0 + b.x, gz0 + b.z, b.w, b.d, b.y + b.h);
      });

      var anchor = new T.Vector3(-COLS / 2 + gx0 + maxX / 2, top + 0.7, -ROWS / 2 + gz0 + maxZ / 2);
      mods.push({ mod: mod, group: group, anchor: anchor, lift: 0, liftTo: 0, index: mi });
    });

    EXTRAS.forEach(function (e, i) {
      var w = e[0], d = e[1], gxe = e[2], gze = e[3];
      if (gxe + w > COLS || gze + d > ROWS) return;
      var y = footprintTop(gxe, gze, w, d);
      var m = makeBrick(w, d, BH, e[4], true);
      m.position.set(-COLS / 2 + gxe + w / 2, 0, -ROWS / 2 + gze + d / 2);
      world.add(m);
      pickables.push(m);
      addDrop(m, y, 350 + modules.length * 260 + 300 + i * 90);
      markFootprint(gxe, gze, w, d, y + BH);
    });

    /* ---------- Labels (real links over the canvas) ---------- */
    var accentVars = { tower: "--b-cobalt", stairs: "--b-indigo", equalizer: "--b-azure", pages: "--b-sky", nameplate: "--b-navy" };
    mods.forEach(function (m, i) {
      var a = document.createElement("a");
      a.className = "brick-label";
      a.href = m.mod.href;
      a.style.setProperty("--c", "var(" + (accentVars[m.mod.build] || "--b-cobalt") + ")");
      a.innerHTML = '<span class="dot"></span><span class="num">' + String(i + 1).padStart(2, "0") + '</span>' +
        '<span class="txt">' + window.DJ.esc(m.mod.label) + '</span><span class="note">· ' + window.DJ.esc(m.mod.note || "") + '</span>';
      a.addEventListener("mouseenter", function () { setHover(m); });
      a.addEventListener("mouseleave", function () { setHover(null); });
      a.addEventListener("focus", function () { setHover(m); });
      a.addEventListener("blur", function () { setHover(null); });
      labelsEl.appendChild(a);
      m.label = a;
    });

    /* ---------- Camera framing ---------- */
    var W = 1, H = 1, R = 34, baseAz = Math.PI / 4, baseEl = 0.6;
    var yaw = 0, yawVel = 0, parX = 0, parY = 0, curX = 0, curY = 0;
    var intro = reduce ? 1 : 0;

    /* Aim at the middle of the builds, not the middle of the plate. */
    if (mods.length) {
      target.x = mods.reduce(function (s, m) { return s + m.anchor.x; }, 0) / mods.length;
      target.z = mods.reduce(function (s, m) { return s + m.anchor.z; }, 0) / mods.length;
    }

    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    /* Frame the builds in the space the hero text leaves free:
       wide screens put the text on the left, narrow screens put it on top.
       px per unit at the target = H / (0.536 * R) for a 30 degree lens. */
    var SCENE_W = 18, SCENE_H = 13.5;
    function fit() {
      var r = stage.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      var cr = opts.copy ? opts.copy.getBoundingClientRect() : null;
      if (W > 760) {
        var left = clamp(cr ? (cr.right - r.left + 24) / W : 0.5, 0.3, 0.62);
        var freeW = (1 - left) * W;
        R = clamp(Math.max(SCENE_W * H / (0.536 * 0.92 * freeW), SCENE_H / (0.536 * 0.85)), 30, 70);
        camera.setViewOffset(W, H, -((left + 1) / 2 - 0.5) * W, -H * 0.03, W, H);
      } else {
        var top = clamp(cr ? (cr.bottom - r.top + 12) / H : 0.55, 0.3, 0.8);
        var freeH = (1 - top) * H;
        R = clamp(Math.max(SCENE_W * H / (0.536 * 0.95 * W), SCENE_H * H / (0.536 * 0.92 * freeH)), 30, 140);
        camera.setViewOffset(W, H, 0, -((top + 1) / 2 - 0.5) * H, W, H);
      }
      camera.updateProjectionMatrix();
    }

    function placeCamera() {
      var e = 1 - Math.pow(1 - intro, 3);
      var dist = R * (1.28 - 0.28 * e);
      var az = baseAz + yaw + curX * 0.09 + (1 - e) * 0.35;
      var el = baseEl + curY * 0.05 + (1 - e) * 0.12;
      camera.position.set(
        target.x + dist * Math.cos(el) * Math.sin(az),
        target.y + dist * Math.sin(el),
        target.z + dist * Math.cos(el) * Math.cos(az)
      );
      camera.lookAt(target);
    }

    /* ---------- Hover and picking ---------- */
    var ray = new T.Raycaster(), ndc = new T.Vector2(), hovered = null;

    function pick(clientX, clientY) {
      var r = canvas.getBoundingClientRect();
      ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);
      var hits = ray.intersectObjects(pickables, false);
      return hits.length ? hits[0] : null;
    }

    function setHover(m) {
      if (hovered === m) return;
      if (hovered) {
        hovered.liftTo = 0;
        hovered.group.traverse(function (o) { if (o.isMesh) o.material = mats[o.userData.role] || o.material; });
        if (hovered.label) hovered.label.classList.remove("active");
      }
      hovered = m;
      if (m) {
        m.liftTo = 0.45;
        m.group.traverse(function (o) { if (o.isMesh) o.material = matsHi[o.userData.role] || o.material; });
        if (m.label) m.label.classList.add("active");
      }
      canvas.classList.toggle("pointing", !!m);
    }

    function moduleOf(obj) {
      while (obj) { if (obj.userData && obj.userData.module) return obj.userData.module; obj = obj.parent; }
      return null;
    }

    /* ---------- Dropping bricks on click ---------- */
    var userBricks = [];
    function dropBrick(point) {
      var size = DROP_SIZES[Math.floor(Math.random() * DROP_SIZES.length)];
      var w = size[0], d = size[1];
      var gxp = Math.floor(point.x + COLS / 2 - w / 2 + 0.5);
      var gzp = Math.floor(point.z + ROWS / 2 - d / 2 + 0.5);
      gxp = Math.max(0, Math.min(COLS - w, gxp));
      gzp = Math.max(0, Math.min(ROWS - d, gzp));
      var y = footprintTop(gxp, gzp, w, d);
      if (y > 9) return;
      var role = DROP_ROLES[Math.floor(Math.random() * DROP_ROLES.length)];
      var m = makeBrick(w, d, BH, role, true);
      m.position.set(-COLS / 2 + gxp + w / 2, 0, -ROWS / 2 + gzp + d / 2);
      m.userData.user = true;
      world.add(m);
      pickables.push(m);
      m.userData.y = y;
      m.userData.delay = 0;
      m.userData.fall = 7;
      m.userData.t0 = performance.now();
      m.position.y = reduce ? y : y + 7;
      animated.push(m);
      markFootprint(gxp, gzp, w, d, y + BH);
      userBricks.push(m);
      if (userBricks.length > 60) {
        var old = userBricks.shift();
        world.remove(old);
        pickables.splice(pickables.indexOf(old), 1);
        animated.splice(animated.indexOf(old), 1);
      }
      wake();
    }

    /* ---------- Pointer input ---------- */
    var dragging = false, downX = 0, downY = 0, lastX = 0, moved = 0, pendingMove = null;

    canvas.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true;
      downX = lastX = e.clientX;
      downY = e.clientY;
      moved = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.classList.add("dragging");
      wake();
    });
    canvas.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      parX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      parY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (dragging) {
        var dx = e.clientX - lastX;
        lastX = e.clientX;
        moved += Math.abs(dx) + Math.abs(e.clientY - downY) * 0.2;
        yaw -= dx * 0.006;
        yawVel = -dx * 0.006;
        if (moved > 6) setHover(null);
      } else {
        pendingMove = { x: e.clientX, y: e.clientY };
      }
      wake();
    });
    function endDrag(e, cancelled) {
      if (!dragging) return;
      dragging = false;
      canvas.classList.remove("dragging");
      if (!cancelled && moved < 6) {
        var hit = pick(e.clientX, e.clientY);
        var mod = hit && moduleOf(hit.object);
        if (mod && mod.href) { window.location.href = mod.href; return; }
        if (hit) dropBrick(hit.point);
      }
    }
    canvas.addEventListener("pointerup", function (e) { endDrag(e, false); });
    canvas.addEventListener("pointercancel", function (e) { endDrag(e, true); });
    canvas.addEventListener("pointerleave", function () { if (!dragging) { setHover(null); parX = 0; parY = 0; } });

    /* ---------- Loop ---------- */
    var running = false, onScreen = true, idleFrames = 0;
    var v3 = new T.Vector3();

    function updateLabels() {
      /* Read every label width first, then write, so the browser lays out once. */
      var widths = mods.map(function (m) { return m.label ? m.label.offsetWidth : 0; });
      mods.forEach(function (m, i) {
        if (!m.label) return;
        v3.copy(m.anchor);
        v3.y += m.lift;
        v3.project(camera);
        var half = widths[i] / 2 + 8;
        var x = clamp((v3.x * 0.5 + 0.5) * W, half, Math.max(half, W - half));
        var y = (-v3.y * 0.5 + 0.5) * H;
        var show = v3.z < 1 && y > 40 && y < H + 20;
        m.label.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) translate(-50%, calc(-100% - 10px))";
        m.label.style.visibility = show ? "visible" : "hidden";
      });
    }

    function tick(now) {
      var busy = false;
      if (!reduce && intro < 1) { intro = Math.min(1, (now - startTime) / 2600); busy = true; }

      if (!dragging && Math.abs(yawVel) > 0.0001) { yaw += yawVel; yawVel *= 0.92; busy = true; }
      if (!reduce) {
        curX += (parX - curX) * 0.05;
        curY += (parY - curY) * 0.05;
        if (Math.abs(parX - curX) > 0.001 || Math.abs(parY - curY) > 0.001) busy = true;
      }

      for (var i = 0; i < animated.length; i++) {
        var m = animated[i], u = m.userData;
        if (u.done) continue;
        var t = (now - u.t0 - u.delay) / 650;
        if (reduce || t >= 1) { m.position.y = u.y; u.done = true; continue; }
        m.position.y = u.y + dropOffset(t, u.fall);
        busy = true;
      }

      mods.forEach(function (md) {
        if (Math.abs(md.liftTo - md.lift) > 0.002) {
          md.lift += (md.liftTo - md.lift) * (reduce ? 1 : 0.18);
          md.group.position.y = md.lift;
          busy = true;
        }
      });

      if (pendingMove && !dragging) {
        var hit = pick(pendingMove.x, pendingMove.y);
        var mod = hit && moduleOf(hit.object);
        setHover(mod ? mods.filter(function (x) { return x.mod === mod; })[0] : null);
        pendingMove = null;
      }

      placeCamera();
      return busy;
    }

    function frame(now) {
      if (!running) return;
      var busy = tick(now);
      renderer.render(scene, camera);
      updateLabels();
      idleFrames = busy ? 0 : idleFrames + 1;
      if (idleFrames > 30 || !onScreen || document.hidden) { running = false; return; }
      requestAnimationFrame(frame);
    }

    function wake() {
      if (running || !onScreen || document.hidden) return;
      running = true;
      idleFrames = 0;
      requestAnimationFrame(frame);
    }

    /* ---------- Public controls ---------- */
    api.rebuild = function () {
      userBricks.forEach(function (m) {
        world.remove(m);
        pickables.splice(pickables.indexOf(m), 1);
        animated.splice(animated.indexOf(m), 1);
      });
      userBricks = [];
      heights.forEach(function (col) { col.fill(0); });
      animated.forEach(function (m) {
        var u = m.userData;
        u.done = false;
        u.t0 = performance.now();
        if (!reduce) m.position.y = u.y + u.fall + 40;
        var bb = new T.Box3().setFromObject(m);
        markFootprint(bb.min.x + COLS / 2 + GAP, bb.min.z + ROWS / 2 + GAP, bb.max.x - bb.min.x - 2 * GAP, bb.max.z - bb.min.z - 2 * GAP, u.y + (bb.max.y - bb.min.y));
      });
      yaw = 0;
      yawVel = 0;
      wake();
    };

    /* ---------- Start ---------- */
    applyPalette();
    fit();
    placeCamera();
    renderer.render(scene, camera);
    updateLabels();
    setTimeout(function () { mods.forEach(function (m) { if (m.label) m.label.classList.add("ready"); }); }, reduce ? 0 : 1500);

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { fit(); wake(); renderer.render(scene, camera); updateLabels(); }, 80);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { fit(); renderer.render(scene, camera); updateLabels(); wake(); });
    }
    document.addEventListener("dj:theme", function () { applyPalette(); wake(); });
    document.addEventListener("visibilitychange", wake);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        wake();
      }).observe(stage);
    }

    api.ready = true;
    wake();
    return true;
  };
})();
