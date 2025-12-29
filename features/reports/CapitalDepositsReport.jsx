function isCapitalDeposit_ai(d){
  if(!d) return false;
  const type = (d.type || '').toString().toLowerCase();
  const kind = (d.kind || '').toString().toLowerCase();
  const depType = (d.depType || '').toString().toLowerCase();
  const category = (d.category || '').toString().toLowerCase();
  const classification = (d.classification || '').toString().toLowerCase();
  return (
    category === 'capital' ||
    classification === 'capital' ||
    type === 'capital' ||
    kind === 'capital' ||
    depType === 'capital' ||
    type === 'سرمایه‌ای' ||
    category === 'سرمایه‌ای'
  );
}
function CapitalDepositsReport(){
  const [s,setS] = React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const rows = React.useMemo(()=>{
    const arr = (s.data && Array.isArray(s.data.deposits)) ? s.data.deposits : [];
    return arr.filter(isCapitalDeposit_ai).map(d=>({
      id: d.id,
      orgUnit: d.orgUnit,
      type: d.type,
      classification: d.classification,
      status: d.status,
      balance: Number(d.balance || 0)
    }));
  }, [s]);
  const total = React.useMemo(
    ()=> rows.reduce((sum,r)=>sum + Number(r.balance || 0), 0),
    [rows]
  );
  const cols = [
    { key:'id', title:'کد سپرده', dataIndex:'id', type:'string' },
    { key:'orgUnit', title:'واحد سازمانی', dataIndex:'orgUnit', type:'string' },
    { key:'type', title:'نوع سپرده', dataIndex:'type', type:'string' },
    { key:'classification', title:'طبقه‌بندی', dataIndex:'classification', type:'string' },
    { key:'status', title:'وضعیت', dataIndex:'status', type:'string', render:(v)=>Util.tStatus(v) },
    { key:'balance', title:'مانده', dataIndex:'balance', type:'number', render:(v)=>Util.money(v) }
  ];
  function exportCsv(){
    if(!(rows && rows.length)){
      Toast?.info?.('سپرده‌ای برای خروجی وجود ندارد');
      return;
    }
    try{
      const plainRows = rows.map(r=>({
        id: r.id,
        orgUnit: r.orgUnit,
        type: r.type,
        classification: r.classification,
        status: r.status,
        balance: r.balance
      }));
      Export.toCSV?.('deposits-capital.csv', plainRows);
      Toast?.success?.('خروجی CSV آماده شد');
    }catch(e){
      console.error(e);
      Toast?.error?.('خطا در تهیه خروجی');
    }
  }
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="page-title-icon">
          <span className="material-symbols-outlined">savings</span>
        </span>
        <h1 className="text-xl font-bold rtl:text-right">گزارش سپرده‌های سرمایه‌ای</h1>
      </div>
      <p className="text-sm text-gray-600">نمایش سپرده‌هایی که در طبقه‌بندی حساب به‌صورت سرمایه‌ای ثبت شده‌اند.</p>
      <div className="flex justify-between items-center gap-2">
        <div className="text-sm text-gray-600">
          تعداد سپرده‌ها: <b>{rows.length}</b> – جمع مانده: <b>{Util.money(total)}</b>
        </div>
        <Button variant="ghost" onClick={exportCsv}>
          <span className="material-symbols-outlined">download</span>
          خروجی اکسل
        </Button>
      </div>
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3 bg-white dark:bg-gray-900">
        <Table columns={cols} rows={rows} keyField="id" />
      </div>
    </section>
  );
}