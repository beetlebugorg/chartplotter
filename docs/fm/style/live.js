// The live charts of the docs pages, in place of the React components of
// the old Docusaurus site (LiveChart and Chart1Tests). The plugin
// docs/fm/chartplotter.tcl puts an empty element in the page:
//
// - <div data-live-chart>: the read-only widget of <chart-plotter> on
//   Annapolis harbor, from the demo bundle of demo/ (`make demo`).
// - <div data-chart1>: the S-52 PresLib "ECDIS Chart 1" sheet in one
//   widget, with a list of the reference panels. A click on a panel, or
//   Up and Down, frames that panel. The tiles come from chart1/ (`make
//   demo-chart1`). With no tiles, the element shows the overview picture.
//
// The script is assets/live.js, so the root of the site is "../".

const root = new URL("../", import.meta.url);
const demo = new URL("demo/", root).href;

function loadWidget() {
  const id = "chartplotter-widget-module";
  if (document.getElementById(id)) return;
  const s = document.createElement("script");
  s.type = "module";
  s.id = id;
  s.src = `${demo}src/chartplotter.mjs`;
  document.head.appendChild(s);
}

// Calls fn with the widget element when its map is ready, for up to 12 s.
function whenReady(el, fn) {
  let tries = 0;
  const iv = setInterval(() => {
    if (el.map) { clearInterval(iv); fn(el); }
    else if (++tries > 60) clearInterval(iv);
  }, 200);
}

function make(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") e.className = v; else e.setAttribute(k, v);
  }
  for (const k of kids) e.append(k);
  return e;
}

// Web Mercator scale to zoom (512-tile meters per pixel at z0).
const M_PER_PX_Z0 = 78271.516964020485;
const zoomFor = (scale, lat, pitch) =>
  Math.log2((M_PER_PX_Z0 * Math.cos((lat * Math.PI) / 180)) / (pitch * scale));

// The home page: Annapolis harbor at 1:6090. Widget mode ignores
// localStorage, so the display state of the demo is set at ready.
function liveChart(host) {
  const center = [-76.48167, 38.975];
  const zoom = zoomFor(6090, center[1], 0.0002645);
  const chart = make("chart-plotter", {widget: "", assets: demo, center: center.join(","), zoom: zoom.toFixed(3)});
  host.replaceChildren();
  host.className = "liveChart";
  host.append(chart);
  host.after(make("p", {class: "liveChart__caption"}, make("a", {href: demo}, "Open the chart full-screen →")));
  loadWidget();
  whenReady(chart, (el) => {
    if (typeof el.applyMariner === "function") {
      try { el.applyMariner({displayOther: true, showScaleBoundaries: true}); } catch (e) { /* best effort */ }
    }
  });
}

// The settings of the IHO PresLib reference plots, as in the MARINER
// block of scripts/preslib-chart1.mjs.
const MARINER = {
  displayBase: true, displayStandard: true, displayOther: true,
  dataQuality: true,
  depthUnit: "m",
  showContourLabels: true,
  shallowContour: 5, safetyContour: 10, deepContour: 30,
  highlightDateDependent: true,
  dateDependent: false,
  showMetaBounds: true,
  showFullSectorLines: false,
  boundaryStyle: "symbolized",
  simplifiedPoints: false,
};

// One row for each reference page (Part I §16, pages 238 to 253), as in
// the PANELS table of scripts/preslib-chart1.mjs. b is [W, S, E, N].
const HARBOR = 14000;
const PANELS = [
  {page: 238, label: "Whole sheet (overview)",         b: [-5.135803, 15.00018, -4.997983, 15.133311], scale: 60000},
  {page: 239, label: "Information about (A, B)",        b: [-5.1307, 15.0993, -5.1002, 15.1288]},
  {page: 240, label: "Information about (cont.)",       b: [-5.0982, 15.0993, -5.0677, 15.1288]},
  {page: 241, label: "Natural & man-made (C, D, E)",    b: [-5.0656, 15.0992, -5.0351, 15.1288]},
  {page: 242, label: "Port features (F)",               b: [-5.0331, 15.0993, -5.0026, 15.1288]},
  {page: 243, label: "Depths & currents (H, I)",        b: [-5.1307, 15.0677, -5.1002, 15.0973]},
  {page: 244, label: "Seabed & obstructions (J, K, L)", b: [-5.0982, 15.0677, -5.0677, 15.0973]},
  {page: 245, label: "Traffic routes (M)",              b: [-5.0656, 15.0677, -5.0351, 15.0973]},
  {page: 246, label: "Special areas (N)",               b: [-5.0331, 15.0677, -5.0026, 15.0973]},
  {page: 247, label: "Lights, buoys & beacons (P–S)",   b: [-5.1307, 15.0362, -5.1002, 15.0657]},
  {page: 248, label: "Buoys & beacons (Q)",             b: [-5.0982, 15.0362, -5.0676, 15.0657]},
  {page: 250, label: "Topmarks (Q)",                    b: [-5.0656, 15.0362, -5.0350, 15.0657]},
  {page: 251, label: "Approved new objects / V-AIS",    b: [-5.1307, 15.0046, -5.1002, 15.0342]},
  {page: 252, label: "Colour-test diagram (Day)",       b: [-5.0331, 15.0362, -5.0026, 15.0657], scheme: "day"},
  {page: 253, label: "Colour-test diagram (Dusk)",      b: [-5.0331, 15.0362, -5.0026, 15.0657], scheme: "dusk"},
].map((p) => {
  const [w, s, e, n] = p.b;
  return {...p, scale: p.scale || HARBOR, lng: (w + e) / 2, lat: (s + n) / 2};
});
const SHEET = PANELS[0];
const PAD = {top: 18, bottom: 18, left: 18, right: 18};
const PITCH = 0.00026458;

function fitPanel(el, p, animate) {
  const m = el && el.map;
  if (!m || typeof m.fitBounds !== "function") return false;
  const [w, s, e, n] = p.b;
  m.fitBounds([[w, s], [e, n]], {padding: PAD, duration: animate ? 900 : 0});
  return true;
}

async function chart1(host) {
  const manifest = new URL("chart1/charts-index.json", root).href;
  let ok = false;
  try { ok = (await fetch(manifest)).ok; } catch (e) { ok = false; }
  if (!ok) {
    host.className = "chart1 chart1--poster";
    host.replaceChildren(
      make("img", {class: "chart1__poster", src: new URL("img/chart1/page-238-overview.png", root).href,
        alt: "The S-52 ECDIS Chart 1 symbol sheet rendered by chartplotter"}),
      make("p", {class: "chart1__hint"}, "The live version needs the baked tiles: ",
        make("code", {}, "make demo DEMO_OUT=docs/static/demo"), " and ",
        make("code", {}, "make demo-chart1 DEMO_CHART1_OUT=docs/static/chart1"), "."));
    return;
  }
  let active = SHEET;
  let full = false;
  const chart = make("chart-plotter", {widget: "", spec: "", assets: demo, catalog: manifest, basemap: "none",
    center: `${SHEET.lng},${SHEET.lat}`, zoom: zoomFor(105000, SHEET.lat, PITCH).toFixed(3)});
  const fullBtn = make("button", {type: "button", class: "chart1__full", "aria-pressed": "false",
    title: "Fullscreen: compare against the spec plots"}, "⤢ Fullscreen");
  const list = make("ol", {class: "chart1__list"});
  for (const p of PANELS) {
    const b = make("button", {type: "button", "data-page": p.page, class: "chart1__test"},
      make("span", {class: "chart1__page"}, `p. ${p.page}`), make("span", {class: "chart1__label"}, p.label));
    b.addEventListener("click", () => go(p));
    list.append(make("li", {}, b));
  }
  host.className = "chart1";
  host.replaceChildren(
    make("div", {class: "chart1__panel"},
      make("div", {class: "chart1__head"},
        make("div", {class: "chart1__title"}, "Reference panels ", make("span", {class: "chart1__sub"}, "PresLib §16, pp. 238–253")),
        fullBtn),
      list),
    make("div", {class: "liveChart chart1__map"}, chart));

  const mark = () => {
    for (const b of list.querySelectorAll("button")) {
      b.classList.toggle("chart1__test--active", +b.dataset.page === active.page);
    }
  };
  function go(p) {
    active = p;
    mark();
    if (typeof chart.applyScheme === "function") {
      try { chart.applyScheme(p.scheme || "day"); } catch (e) { /* best effort */ }
    }
    if (!fitPanel(chart, p, true) && typeof chart.setView === "function") {
      chart.setView({lng: p.lng, lat: p.lat, scale: p.scale, animate: true, duration: 900});
    }
  }
  function step(dir) {
    const i = PANELS.indexOf(active);
    const ni = Math.min(PANELS.length - 1, Math.max(0, i + dir));
    if (ni === i) return;
    go(PANELS[ni]);
    const b = list.querySelector(`button[data-page="${PANELS[ni].page}"]`);
    if (b) b.focus();
  }
  const onNav = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
  };
  list.addEventListener("keydown", onNav);
  const onKey = (e) => {
    if (e.key === "Escape") { setFull(false); return; }
    if (e.defaultPrevented) return;
    onNav(e);
  };
  function setFull(v) {
    full = v;
    host.classList.toggle("chart1--full", full);
    fullBtn.setAttribute("aria-pressed", String(full));
    fullBtn.textContent = full ? "✕ Exit" : "⤢ Fullscreen";
    fullBtn.title = full ? "Exit fullscreen (Esc)" : "Fullscreen: compare against the spec plots";
    document.body.style.overflow = full ? "hidden" : "";
    if (full) addEventListener("keydown", onKey); else removeEventListener("keydown", onKey);
    setTimeout(() => {
      if (!chart.map) return;
      try { chart.map.resize(); } catch (e) { /* older map */ }
      fitPanel(chart, active, false);
    }, 80);
  }
  fullBtn.addEventListener("click", () => setFull(!full));
  mark();
  loadWidget();
  // The features have SCAMIN 1:139,000, so the zoom stays above it.
  whenReady(chart, (el) => {
    try { el.map.setMinZoom(zoomFor(139000, SHEET.lat, PITCH)); } catch (e) { /* older map */ }
    if (typeof el.applyMariner === "function") {
      try { el.applyMariner(MARINER); } catch (e) { /* best effort */ }
    }
    if (typeof el.applyScheme === "function") {
      try { el.applyScheme("day"); } catch (e) { /* best effort */ }
    }
    fitPanel(el, SHEET, false);
  });
}

for (const el of document.querySelectorAll("[data-live-chart]")) liveChart(el);
for (const el of document.querySelectorAll("[data-chart1]")) chart1(el);
