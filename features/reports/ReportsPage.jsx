function ReportsPage(){
  const [tab,setTab]=React.useState('overview');
  const items=[
    {key:'overview', label:'نمای کلی'},
    {key:'aging', label:'گزارش سنی'},
    {key:'logbook', label:'دفتر وقایع'},
    {key:'reconcile', label:'آشتی دوره'}
  ];
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="page-title-icon">
          <span className="material-symbols-outlined">pivot_table_chart</span>
        </span>
        <h1 className="text-xl font-bold rtl:text-right">گزارش‌ها</h1>
      </div>
      <div className="flex flex-wrap gap-2 border-b pb-2">
        {items.map(item_ai => (
          <button
            key={item_ai.key}
            className={Util.cls('btn btn-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-soft', tab===item_ai.key && 'active')}
            aria-selected={tab===item_ai.key}
            onClick={()=>setTab(item_ai.key)}
          >{item_ai.label}</button>
        ))}
      </div>
      {tab === 'overview' && <ReportsOverview />}
      {tab === 'aging' && <AgingReport />}
      {tab === 'logbook' && <Logbook />}
      {tab === 'reconcile' && <Reconciliation />}
    </section>
  );
}
function ReportsOverview(){
  const [deposits_ai, setDeposits_ai] = React.useState([]);
  const [ops30_ai, setOps30_ai] = React.useState([]);
  React.useEffect(() => {
    const st = Store.getState();
    setDeposits_ai(st?.data?.deposits || []);
    const now = Date.now();
    const THIRTY = 30*86400000;
    const ops = (Store.listOperations? Store.listOperations(): []).filter(o=>{
      const t = new Date(o.ts).getTime();
      return isFinite(t) && (now - t) <= THIRTY;
    });
    setOps30_ai(ops);
  }, []);
  const totalsByStatus_ai = React.useMemo(() => {
    return (deposits_ai||[]).reduce((m_ai, d_ai) => {
      const status_ai = d_ai.status || 'unknown';
      m_ai[status_ai] = (m_ai[status_ai] || 0) + 1;
      return m_ai;
    }, {});
  }, [deposits_ai]);
  const totalBalance_ai = React.useMemo(()=>
    (deposits_ai||[]).reduce((s,d)=> s + Number(d.balance||0), 0)
  , [deposits_ai]);
  const flow_ai = React.useMemo(()=>{
    const inflow = ops30_ai.filter(o=> o.type==='DepositOp' && o.opType==='increase')
      .reduce((s,o)=> s + Number(o.amount||0), 0);
    const outflow = ops30_ai.filter(o=> o.type==='DepositOp' && (o.opType==='decrease' || o.opType==='refund'))
      .reduce((s,o)=> s + Number(o.amount||0), 0);
    const net = inflow - outflow;
    return {inflow, outflow, net};
  }, [ops30_ai]);
  const activeCount = React.useMemo(()=> (deposits_ai||[]).filter(d=>d.status==='Active').length, [deposits_ai]);
  const depCount = deposits_ai.length || 0;
  const activePct = depCount? Math.round((activeCount/depCount)*100) : 0;
  const handleExcelExport_ai = () => {
    try{
      Excel.exportDepositsCSV({ template:'MinistryEconomy', version:'1.0.0' });
    }catch(err){ console.error(err); Toast?.error?.('خطا در خروجی اکسل'); }
  };
  const cardBase = 'rounded-2xl border border-gray-200 dark:border-gray-800 p-4 bg-white dark:bg-gray-900 shadow-soft transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg focus-within:ring-2 focus-within:ring-blue-300/40';
  return (
    <div className="space-y-4">
      {}
      <div className="grid gap-3 sm:grid-cols-2">
        {}
        <div className={cardBase} role="article" aria-label="موجودی سپرده‌ها">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-gray-500">موجودی سپرده‌ها</div>
          </div>
          <div className="text-3xl font-extrabold select-text">{Util.money(totalBalance_ai)}</div>
          <div className="mt-3 text-xs text-gray-500 rtl:text-right">{`تعداد سپرده‌ فعال: ${activeCount} از ${depCount}`}</div>
          <div className="mt-2 h-2 w-full rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
            <div style={{width: activePct+'%'}} className="h-full bg-blue-500 transition-[width] duration-300"></div>
          </div>
        </div>
        {}
        <div className={cardBase} role="article" aria-label="گردش سپرده‌ها (۳۰ روز اخیر)">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-gray-500">گردش سپرده‌ها (۳۰ روز اخیر)</div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
              <div className="text-xs text-gray-500 mb-1">ورودی</div>
              <div className="font-bold">{Util.money(flow_ai.inflow)}</div>
            </div>
            <div className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
              <div className="text-xs text-gray-500 mb-1">خروجی</div>
              <div className="font-bold">{Util.money(flow_ai.outflow)}</div>
            </div>
            <div className="p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors">
              <div className="text-xs text-gray-500 mb-1">خالص</div>
              <div className={Util.cls('font-bold', flow_ai.net>=0? 'text-green-600':'text-red-600')}>{Util.money(flow_ai.net)}</div>
            </div>
          </div>
          {}
          <div className="mt-3 h-16 w-full flex items-end gap-1">
            {(() => {
              const max = Math.max(flow_ai.inflow, flow_ai.outflow, 1);
              const hIn = Math.round((flow_ai.inflow/max)*60);
              const hOut = Math.round((flow_ai.outflow/max)*60);
              return (
                <>
                  <div title="ورودی" style={{height:hIn+'px'}} className="flex-1 bg-green-500 rounded-t transition-[height] duration-300"></div>
                  <div title="خروجی" style={{height:hOut+'px'}} className="flex-1 bg-red-500 rounded-t transition-[height] duration-300"></div>
                </>
              );
            })()}
          </div>
        </div>
      </div>
      {}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Object.keys(totalsByStatus_ai).map(k_ai => (
          <div
            key={k_ai}
            className={cardBase + ' cursor-default group'}
            role="article"
            aria-label={Util.tStatus(k_ai)}
          >
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500 group-hover:text-gray-600 transition-colors">{Util.tStatus(k_ai)}</div>
              <span className="material-symbols-outlined opacity-70 group-hover:opacity-100 transition-opacity">insights</span>
            </div>
            <div className="mt-2 text-2xl font-bold">{totalsByStatus_ai[k_ai]}</div>
          </div>
        ))}
        {}
        <div className={cardBase} role="region" aria-label="خروجی اکسل">
          <div className="text-sm text-gray-500 mb-2">خروجی اکسل (قالب وزارت اقتصاد)</div>
          <div className="flex gap-2">
            <button className="btn btn-sm btn-ghost transition-all duration-150 hover:-translate-y-0.5 hover:shadow-soft" onClick={handleExcelExport_ai}>
              <span className="material-symbols-outlined">download</span>
              خروجی CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
