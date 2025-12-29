(function(){
  if (window.__THEME_TOKENS_INJECTED__) return;
  window.__THEME_TOKENS_INJECTED__ = true;
  const css = `
.icon-glass{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:2.25rem;
  height:2.25rem;
  border-radius:0.9rem;
  background:rgba(59,130,246,0.06);
  border:1px solid rgba(148,163,184,0.6);
  color:#2563eb;
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
  box-shadow:0 4px 10px rgba(15,23,42,0.15);
  transition: all 0.15s ease;
}
.sidebar-header-icon .icon-glass {
  background: transparent;
  border-color: rgba(148,163,184,0.5);
  color: #2563eb;
  box-shadow: none;
}
.glass-panel{
  background:var(--card);
  border-radius:1rem;
  border:1px solid var(--border);
  box-shadow:var(--shadow-soft);
}
html.theme-dark .glass-panel{
  background:var(--card);
  border-color:var(--border);
}
.app-sidebar{
  background:var(--surface);
  border-right:1px solid var(--border);
}
html.theme-dark .app-sidebar{
  background:var(--surface);
  border-color:var(--border);
}
header.sticky{
  background: var(--surface);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border-bottom: 1px solid var(--border);
  color: var(--text);
  box-shadow: var(--shadow-soft);
}
html.theme-dark header.sticky{
  background: var(--surface);
  border-color: var(--border);
  color: var(--text);
}
header.sticky button {
  color: var(--muted);
}
html.theme-dark header.sticky button {
  color: var(--muted);
}
header.sticky button:hover {
  background-color: rgba(148,163,184,0.12);
  color: var(--text);
}
.card-header-blue {
  background: var(--surface);
  color: var(--text);
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
html.theme-dark .card-header-blue {
  background: var(--surface);
}
.card-header-blue .text-muted,
.card-header-blue .text-gray-500,
.card-header-blue .text-sm {
  color: var(--muted) !important;
}
.card-header-blue b {
  color: var(--text) !important;
}
.table-wrapper {
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  overflow: hidden;
  box-shadow: var(--shadow-soft);
}
html.theme-dark .table-wrapper {
  border-color: var(--border);
}
.table-modern {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}
.table-modern thead th {
  background: rgba(148,163,184,0.12);
  color: var(--muted);
  font-weight: 600;
  text-align: right;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
  letter-spacing: .02em;
}
html.theme-dark .table-modern thead th {
  background: rgba(15,23,42,0.85);
  color: #ffffff;
}
.table-modern tbody tr {
  background-color: var(--card);
  transition: background-color 0.15s;
}
.table-modern tbody tr:nth-child(even) {
  background-color: rgba(148,163,184,0.04);
}
.table-modern tbody tr:hover {
  background-color: rgba(148,163,184,0.10);
}
.table-modern tbody td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
  color: var(--text);
  vertical-align: middle;
}
  button:focus-visible,
  a:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible{
    outline: 2px solid #3b82f6;
    outline-offset: 1px;
    border-radius: 0.25rem;
  }
  .page-title-icon{
    display:inline-flex;
    align-items:center;
    justify-content:center;
    width:2.25rem;
    height:2.25rem;
    border-radius:0.9rem;
    background:rgba(59,130,246,0.08);
    border:1px solid rgba(59,130,246,0.35);
    color:#1d4ed8;
    box-shadow:0 6px 14px rgba(37,99,235,0.25);
  }
  html.theme-dark .page-title-icon{
    background:rgba(15,23,42,0.9);
    border-color:rgba(59,130,246,0.5);
    color:#60a5fa;
    box-shadow:0 8px 18px rgba(15,23,42,0.7);
  }
.value-strong {
  font-family: "Vazirmatn", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  letter-spacing: 0.01em;
  font-weight: 700;
}
`;
  const style = document.createElement('style');
  style.id = 'cde-theme-tokens';
  style.textContent = css;
  document.head.appendChild(style);
})();
