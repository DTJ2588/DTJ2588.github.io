/* ==========================================================================
   landing.js: the 3D landing page (index.html).
   Renders the hero text and the sections below the stage from content/site.js,
   then starts the brick scene in lego.js once Three.js has loaded.
   ========================================================================== */

(function () {
  "use strict";

  var S = window.SITE || {};
  var DJ = window.DJ;
  var esc = DJ.esc;
  var p = S.profile || {};
  var L = S.landing || {};
  var modules = DJ.visible(L.modules);

  var BUILD_COLOR = { tower: "--b-cobalt", stairs: "--b-indigo", equalizer: "--b-azure", pages: "--b-sky", nameplate: "--b-navy" };
  var LIGHT_BUILDS = { pages: true };

  /* ---------- Hero copy over the stage ---------- */

  DJ.$("#stage-copy").innerHTML =
    '<p class="eyebrow">' + esc(L.eyebrow || "Career platform") + '</p>' +
    '<h1>' + esc(p.name) + '</h1>' +
    '<p class="headline">' + esc(p.headline) + '</p>' +
    '<p class="tagline">' + esc(p.tagline) + '</p>' +
    '<div class="hero-actions">' + (L.ctas || []).map(function (c) {
      return '<a class="btn' + (c.primary ? '' : ' ghost') + '" href="' + esc(c.href) + '">' + esc(c.label) + '</a>';
    }).join("") + '</div>' +
    '<div class="social" aria-label="Profiles">' + DJ.visible(S.links).map(DJ.socialLink).join("") + '</div>' +
    '<p class="meta">' + esc(p.current) + '<br>' + esc(p.location) + (p.relocation ? ' · ' + esc(p.relocation) : '') + '</p>';

  var hint = DJ.$("#stage-hint");
  if (hint) hint.textContent = L.hint || "";

  /* ---------- Platform map ---------- */

  DJ.$("#map-body").innerHTML =
    DJ.head("The platform", "Five builds, one baseplate.", "Each build on the plate above opens one part of the platform. Here they are as a list.") +
    '<div class="map">' + modules.map(function (m, i) {
      var light = LIGHT_BUILDS[m.build] ? ';color:var(--brick-ink)' : '';
      return '<a class="map-card reveal" href="' + esc(m.href) + '">' +
        '<span class="brick-badge studded" style="--c: var(' + (BUILD_COLOR[m.build] || "--b-cobalt") + ')' + light + '">' + String(i + 1).padStart(2, "0") + '</span>' +
        '<h3>' + esc(m.label) + '</h3>' +
        '<p>' + esc(m.note) + '</p>' +
        '<span class="go">Open →</span>' +
      '</a>';
    }).join("") + '</div>';

  /* ---------- Numbers ---------- */

  DJ.$("#numbers-body").innerHTML =
    DJ.head("In numbers", "Evidence, not adjectives.") +
    '<div class="stats">' + (S.stats || []).map(function (s) {
      return '<div class="stat studded reveal"><span class="v">' + esc(s.value) + '</span><span class="l">' + esc(s.label) + '</span></div>';
    }).join("") + '</div>';

  /* ---------- Current and next projects ---------- */

  DJ.$("#now-body").innerHTML =
    DJ.head("Projects", "Current and next", "What I'm building now, and what comes after.") +
    '<div class="projects">' + DJ.visible(S.projects).map(DJ.projectCard).join("") + '</div>';

  /* ---------- Contact ---------- */

  DJ.$("#contact-body").innerHTML = DJ.contact();

  /* ---------- Start the 3D stage once Three.js and lego.js have loaded ---------- */

  function start() {
    var stage = DJ.$("#stage");
    var ok = false;
    if (window.LegoStage && window.LegoStage.init) {
      try {
        ok = window.LegoStage.init({
          stage: stage,
          canvas: DJ.$("#lego"),
          labels: DJ.$("#stage-labels"),
          copy: DJ.$("#stage-copy"),
          fallback: DJ.$("#stage-fallback"),
          modules: modules
        });
      } catch (e) {
        ok = false;
        if (window.console) console.warn("3D stage could not start:", e);
      }
    }
    if (!ok) {
      stage.classList.add("no-webgl");
      if (window.LegoStage && window.LegoStage.drawFallback) window.LegoStage.drawFallback(DJ.$("#stage-fallback"), modules);
    }
    var reset = DJ.$("#lego-reset");
    if (reset) reset.addEventListener("click", function () { if (window.LegoStage && window.LegoStage.rebuild) window.LegoStage.rebuild(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
