import { TRANSLATIONS } from "./i18n.js";

const YEARS = ["2020", "2021", "2022", "2023", "2024", "2026"];
const METRIC_CONFIG = {
  solar2_v: { unit: "V", decimals: 2, colorLight: "#d97706", colorDark: "#f59e0b" },
  lipo2_v: { unit: "V", decimals: 3, colorLight: "#15803d", colorDark: "#3fb950" },
  temp_c: { unit: "°C", decimals: 1, colorLight: "#b91c1c", colorDark: "#f85149" },
  power_mw: { unit: "mW", decimals: 1, colorLight: "#0369a1", colorDark: "#58a6ff" },
  current2_a: { unit: "A", decimals: 3, colorLight: "#7e22ce", colorDark: "#bc8cff" }
};

const state = {
  lang: localStorage.getItem("phumysolar_lang") || "en",
  theme: localStorage.getItem("phumysolar_theme") ||
    (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  year: "all",
  granularity: "daily",
  metric: "lipo2_v",
  filterText: "",
  rawRows: [],
  filteredRows: [],
  hoverIdx: -1
};

const csvCache = new Map();

function t(key, vars = {}) {
  const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.en;
  let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  localStorage.setItem("phumysolar_theme", state.theme);
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = state.theme === "dark" ? "☀️ Light" : "🌙 Dark";
  drawChart();
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  localStorage.setItem("phumysolar_lang", state.lang);
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === state.lang);
  });
  updateStatusBar();
  renderTable();
  drawChart();
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",");
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length !== headers.length) continue;
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      const h = headers[j];
      const val = cols[j];
      if (h === "ts") {
        obj[h] = val;
      } else {
        const num = Number(val);
        obj[h] = Number.isFinite(num) ? num : null;
      }
    }
    rows.push(obj);
  }
  return rows;
}

async function fetchYearCsv(granularity, year) {
  const key = `${granularity}:${year}`;
  if (csvCache.has(key)) return csvCache.get(key);
  const res = await fetch(`data/phumy2/${granularity}/${year}.csv`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  const parsed = parseCsv(text);
  csvCache.set(key, parsed);
  return parsed;
}

async function loadDataset() {
  const statusEl = document.getElementById("statusText");
  statusEl.textContent = t("loadingData");

  // Disable "all" for hourly to avoid loading >1.6MB at once unless requested; auto-switch to 2023 if needed
  const allOpt = document.querySelector('#yearSelect option[value="all"]');
  if (allOpt) {
    allOpt.disabled = state.granularity === "hourly";
    if (state.granularity === "hourly" && state.year === "all") {
      state.year = "2023";
      document.getElementById("yearSelect").value = "2023";
    }
  }

  try {
    let rows = [];
    if (state.year === "all") {
      const chunks = await Promise.all(YEARS.map((y) => fetchYearCsv(state.granularity, y)));
      rows = chunks.flat();
    } else {
      rows = await fetchYearCsv(state.granularity, state.year);
    }
    state.rawRows = rows;
    applyFilterAndRender();
  } catch (err) {
    console.error(err);
    statusEl.textContent = t("errorData");
  }
}

function getMetricValues(row) {
  if (state.metric === "power_mw") {
    const vAvg = row.solar2_v_avg ?? 0;
    const vMin = row.solar2_v_min ?? 0;
    const vMax = row.solar2_v_max ?? 0;
    return {
      avg: ((vAvg * vAvg) / 48) * 1000,
      min: ((vMin * vMin) / 48) * 1000,
      max: ((vMax * vMax) / 48) * 1000
    };
  }
  return {
    avg: row[`${state.metric}_avg`],
    min: row[`${state.metric}_min`],
    max: row[`${state.metric}_max`]
  };
}

function applyFilterAndRender() {
  const q = state.filterText.trim().toLowerCase();
  state.filteredRows = q
    ? state.rawRows.filter((r) => r.ts.toLowerCase().includes(q))
    : state.rawRows;

  updateStats();
  updateStatusBar();
  renderTable();
  drawChart();
}

function updateStatusBar() {
  const statusEl = document.getElementById("statusText");
  if (!statusEl) return;
  const granLabel = state.granularity === "daily" ? t("optDaily") : t("optHourly");
  const yearLabel = state.year === "all" ? t("optAllYears") : state.year;
  statusEl.textContent = t("loadedStatus", {
    count: state.filteredRows.length.toLocaleString(),
    granularity: granLabel,
    year: yearLabel
  });
}

function updateStats() {
  const cfg = METRIC_CONFIG[state.metric];
  let sum = 0;
  let count = 0;
  let minVal = Infinity;
  let maxVal = -Infinity;

  for (const r of state.filteredRows) {
    const m = getMetricValues(r);
    if (m.avg !== null && Number.isFinite(m.avg)) {
      sum += m.avg;
      count++;
    }
    if (m.min !== null && Number.isFinite(m.min) && m.min < minVal) minVal = m.min;
    if (m.max !== null && Number.isFinite(m.max) && m.max > maxVal) maxVal = m.max;
  }

  document.getElementById("statPointsVal").textContent = state.filteredRows.length.toLocaleString();
  document.getElementById("statAvgVal").textContent =
    count > 0 ? `${(sum / count).toFixed(cfg.decimals)} ${cfg.unit}` : "–";
  document.getElementById("statMinVal").textContent =
    Number.isFinite(minVal) ? `${minVal.toFixed(cfg.decimals)} ${cfg.unit}` : "–";
  document.getElementById("statMaxVal").textContent =
    Number.isFinite(maxVal) ? `${maxVal.toFixed(cfg.decimals)} ${cfg.unit}` : "–";
}

function renderTable() {
  const tbody = document.getElementById("dataTableBody");
  if (!tbody) return;
  const cfg = METRIC_CONFIG[state.metric];
  const slice = state.filteredRows.slice(-200).reverse();
  tbody.innerHTML = slice
    .map((r) => {
      const m = getMetricValues(r);
      const fmt = (v) => (v !== null && Number.isFinite(v) ? v.toFixed(cfg.decimals) : "–");
      return `<tr>
        <td>${r.ts}</td>
        <td>${r.n_samples ?? "–"}</td>
        <td>${fmt(m.avg)} ${cfg.unit}</td>
        <td>${fmt(m.min)} ${cfg.unit}</td>
        <td>${fmt(m.max)} ${cfg.unit}</td>
      </tr>`;
    })
    .join("");
}

function drawChart() {
  const canvas = document.getElementById("historyChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const pad = { top: 18, right: 18, bottom: 34, left: 56 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  ctx.clearRect(0, 0, w, h);

  const styles = getComputedStyle(document.documentElement);
  const textColor = styles.getPropertyValue("--text-muted").trim();
  const gridColor = styles.getPropertyValue("--chart-grid").trim();
  const cfg = METRIC_CONFIG[state.metric];
  const lineColor = state.theme === "dark" ? cfg.colorDark : cfg.colorLight;

  const rows = state.filteredRows;
  if (rows.length === 0) return;

  // Compute y bounds
  let yMin = Infinity;
  let yMax = -Infinity;
  const points = rows.map((r) => {
    const m = getMetricValues(r);
    if (m.min !== null && m.min < yMin) yMin = m.min;
    if (m.max !== null && m.max > yMax) yMax = m.max;
    if (m.avg !== null && m.avg < yMin) yMin = m.avg;
    if (m.avg !== null && m.avg > yMax) yMax = m.avg;
    return m;
  });

  if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) return;
  if (yMin === yMax) {
    yMin -= 1;
    yMax += 1;
  } else {
    const margin = (yMax - yMin) * 0.08;
    yMin = Math.max(0, yMin - margin);
    yMax += margin;
  }

  const xOf = (i) => pad.left + (rows.length === 1 ? plotW / 2 : (i / (rows.length - 1)) * plotW);
  const yOf = (v) => pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  // Horizontal grid + Y labels
  ctx.strokeStyle = gridColor;
  ctx.fillStyle = textColor;
  ctx.font = "11px system-ui, sans-serif";
  ctx.lineWidth = 1;
  const yTicks = 5;
  for (let i = 0; i <= yTicks; i++) {
    const val = yMin + ((yMax - yMin) * i) / yTicks;
    const y = yOf(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(`${val.toFixed(cfg.decimals)}`, pad.left - 8, y);
  }

  // X labels
  const xTicks = Math.min(6, rows.length);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let i = 0; i < xTicks; i++) {
    const idx = xTicks === 1 ? 0 : Math.round((i / (xTicks - 1)) * (rows.length - 1));
    const label = rows[idx].ts.slice(0, 10);
    ctx.fillText(label, xOf(idx), h - pad.bottom + 8);
  }

  // Min-Max band
  ctx.fillStyle = lineColor + "24";
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < points.length; i++) {
    const v = points[i].max ?? points[i].avg;
    if (v === null) continue;
    const x = xOf(i);
    const y = yOf(v);
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else {
      ctx.lineTo(x, y);
    }
  }
  for (let i = points.length - 1; i >= 0; i--) {
    const v = points[i].min ?? points[i].avg;
    if (v === null) continue;
    ctx.lineTo(xOf(i), yOf(v));
  }
  ctx.closePath();
  ctx.fill();

  // Avg line
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  started = false;
  for (let i = 0; i < points.length; i++) {
    const v = points[i].avg;
    if (v === null) {
      started = false;
      continue;
    }
    const x = xOf(i);
    const y = yOf(v);
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  // Hover crosshair
  if (state.hoverIdx >= 0 && state.hoverIdx < rows.length) {
    const m = points[state.hoverIdx];
    const x = xOf(state.hoverIdx);
    ctx.strokeStyle = textColor;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    if (m.avg !== null) {
      ctx.fillStyle = lineColor;
      ctx.beginPath();
      ctx.arc(x, yOf(m.avg), 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function setupChartHover() {
  const canvas = document.getElementById("historyChart");
  const tooltip = document.getElementById("chartTooltip");
  if (!canvas || !tooltip) return;

  canvas.addEventListener("mousemove", (e) => {
    if (state.filteredRows.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const padLeft = 56;
    const padRight = 18;
    const plotW = rect.width - padLeft - padRight;
    const relX = Math.max(0, Math.min(plotW, e.clientX - rect.left - padLeft));
    const idx = Math.round((relX / plotW) * (state.filteredRows.length - 1));
    state.hoverIdx = idx;
    const row = state.filteredRows[idx];
    const m = getMetricValues(row);
    const cfg = METRIC_CONFIG[state.metric];
    const fmt = (v) => (v !== null && Number.isFinite(v) ? `${v.toFixed(cfg.decimals)} ${cfg.unit}` : "–");

    tooltip.innerHTML = `
      <div><strong>${row.ts}</strong></div>
      <div>${t("colAvg")}: ${fmt(m.avg)}</div>
      <div>${t("colMin")}: ${fmt(m.min)}</div>
      <div>${t("colMax")}: ${fmt(m.max)}</div>
      <div>${t("colSamples")}: ${row.n_samples ?? "–"}</div>
    `;
    tooltip.style.display = "block";
    const tipX = Math.min(rect.width - 185, Math.max(8, e.clientX - rect.left + 12));
    const tipY = Math.max(8, e.clientY - rect.top - 70);
    tooltip.style.left = `${tipX}px`;
    tooltip.style.top = `${tipY}px`;
    drawChart();
  });

  canvas.addEventListener("mouseleave", () => {
    state.hoverIdx = -1;
    tooltip.style.display = "none";
    drawChart();
  });
}

function downloadFilteredCsv() {
  if (state.filteredRows.length === 0) return;
  const headers = Object.keys(state.filteredRows[0]);
  const lines = [headers.join(",")];
  for (const r of state.filteredRows) {
    lines.push(headers.map((h) => r[h] ?? "").join(","));
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `phumy2_${state.granularity}_${state.year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function init() {
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      applyTranslations();
    });
  });

  document.getElementById("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  document.getElementById("yearSelect").addEventListener("change", (e) => {
    state.year = e.target.value;
    loadDataset();
  });

  document.getElementById("granularitySelect").addEventListener("change", (e) => {
    state.granularity = e.target.value;
    loadDataset();
  });

  document.getElementById("metricSelect").addEventListener("change", (e) => {
    state.metric = e.target.value;
    applyFilterAndRender();
  });

  document.getElementById("dateFilter").addEventListener("input", (e) => {
    state.filterText = e.target.value;
    applyFilterAndRender();
  });

  document.getElementById("downloadCsvBtn").addEventListener("click", downloadFilteredCsv);

  document.getElementById("toggleTableBtn").addEventListener("click", () => {
    const wrap = document.getElementById("tableContainer");
    wrap.hidden = !wrap.hidden;
  });

  setupChartHover();
  window.addEventListener("resize", drawChart);

  applyTheme();
  applyTranslations();
  loadDataset();
}

document.addEventListener("DOMContentLoaded", init);
