// StatAtlas router and bootstrap. Hash routes, no framework:
//   #/                     home: search, region filter, sort, country cards, GDP chart
//   #/country/<CODE>       country detail: indicators, trends, sourced table
//   #/compare?a=USA&b=CHN  side-by-side comparison
//   #/indicators           what each indicator means
//   #/sources              sources and method
// The home page keeps its search, region and sort in memory while you browse,
// so going back returns to the list as you left it.

import { renderHome, mountHome, renderCountry, mountCountry, renderCompare, renderIndicators, renderSources } from './views.js';

const app = document.getElementById('app');

const homeState = { q: '', region: 'All regions', sort: 'gdp' };

function setActiveNav(name) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === name);
  });
}

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const query = new URLSearchParams(queryPart || '');
  return { parts, query };
}

function render() {
  const { parts, query } = parseHash();
  const [page, arg] = parts;
  window.scrollTo(0, 0);

  if (page === 'country' && arg) {
    setActiveNav('home');
    app.innerHTML = renderCountry(arg.toUpperCase());
    mountCountry(arg.toUpperCase());
    document.title = 'StatAtlas — ' + arg.toUpperCase();
    return;
  }
  if (page === 'compare') {
    setActiveNav('compare');
    const a = (query.get('a') || 'USA').toUpperCase();
    const b = (query.get('b') || 'CHN').toUpperCase();
    app.innerHTML = renderCompare(a, b);
    bindCompare();
    document.title = 'StatAtlas — Compare countries';
    return;
  }
  if (page === 'indicators') {
    setActiveNav('indicators');
    app.innerHTML = renderIndicators();
    document.title = 'StatAtlas — Indicators';
    return;
  }
  if (page === 'sources') {
    setActiveNav('sources');
    app.innerHTML = renderSources();
    document.title = 'StatAtlas — Sources and method';
    return;
  }

  setActiveNav('home');
  app.innerHTML = renderHome(homeState);
  mountHome();
  bindHome();
  document.title = 'StatAtlas — National Statistics Explorer';
}

function bindHome() {
  const search = document.getElementById('search');
  if (search) {
    search.addEventListener('input', () => {
      homeState.q = search.value;
      rerenderHomeList();
    });
  }
  const sort = document.getElementById('sort');
  if (sort) {
    sort.addEventListener('change', () => {
      homeState.sort = sort.value;
      rerenderHomeList();
    });
  }
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      homeState.region = chip.dataset.region;
      document.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === chip));
      rerenderHomeList();
    });
  });
}

// Re-render only the list area (cards + count) so typing in the search box
// never loses focus or the caret.
function rerenderHomeList() {
  const html = renderHome(homeState);
  const next = document.createElement('div');
  next.innerHTML = html;
  const newGrid = next.querySelector('.card-grid') || next.querySelector('.empty-state');
  const oldGrid = app.querySelector('.card-grid') || app.querySelector('.empty-state');
  if (newGrid && oldGrid) oldGrid.replaceWith(newGrid);
  const newCount = next.querySelector('.result-count');
  const oldCount = app.querySelector('.result-count');
  if (newCount && oldCount) oldCount.replaceWith(newCount);
}

function bindCompare() {
  const a = document.getElementById('cmp-a');
  const b = document.getElementById('cmp-b');
  if (!a || !b) return;
  const go = () => {
    location.hash = '#/compare?a=' + a.value + '&b=' + b.value;
  };
  a.addEventListener('change', go);
  b.addEventListener('change', go);
}

window.addEventListener('hashchange', render);
render();
