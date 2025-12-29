(function(){
  const routes = {};
  function add(path, comp){ routes[path]=comp; }
  function current(){ return location.hash.replace(/^#/, '') || '/'; }
  function go(path){ location.hash = path; }
  function parse(){ const raw=current(); const [path, qs] = raw.split('?'); const params={}; if(qs){ qs.split('&').forEach(p=>{ const [k,v]=p.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v||''); }); } return {path, params}; }
  window.Router = { add, go, parse, current };
  window.addEventListener('hashchange', ()=>{ const ev = new Event('routechange'); window.dispatchEvent(ev); });
})();
