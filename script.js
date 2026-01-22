const state = {
  views: {
    overview: document.getElementById("view-overview"),
    assets: document.getElementById("view-assets"),
    analytics: document.getElementById("view-analytics"),
    map: document.getElementById("view-map"),
  },
  navButtons: Array.from(document.querySelectorAll(".nav-item")),
  lastSyncEl: document.getElementById("last-sync"),
  viewTitle: document.getElementById("view-title"),
  viewSubtitle: document.getElementById("view-subtitle"),
  productionChart: null,
  incidentChart: null,
  map: null,
  markers: [],
};

const copy = {
  overview: {
    title: "Overview Dashboard",
    subtitle:
      "Real-time safety, risk, and production insights across your oil & gas portfolio.",
  },
  assets: {
    title: "Search & Asset Management",
    subtitle: "Search and triage rigs, refineries, and pipeline assets.",
  },
  analytics: {
    title: "Company Analytics",
    subtitle: "Board-ready KPIs across risk, environment, and efficiency.",
  },
  map: {
    title: "Map Monitoring",
    subtitle:
      "Geospatial situational awareness with live site status and risk overlays.",
  },
};

const kpiData = {
  totalSites: 32,
  activeWells: 124,
  riskLevel: "Moderate",
  production: "94,200 bbl/day",
};

const complianceData = [
  { title: "Offshore", metric: "97.2%", sub: "PPE & Permit Adherence" },
  { title: "Onshore", metric: "95.4%", sub: "Isolation Compliance" },
  { title: "Pipelines", metric: "93.8%", sub: "Leak Detection Uptime" },
  { title: "Refineries", metric: "96.1%", sub: "Process Safety Checks" },
  { title: "Logistics", metric: "94.5%", sub: "Driver Safety Score" },
];

const alerts = [
  {
    title: "High pressure surge detected",
    meta: "Rig-17 · North Sea",
    tag: "Process Safety",
  },
  {
    title: "Gas leak sensor offline",
    meta: "Refinery-4 · Houston",
    tag: "Instrumentation",
  },
  {
    title: "Pipeline cathodic protection dip",
    meta: "Pipeline-8 · Alberta",
    tag: "Corrosion",
  },
  {
    title: "Dropped object near-miss",
    meta: "Rig-21 · Qatar",
    tag: "HSE",
  },
];

const assets = [
  {
    name: "Rig-17 Horizon",
    type: "Rig",
    location: "North Sea",
    status: "Active",
    region: "Europe",
    risk: "Moderate",
  },
  {
    name: "Rig-21 Falcon",
    type: "Rig",
    location: "Qatar",
    status: "Maintenance",
    region: "Middle East",
    risk: "Low",
  },
  {
    name: "Refinery-4 Gulf",
    type: "Refinery",
    location: "Houston, USA",
    status: "Risk",
    region: "North America",
    risk: "High",
  },
  {
    name: "Pipeline-8 Northern",
    type: "Pipeline",
    location: "Alberta, CA",
    status: "Active",
    region: "North America",
    risk: "Moderate",
  },
  {
    name: "Refinery-2 Atlantic",
    type: "Refinery",
    location: "Rotterdam, NL",
    status: "Active",
    region: "Europe",
    risk: "Low",
  },
  {
    name: "Pipeline-12 Coastal",
    type: "Pipeline",
    location: "Abu Dhabi, UAE",
    status: "Maintenance",
    region: "Middle East",
    risk: "Moderate",
  },
];

const metrics = [
  {
    metric: "Total Recordable Incident Rate",
    current: "0.82",
    target: "< 0.9",
    trend: "down",
    risk: "Low",
  },
  {
    metric: "Lost Time Injury Frequency",
    current: "0.14",
    target: "< 0.2",
    trend: "down",
    risk: "Low",
  },
  {
    metric: "Process Safety Event Rate",
    current: "0.32",
    target: "< 0.4",
    trend: "stable",
    risk: "Moderate",
  },
  {
    metric: "Unplanned Shutdowns",
    current: "3 this quarter",
    target: "< 4",
    trend: "down",
    risk: "Moderate",
  },
  {
    metric: "Flaring Intensity",
    current: "7.4 scf/bbl",
    target: "< 6.5",
    trend: "up",
    risk: "High",
  },
];

const performance = [
  { label: "Environmental Impact", score: "A-", color: "badge--green" },
  { label: "Operational Efficiency", score: "B+", color: "badge--blue" },
  { label: "Safety Compliance", score: "A", color: "badge--green" },
  { label: "Asset Integrity", score: "B", color: "badge--amber" },
  { label: "Emissions Control", score: "B-", color: "badge--amber" },
  { label: "Water Stewardship", score: "A-", color: "badge--green" },
];

const mapSites = [
  {
    name: "Rig-17 Horizon",
    coords: [57.5, 1.5],
    region: "Europe",
    risk: "Moderate",
    status: "Active",
  },
  {
    name: "Refinery-4 Gulf",
    coords: [29.76, -95.36],
    region: "North America",
    risk: "High",
    status: "Risk",
  },
  {
    name: "Pipeline-8 Northern",
    coords: [55, -113],
    region: "North America",
    risk: "Moderate",
    status: "Active",
  },
  {
    name: "Rig-21 Falcon",
    coords: [25.3, 51.5],
    region: "Middle East",
    risk: "Low",
    status: "Maintenance",
  },
  {
    name: "Refinery-2 Atlantic",
    coords: [51.9, 4.5],
    region: "Europe",
    risk: "Low",
    status: "Active",
  },
  {
    name: "Pipeline-12 Coastal",
    coords: [24.45, 54.4],
    region: "Middle East",
    risk: "Moderate",
    status: "Maintenance",
  },
  {
    name: "FPSO Pacific Star",
    coords: [1.3, 103.8],
    region: "Asia Pacific",
    risk: "Low",
    status: "Active",
  },
];

function init() {
  hydrateKPIs();
  renderCompliance();
  renderAlerts();
  initCharts();
  wireNav();
  wireAssetFilters();
  renderAssets();
  renderMetrics();
  renderPerformance();
  initMap();
  wireMapFilters();
  renderStream();
  updateLastSync();
}

function hydrateKPIs() {
  document.getElementById("kpi-total-sites").textContent = kpiData.totalSites;
  document.getElementById("kpi-active-wells").textContent = kpiData.activeWells;
  document.getElementById("kpi-risk-level").textContent = kpiData.riskLevel;
  document.getElementById("kpi-production-status").textContent =
    kpiData.production;
}

function renderCompliance() {
  const container = document.getElementById("compliance-grid");
  container.innerHTML = complianceData
    .map(
      (c) => `
      <div class="compliance-card">
        <div class="compliance-title">${c.title}</div>
        <div class="compliance-metric">${c.metric}</div>
        <div class="compliance-sub">${c.sub}</div>
      </div>
    `
    )
    .join("");
}

function renderAlerts() {
  const list = document.getElementById("alerts-list");
  list.innerHTML = alerts
    .map(
      (a) => `
      <li class="alert-item">
        <div class="alert-main">
          <span class="alert-title">${a.title}</span>
          <span class="alert-meta">${a.meta}</span>
        </div>
        <span class="alert-tag">${a.tag}</span>
      </li>
    `
    )
    .join("");
}

function initCharts() {
  const productionCtx = document.getElementById("production-chart");
  const incidentCtx = document.getElementById("incident-chart");

  const prodLabels = Array.from({ length: 7 }, (_, i) => `Day ${i + 1}`);
  const prodData = prodLabels.map(() => 82000 + Math.round(Math.random() * 6000));
  state.productionChart = new Chart(productionCtx, {
    type: "bar",
    data: {
      labels: prodLabels,
      datasets: [
        {
          type: "bar",
          label: "Production (bbl)",
          data: prodData,
          backgroundColor: "rgba(37, 99, 235, 0.3)",
          borderRadius: 6,
        },
        {
          type: "line",
          label: "Forecast",
          data: prodData.map((v) => v * 1.02),
          borderColor: "#22c55e",
          borderWidth: 2,
          tension: 0.35,
          fill: false,
        },
      ],
    },
    options: {
      responsive: true,
      scales: {
        y: { ticks: { callback: (v) => `${v.toLocaleString()}` } },
      },
      plugins: {
        legend: { display: true },
        tooltip: { callbacks: { label: (ctx) => `${ctx.formattedValue} bbl` } },
      },
    },
  });

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const incidentData = months.map(() => Math.round(Math.random() * 6) + 1);
  const complianceTrend = months.map(() => 90 + Math.round(Math.random() * 8));
  state.incidentChart = new Chart(incidentCtx, {
    type: "bar",
    data: {
      labels: months,
      datasets: [
        {
          type: "bar",
          label: "Incidents",
          data: incidentData,
          backgroundColor: "rgba(239, 68, 68, 0.3)",
          borderRadius: 6,
        },
        {
          type: "line",
          label: "Compliance %",
          data: complianceTrend,
          borderColor: "#2563eb",
          borderWidth: 2,
          tension: 0.35,
          yAxisID: "y1",
        },
      ],
    },
    options: {
      responsive: true,
      interaction: { mode: "index", intersect: false },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 2 } },
        y1: {
          position: "right",
          min: 80,
          max: 105,
          grid: { drawOnChartArea: false },
          ticks: { callback: (v) => `${v}%` },
        },
      },
    },
  });

  document
    .getElementById("production-range")
    .addEventListener("change", handleProductionRange);
  document
    .getElementById("incident-range")
    .addEventListener("change", handleIncidentRange);
}

function handleProductionRange(e) {
  const days = Number(e.target.value);
  const labels = Array.from({ length: days }, (_, i) => `Day ${i + 1}`);
  const data = labels.map(() => 82000 + Math.round(Math.random() * 8000));
  state.productionChart.data.labels = labels;
  state.productionChart.data.datasets[0].data = data;
  state.productionChart.data.datasets[1].data = data.map((v) => Math.round(v * 1.02));
  state.productionChart.update();
}

function handleIncidentRange(e) {
  const months = Number(e.target.value);
  const labels = Array.from({ length: months }, (_, i) => `M${i + 1}`);
  const incidents = labels.map(() => Math.round(Math.random() * 6) + 1);
  const compliance = labels.map(() => 90 + Math.round(Math.random() * 8));
  state.incidentChart.data.labels = labels;
  state.incidentChart.data.datasets[0].data = incidents;
  state.incidentChart.data.datasets[1].data = compliance;
  state.incidentChart.update();
}

function wireNav() {
  state.navButtons.forEach((btn) =>
    btn.addEventListener("click", () => switchView(btn.dataset.view))
  );
}

function switchView(view) {
  Object.values(state.views).forEach((v) => v.classList.remove("view--active"));
  state.views[view].classList.add("view--active");
  state.navButtons.forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  state.viewTitle.textContent = copy[view].title;
  state.viewSubtitle.textContent = copy[view].subtitle;
  if (view === "map") {
    setTimeout(() => state.map?.invalidateSize(), 150);
  }
}

function wireAssetFilters() {
  document
    .getElementById("asset-search")
    .addEventListener("input", renderAssets);
  document
    .getElementById("asset-type-filter")
    .addEventListener("change", renderAssets);
  document
    .getElementById("asset-status-filter")
    .addEventListener("change", renderAssets);
}

function renderAssets() {
  const search = document.getElementById("asset-search").value.toLowerCase();
  const type = document.getElementById("asset-type-filter").value;
  const status = document.getElementById("asset-status-filter").value;
  const grid = document.getElementById("asset-grid");

  const filtered = assets.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(search) ||
      a.location.toLowerCase().includes(search);
    const matchesType = type === "all" || a.type === type;
    const matchesStatus = status === "all" || a.status === status;
    return matchesSearch && matchesType && matchesStatus;
  });

  grid.innerHTML =
    filtered
      .map(
        (a) => `
      <div class="asset-card">
        <div class="asset-header">
          <div>
            <div class="asset-title">${a.name}</div>
            <div class="asset-location">${a.location}</div>
          </div>
          <span class="status-pill ${statusClass(a.status)}">${a.status}</span>
        </div>
        <div class="asset-meta">
          <span>${a.type}</span>
          <span>Region: ${a.region}</span>
          <span>Risk: ${a.risk}</span>
        </div>
        <div class="asset-actions">
          <button class="btn btn--primary"><i class="ph ph-eye"></i> View</button>
          <button class="btn"><i class="ph ph-pulse"></i> Analyze</button>
        </div>
      </div>
    `
      )
      .join("") || `<p>No assets match your search.</p>`;
}

function statusClass(status) {
  if (status === "Active") return "status-pill--active";
  if (status === "Maintenance") return "status-pill--maintenance";
  return "status-pill--risk";
}

function renderMetrics() {
  const body = document.getElementById("metrics-table-body");
  body.innerHTML = metrics
    .map(
      (m) => `
      <tr>
        <td>${m.metric}</td>
        <td>${m.current}</td>
        <td>${m.target}</td>
        <td class="${trendClass(m.trend)}">${trendIcon(m.trend)} ${m.trend}</td>
        <td><span class="badge ${riskBadge(m.risk)}">${m.risk}</span></td>
      </tr>
    `
    )
    .join("");
}

function trendClass(trend) {
  if (trend === "up") return "trend-up";
  if (trend === "down") return "trend-down";
  return "";
}

function trendIcon(trend) {
  if (trend === "up") return "▲";
  if (trend === "down") return "▼";
  return "•";
}

function riskBadge(risk) {
  if (risk === "High") return "badge--red";
  if (risk === "Moderate") return "badge--amber";
  return "badge--green";
}

function renderPerformance() {
  const container = document.getElementById("performance-pills");
  container.innerHTML = performance
    .map(
      (p) => `
      <div class="pill-card">
        <span class="pill-label">${p.label}</span>
        <span class="pill-score badge ${p.color}">${p.score}</span>
      </div>
    `
    )
    .join("");
}

function initMap() {
  state.map = L.map("map").setView([32, 20], 2.5);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
  }).addTo(state.map);
  renderMarkers();
}

function renderMarkers() {
  state.markers.forEach((m) => state.map.removeLayer(m));
  state.markers = [];

  const region = document.getElementById("map-region-filter").value;
  const risk = document.getElementById("map-risk-filter").value;

  mapSites
    .filter(
      (s) =>
        (region === "all" || s.region === region) &&
        (risk === "all" || s.risk === risk)
    )
    .forEach((site) => {
      const color =
        site.risk === "High"
          ? "red"
          : site.risk === "Moderate"
          ? "orange"
          : "green";
      const marker = L.circleMarker(site.coords, {
        radius: 8,
        color,
        fillColor: color,
        fillOpacity: 0.7,
      }).addTo(state.map);
      marker.bindPopup(
        `<strong>${site.name}</strong><br/>Region: ${site.region}<br/>Status: ${site.status}<br/>Risk: ${site.risk}`
      );
      state.markers.push(marker);
    });
}

function wireMapFilters() {
  document
    .getElementById("map-region-filter")
    .addEventListener("change", renderMarkers);
  document
    .getElementById("map-risk-filter")
    .addEventListener("change", renderMarkers);
}

function renderStream() {
  const list = document.getElementById("stream-list");
  const sample = mapSites.slice(0, 5).map((s, idx) => ({
    title: s.name,
    body:
      idx % 2 === 0
        ? "Telemetry stable · no anomalies detected."
        : "Maintenance window planned · systems in standby.",
    time: `${15 - idx}m ago`,
    risk: s.risk,
  }));
  list.innerHTML = sample
    .map(
      (s) => `
      <li class="stream-item">
        <div class="stream-header">
          <span class="stream-title">${s.title}</span>
          <span class="badge ${riskBadge(s.risk)}">${s.risk}</span>
        </div>
        <div class="stream-body">${s.body}</div>
        <div class="stream-meta">${s.time}</div>
      </li>
    `
    )
    .join("");
}

function updateLastSync() {
  const now = new Date();
  state.lastSyncEl.textContent = `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
}

document.addEventListener("DOMContentLoaded", init);

