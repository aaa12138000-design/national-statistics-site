// View renderers for StatAtlas. Each view returns an HTML string for #app
// and, where it has a chart, a mount() that draws the canvas after insertion.
// All figures come from data.js (World Bank WDI, 2023) and are labelled with
// their source and year wherever they appear.

import { COUNTRIES, INDICATORS, DATA_YEAR, SOURCE_NAME, CHECKED_ON } from './data.js';
import { fmtInt, fmtMoney, fmtMoneyShort, fmtPop, fmtPopShort, fmtIndicator, fmtAxisMoney, fmtRate, fmtSignedRate } from './format.js';
import { drawBarChart, drawColumnChart, drawLineChart } from './charts.js';

const byCode = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));
const REGIONS = ['All regions', 'Americas', 'Europe', 'Asia & Pacific', 'Africa'];

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function countryLink(c) {
  return '#/country/' + c.code;
}

function regionChip(region) {
  return region;
}

// ---------- home ----------

export function renderHome(state) {
  const q = (state.q || '').trim().toLowerCase();
  const region = state.region || 'All regions';
  const sort = state.sort || 'gdp';
  let list = COUNTRIES.filter((c) => {
    if (region !== 'All regions' && c.region !== region) return false;
    if (q && !(c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))) return false;
    return true;
  });
  const sorters = {
    gdp: (a, b) => b.gdp - a.gdp,
    gdppc: (a, b) => b.gdppc - a.gdppc,
    pop: (a, b) => b.pop - a.pop,
    life: (a, b) => b.life - a.life,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  list = [...list].sort(sorters[sort] || sorters.gdp);

  const top5 = [...COUNTRIES].sort((a, b) => b.gdp - a.gdp).slice(0, 5);
  const totalPop = COUNTRIES.reduce((s, c) => s + c.pop, 0);
  const totalGdp = COUNTRIES.reduce((s, c) => s + c.gdp, 0);

  const cards = list.map((c) => `
    <a class="country-card" href="${countryLink(c)}">
      <div class="card-top"><span class="code-badge">${c.code}</span><h3>${esc(c.name)}</h3></div>
      <div class="region-tag">${esc(c.region)}</div>
      <div class="card-stats">
        <div class="stat-mini"><div class="label">Population</div><div class="value">${fmtPop(c.pop)}</div></div>
        <div class="stat-mini"><div class="label">GDP</div><div class="value">${fmtMoneyShort(c.gdp)}</div></div>
        <div class="stat-mini"><div class="label">GDP per capita</div><div class="value">$${fmtInt(c.gdppc)}</div></div>
        <div class="stat-mini"><div class="label">Life expectancy</div><div class="value">${fmtRate(c.life, 1)} yrs</div></div>
      </div>
    </a>`).join('');

  return `
  <section class="hero">
    <h1>National statistics, explored.</h1>
    <p class="lede">Population, GDP, life expectancy, unemployment, inflation and more for <strong>16 countries</strong> — real figures from the <strong>World Bank</strong>, reference year <strong>${DATA_YEAR}</strong>. Search a country, filter by region, or open one to see its full picture.</p>
    <p class="source-note">Source: ${esc(SOURCE_NAME)} · Checked ${esc(CHECKED_ON)} · ${COUNTRIES.length} countries · ${fmtPop(totalPop)} people · ${fmtMoney(totalGdp)} combined GDP</p>
  </section>

  <div class="controls">
    <div class="search-box"><input id="search" type="search" placeholder="Search a country — try “Japan” or “BRA”…" value="${esc(state.q || '')}" aria-label="Search countries"></div>
    <select id="sort" aria-label="Sort countries">
      <option value="gdp"${sort === 'gdp' ? ' selected' : ''}>Sort: largest GDP</option>
      <option value="gdppc"${sort === 'gdppc' ? ' selected' : ''}>Sort: GDP per capita</option>
      <option value="pop"${sort === 'pop' ? ' selected' : ''}>Sort: largest population</option>
      <option value="life"${sort === 'life' ? ' selected' : ''}>Sort: longest life expectancy</option>
      <option value="name"${sort === 'name' ? ' selected' : ''}>Sort: name A–Z</option>
    </select>
  </div>
  <div class="chips" role="group" aria-label="Filter by region">
    ${REGIONS.map((r) => `<button class="chip${region === r ? ' active' : ''}" data-region="${esc(r)}">${esc(r)}</button>`).join('')}
  </div>
  <p class="result-count">${list.length} of ${COUNTRIES.length} countries shown</p>

  ${list.length ? `<div class="card-grid">${cards}</div>` : `<div class="empty-state">No country matches “${esc(state.q || '')}”${region !== 'All regions' ? ' in ' + esc(region) : ''}. Try another name or clear the search.</div>`}

  <section class="chart-card">
    <h2>The five largest economies, ${DATA_YEAR}</h2>
    <canvas id="gdp-chart" aria-label="Bar chart of the five largest economies by GDP"></canvas>
    <p class="chart-caption">GDP at market prices, current US dollars. Source: ${esc(SOURCE_NAME)}, indicator NY.GDP.MKTP.CD, ${DATA_YEAR}.</p>
  </section>

  <section>
    <h2>Start somewhere</h2>
    <p>Open a country for its eight headline indicators, five-year trends and a full sourced table. Or <a href="#/compare">compare two countries</a> side by side, and read <a href="#/indicators">what each indicator means</a> before you quote it.</p>
    <div class="detail-actions">
      <a class="btn" href="#/country/USA">United States</a>
      <a class="btn ghost" href="#/country/IND">India</a>
      <a class="btn ghost" href="#/country/NGA">Nigeria</a>
      <a class="btn ghost" href="#/compare">Compare countries</a>
    </div>
  </section>`;
}

export function mountHome() {
  const canvas = document.getElementById('gdp-chart');
  if (!canvas) return;
  const top5 = [...COUNTRIES].sort((a, b) => b.gdp - a.gdp).slice(0, 5);
  drawBarChart(canvas, top5.map((c, i) => ({
    label: c.name, value: c.gdp, color: i === 0 ? '#0f766e' : '#3d6b8e',
  })), fmtAxisMoney);
}

// ---------- country detail ----------

export function renderCountry(code) {
  const c = byCode[code];
  if (!c) {
    return `<section class="hero"><h1>Country not found</h1><p class="lede">There is no “${esc(code)}” in this explorer yet. <a href="#/">Back to all countries</a>.</p></section>`;
  }
  const tiles = INDICATORS.map((ind) => `
    <div class="indicator-tile">
      <div class="label">${esc(ind.label)}</div>
      <div class="value">${fmtIndicator(ind.key, c[ind.key])}</div>
      <div class="unit">${esc(ind.unit)}</div>
      <div class="src">World Bank WDI · ${ind.code} · ${DATA_YEAR}</div>
    </div>`).join('');

  const rows = INDICATORS.map((ind) => `
    <tr><td>${esc(ind.label)}</td><td class="num">${fmtIndicator(ind.key, c[ind.key])}</td><td>${esc(ind.unit)}</td><td>${ind.code}</td></tr>`).join('');

  const others = COUNTRIES.filter((o) => o.code !== c.code).slice(0, 6);

  return `
  <section class="detail-head">
    <p class="crumb"><a href="#/">All countries</a> / ${esc(c.region)}</p>
    <h1>${esc(c.name)}</h1>
    <p class="region-tag">${esc(c.region)} · Country code ${c.code} · Reference year ${DATA_YEAR}</p>
  </section>

  <div class="indicator-grid">${tiles}</div>

  <div class="chart-row">
    <section class="chart-card">
      <h2>Population, 2019–${DATA_YEAR}</h2>
      <canvas id="pop-chart" aria-label="Line chart of population 2019 to 2023"></canvas>
      <p class="chart-caption">Mid-year population. Source: ${esc(SOURCE_NAME)}, SP.POP.TOTL.</p>
    </section>
    <section class="chart-card">
      <h2>GDP growth, 2019–${DATA_YEAR}</h2>
      <canvas id="growth-chart" aria-label="Column chart of annual GDP growth 2019 to 2023"></canvas>
      <p class="chart-caption">Annual % growth of GDP at market prices, constant local currency. Source: ${esc(SOURCE_NAME)}, NY.GDP.MKTP.KD.ZG.</p>
    </section>
  </div>

  <section>
    <h2>All indicators, ${DATA_YEAR}</h2>
    <table class="detail-table">
      <thead><tr><th>Indicator</th><th class="num">Value</th><th>Unit</th><th>World Bank code</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="source-note">Every figure above is the World Bank World Development Indicators value for ${DATA_YEAR}, checked ${esc(CHECKED_ON)}. See <a href="#/sources">Sources</a> for method notes.</p>
  </section>

  <div class="detail-actions">
    <a class="btn" href="#/compare?a=${c.code}">Compare ${esc(c.name)} with another country</a>
    <a class="btn ghost" href="#/">Back to all countries</a>
  </div>

  <section>
    <h2>Keep exploring</h2>
    <div class="card-grid">
      ${others.map((o) => `
      <a class="country-card" href="${countryLink(o)}">
        <div class="card-top"><span class="code-badge">${o.code}</span><h3>${esc(o.name)}</h3></div>
        <div class="region-tag">${esc(o.region)}</div>
        <div class="card-stats">
          <div class="stat-mini"><div class="label">Population</div><div class="value">${fmtPop(o.pop)}</div></div>
          <div class="stat-mini"><div class="label">GDP</div><div class="value">${fmtMoneyShort(o.gdp)}</div></div>
        </div>
      </a>`).join('')}
    </div>
  </section>`;
}

export function mountCountry(code) {
  const c = byCode[code];
  if (!c) return;
  const pop = document.getElementById('pop-chart');
  if (pop) drawLineChart(pop, c.popTrend, fmtPopShort);
  const growth = document.getElementById('growth-chart');
  if (growth) drawColumnChart(growth, c.gdpGrowthTrend, (v) => fmtSignedRate(v, 1) + '%');
}

// ---------- compare ----------

export function renderCompare(aCode, bCode) {
  const a = byCode[aCode] || byCode.USA;
  const b = byCode[bCode] || byCode.CHN;
  const options = (selected) => COUNTRIES.map((c) => `<option value="${c.code}"${c.code === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('');

  const rows = INDICATORS.map((ind) => {
    const va = a[ind.key];
    const vb = b[ind.key];
    let clsA = '';
    let clsB = '';
    if (ind.higherIsBetter === true) {
      clsA = va > vb ? 'better' : 'worse';
      clsB = vb > va ? 'better' : 'worse';
    } else if (ind.higherIsBetter === false) {
      clsA = va < vb ? 'better' : 'worse';
      clsB = vb < va ? 'better' : 'worse';
    }
    return `<tr><td>${esc(ind.label)}</td><td class="num ${clsA}">${fmtIndicator(ind.key, va)}</td><td class="num ${clsB}">${fmtIndicator(ind.key, vb)}</td><td>${esc(ind.unit)}</td></tr>`;
  }).join('');

  return `
  <section class="hero">
    <h1>Compare two countries</h1>
    <p class="lede">Pick any two of the ${COUNTRIES.length} countries. The better value is highlighted where “better” has a clear meaning — higher GDP per capita, longer life, lower unemployment, lower inflation, faster growth. Population and total GDP have no winner.</p>
  </section>

  <div class="compare-pickers">
    <label>First country
      <select id="cmp-a">${options(a.code)}</select>
    </label>
    <label>Second country
      <select id="cmp-b">${options(b.code)}</select>
    </label>
  </div>

  <table class="compare-table">
    <thead><tr><th>Indicator (${DATA_YEAR})</th><th class="num">${esc(a.name)}</th><th class="num">${esc(b.name)}</th><th>Unit</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="compare-note">Figures: ${esc(SOURCE_NAME)}, ${DATA_YEAR}, checked ${esc(CHECKED_ON)}. Population and total GDP are shown without a winner — bigger is not better.</p>

  <div class="detail-actions">
    <a class="btn ghost" href="#/country/${a.code}">Open ${esc(a.name)}</a>
    <a class="btn ghost" href="#/country/${b.code}">Open ${esc(b.name)}</a>
  </div>`;
}

// ---------- indicators ----------

export function renderIndicators() {
  const cards = INDICATORS.map((ind) => `
    <article class="info-card">
      <h3>${esc(ind.label)}</h3>
      <p class="meta">${esc(ind.unit)} · World Bank code ${ind.code} · ${DATA_YEAR}</p>
      <p>${esc(ind.about)}</p>
    </article>`).join('');
  return `
  <section class="hero">
    <h1>What each indicator means</h1>
    <p class="lede">Eight headline indicators, each with its World Bank definition and code, so you know exactly what a number counts before you quote it.</p>
  </section>
  <div class="info-list">${cards}</div>
  <p class="source-note">Definitions follow the World Bank World Development Indicators metadata. All figures on this site are for ${DATA_YEAR}.</p>`;
}

// ---------- sources ----------

export function renderSources() {
  return `
  <section class="hero">
    <h1>Sources and method</h1>
    <p class="lede">Every figure on StatAtlas comes from one source, quoted with its indicator code and year, so any number can be checked in under a minute.</p>
  </section>

  <div class="source-block">
    <h2>The source</h2>
    <p>All figures are from the <strong>World Bank, World Development Indicators (WDI)</strong>, the World Bank's main collection of development data, fetched from its public API (api.worldbank.org) and checked on <strong>${esc(CHECKED_ON)}</strong>. The reference year is <strong>${DATA_YEAR}</strong> throughout.</p>
    <ul>
      <li>Population, total — SP.POP.TOTL</li>
      <li>GDP (current US$) — NY.GDP.MKTP.CD</li>
      <li>GDP per capita (current US$) — NY.GDP.PCAP.CD</li>
      <li>Life expectancy at birth, total (years) — SP.DYN.LE00.IN</li>
      <li>Unemployment, total (% of total labour force, modelled ILO estimate) — SL.UEM.TOTL.ZS</li>
      <li>Inflation, consumer prices (annual %) — FP.CPI.TOTL.ZG</li>
      <li>GDP growth (annual %) — NY.GDP.MKTP.KD.ZG</li>
      <li>Population growth (annual %) — SP.POP.GROW</li>
    </ul>
    <p>Trends on country pages cover 2019–${DATA_YEAR} from the same indicators.</p>
  </div>

  <div class="source-block">
    <h2>How to read the figures</h2>
    <ul>
      <li><strong>GDP</strong> is at market prices in current US dollars — it moves with exchange rates as well as with real output.</li>
      <li><strong>GDP per capita</strong> divides GDP by mid-year population; it is an average, not a typical income.</li>
      <li><strong>Unemployment</strong> is the ILO modelled estimate: people without work but available for and seeking employment, as a share of the labour force. It is not comparable with every national headline rate, which may use different definitions.</li>
      <li><strong>Inflation</strong> is the annual change in the consumer price index. Türkiye (53.9% in ${DATA_YEAR}) and Egypt (33.9%) are high because their price levels rose fast that year — the figures are correct, not a mistake.</li>
      <li><strong>Life expectancy</strong> is a period measure: what a newborn would live if today's mortality rates stayed the same.</li>
    </ul>
  </div>

  <div class="source-block">
    <h2>What is not here</h2>
    <p>This explorer covers 16 large and varied economies, not every country. Figures are annual and for ${DATA_YEAR}; newer releases may revise them. Nothing on this site is estimated by StatAtlas itself — every number is a published World Bank value, and the indicator code beside each figure is the way to verify it.</p>
  </div>`;
}
