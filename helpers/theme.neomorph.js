(function(){
  // Legacy neo theme disabled to avoid heavy double-shadows and overrides.
  // We keep the guard so it won't be re-initialized elsewhere.
  if (window.__NEO_LOADED__) return;
  window.__NEO_LOADED__ = true;
  // Intentionally no CSS injection here.
})();
