// Number formatting for StatAtlas. All values are shown the way a statistics
// reader expects them: full numbers with thousands separators, large money
// in billions or trillions, rates to one decimal place.

export function fmtInt(n) {
  if (n === null || n === undefined) return '—';
  return Math.round(n).toLocaleString('en-US');
}

export function fmtMoney(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1e12) return '$' + (n / 1e12).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' trillion';
  if (n >= 1e9) return '$' + (n / 1e9).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' billion';
  if (n >= 1e6) return '$' + (n / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' million';
  return '$' + fmtInt(n);
}

export function fmtMoneyShort(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1e12) return '$' + (n / 1e12).toLocaleString('en-US', { maximumFractionDigits: 2 }) + 'T';
  if (n >= 1e9) return '$' + (n / 1e9).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'B';
  return '$' + fmtInt(n);
}

export function fmtPop(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1e9) return (n / 1e9).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' billion';
  if (n >= 1e6) return (n / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' million';
  return fmtInt(n);
}

// Compact population for chart axes and point labels: "337M", "1.44B".
export function fmtPopShort(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1e9) return (n / 1e9).toLocaleString('en-US', { maximumFractionDigits: 2 }) + 'B';
  if (n >= 1e6) return Math.round(n / 1e6) + 'M';
  return fmtInt(n);
}

export function fmtRate(n, decimals = 1) {
  if (n === null || n === undefined) return '—';
  return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function fmtSignedRate(n, decimals = 1) {
  if (n === null || n === undefined) return '—';
  const sign = n > 0 ? '+' : '';
  return sign + fmtRate(n, decimals);
}

// One-line formatted value for an indicator key, used by cards and tables.
export function fmtIndicator(key, value) {
  switch (key) {
    case 'pop': return fmtPop(value);
    case 'gdp': return fmtMoney(value);
    case 'gdppc': return '$' + fmtInt(value);
    case 'life': return fmtRate(value, 1) + ' years';
    case 'unemp': return fmtRate(value, 1) + '%';
    case 'infl': return fmtRate(value, 1) + '%';
    case 'gdpgrowth': return fmtSignedRate(value, 1) + '%';
    case 'popgrowth': return fmtSignedRate(value, 1) + '%';
    default: return String(value);
  }
}

// Short value for chart axis labels.
export function fmtAxisMoney(n) {
  if (n >= 1e12) return '$' + (n / 1e12).toFixed(1) + 'T';
  if (n >= 1e9) return '$' + Math.round(n / 1e9) + 'B';
  return '$' + Math.round(n / 1e6) + 'M';
}
