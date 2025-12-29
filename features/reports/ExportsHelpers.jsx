function ReportsToolbar(){
  const [s, setS] = React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);

  function exportAll(){
    const rows = (s?.data?.deposits||[]).map(d=>({ id:d.id, orgUnit:d.orgUnit, type:d.type, status:d.status, balance:d.balance }));
    if(!rows.length){ Toast?.info?.('چیزی برای خروجی نیست'); return; }
    try{ Export.toCSV('deposits.csv', rows); Toast?.success?.('خروجی CSV آماده شد'); }
    catch{ Toast?.error?.('خطا در خروجی CSV'); }
  }

  return (
    <div className="flex gap-2">
      <button className="btn btn-ghost btn-sm" onClick={exportAll}>
        <span className="material-symbols-outlined">download</span>
        خروجی CSV
      </button>
      <a href="#/worklist" className="btn btn-ghost btn-sm">
        <span className="material-symbols-outlined">assignment</span>
        میزکار
      </a>
    </div>
  );
}
