// Canvas charts for StatAtlas. Drawn by hand with the 2D context — no chart
// library, so the first load stays small. Every chart honours devicePixelRatio
// so it stays crisp on phones, and every chart is labelled in the canvas
// itself so a screenshot shows the numbers without hovering.

const INK = '#16233a';
const MUTED = '#667085';
const TEAL = '#0f766e';
const AMBER = '#d97706';
const GRID = '#e3ddd0';

function setupCanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  canvas.style.height = cssHeight + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return ctx;
}

function niceMax(max) {
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const norm = max / pow;
  const step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return step * pow;
}

function drawAxes(ctx, x0, y0, x1, y1, ticks, formatTick, min, max) {
  ctx.strokeStyle = GRID;
  ctx.fillStyle = MUTED;
  ctx.font = '11px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const t of ticks) {
    const y = y0 - ((t - min) / (max - min)) * (y0 - y1);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.fillText(formatTick(t), x0 - 8, y);
  }
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y0);
  ctx.stroke();
}

// Horizontal bar chart: rows of { label, value, color }. Returns nothing;
// draws into the canvas element passed in.
export function drawBarChart(canvas, rows, formatValue) {
  const width = canvas.clientWidth || 900;
  const rowH = 34;
  const top = 8;
  const bottom = 8;
  const height = top + rows.length * rowH + bottom;
  const ctx = setupCanvas(canvas, width, height);
  const labelW = 130;
  const valueW = 90;
  const x0 = labelW;
  const x1 = width - valueW;
  const max = niceMax(Math.max(...rows.map((r) => r.value)));
  const barArea = x1 - x0;

  ctx.font = '13px -apple-system, "Segoe UI", Roboto, sans-serif';
  rows.forEach((row, i) => {
    const y = top + i * rowH;
    const barH = 20;
    const barY = y + (rowH - barH) / 2;
    // label
    ctx.fillStyle = INK;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.label, x0 - 10, barY + barH / 2);
    // track
    ctx.fillStyle = '#f0ece3';
    ctx.fillRect(x0, barY, barArea, barH);
    // bar
    ctx.fillStyle = row.color || TEAL;
    const w = Math.max(2, (row.value / max) * barArea);
    ctx.fillRect(x0, barY, w, barH);
    // value
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.font = '600 13px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(formatValue(row.value), x0 + w + 8, barY + barH / 2);
    ctx.font = '13px -apple-system, "Segoe UI", Roboto, sans-serif';
  });
}

// Vertical column chart for a yearly series: { year: value }.
// Negative values draw below the zero line.
export function drawColumnChart(canvas, series, formatValue) {
  const width = canvas.clientWidth || 440;
  const height = 240;
  const ctx = setupCanvas(canvas, width, height);
  const years = Object.keys(series).sort();
  const values = years.map((y) => series[y]);
  const max = niceMax(Math.max(0.1, ...values.map((v) => Math.max(0, v))));
  const min = Math.min(0, ...values);
  const padL = 44, padR = 10, padT = 14, padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const range = max - min;
  const zeroY = padT + (max / range) * plotH;

  const ticks = [min, (min + max) / 2, max];
  drawAxes(ctx, padL, zeroY, width - padR, padT, ticks.filter((t, i, a) => a.indexOf(t) === i), (t) => formatValue(t), 0, max);

  const slot = plotW / years.length;
  const barW = Math.min(46, slot * 0.55);
  ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
  years.forEach((year, i) => {
    const v = series[year];
    const cx = padL + slot * i + slot / 2;
    const y = padT + ((max - v) / range) * plotH;
    const h = Math.abs(zeroY - y);
    ctx.fillStyle = v >= 0 ? TEAL : AMBER;
    ctx.fillRect(cx - barW / 2, Math.min(y, zeroY), barW, Math.max(1, h));
    // value label
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = v >= 0 ? 'bottom' : 'top';
    ctx.fillText(formatValue(v), cx, v >= 0 ? y - 4 : y + h + 4);
    // year label
    ctx.fillStyle = MUTED;
    ctx.textBaseline = 'top';
    ctx.fillText(year, cx, height - padB + 8);
  });
}

// Line chart for a yearly series: { year: value }.
export function drawLineChart(canvas, series, formatValue) {
  const width = canvas.clientWidth || 440;
  const height = 240;
  const ctx = setupCanvas(canvas, width, height);
  const years = Object.keys(series).sort();
  const values = years.map((y) => series[y]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.15 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const padL = 52, padR = 14, padT = 20, padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const ticks = [lo, (lo + hi) / 2, hi];
  drawAxes(ctx, padL, height - padB, width - padR, padT, ticks, (t) => formatValue(t), lo, hi);

  const points = years.map((year, i) => ({
    x: padL + (i / (years.length - 1)) * plotW,
    y: padT + ((hi - series[year]) / (hi - lo)) * plotH,
    year,
    value: series[year],
  }));

  // area fill
  ctx.beginPath();
  ctx.moveTo(points[0].x, height - padB);
  points.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.lineTo(points[points.length - 1].x, height - padB);
  ctx.closePath();
  ctx.fillStyle = 'rgba(15, 118, 110, 0.10)';
  ctx.fill();

  // line
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // points + labels
  ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  points.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textBaseline = 'bottom';
    ctx.fillText(formatValue(p.value), p.x, p.y - 8);
    ctx.fillStyle = MUTED;
    ctx.font = '12px -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(p.year, p.x, height - padB + 8);
    ctx.font = '600 12px -apple-system, "Segoe UI", Roboto, sans-serif';
  });
}
