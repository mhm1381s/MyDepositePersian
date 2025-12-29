function DepositsList(){
  const [s,setS]=React.useState(Store.getState());
  const [q,setQ]=React.useState('');
  const [detailsOpen,setDetailsOpen]=React.useState(false);
  const [selectedDeposit,setSelectedDeposit]=React.useState(null);
  React.useEffect(()=>Store.subscribe(setS),[]);
  const qLower = React.useMemo(()=> (q||'').toString().trim().toLowerCase(), [q]);
  const rows = React.useMemo(()=>{
    if(!qLower) return s.data.deposits;
    const res = [];
    for(let i=0;i<s.data.deposits.length;i++){
      const d = s.data.deposits[i];
      const hay = `${d.id||''}|${d.orgUnit||''}|${d.type||''}|${d.status||''}`.toLowerCase();
      if(hay.indexOf(qLower)!==-1) res.push(d);
    }
    return res;
  }, [s.data.deposits, qLower]);
  const isAdmin = React.useMemo(()=> s.auth.user?.role==='admin', [s.auth.user]);
  const openDetails = React.useCallback((deposit)=>{ setSelectedDeposit(deposit); setDetailsOpen(true); },[]);
  
  const exportExcel = React.useCallback(()=>{
    const mapped = rows.map(r=>({
      id:r.id,
      orgUnit:r.orgUnit,
      type:r.type,
      category: r.category,
      status:Util.tStatus(r.status),
      balance: r.balance
    }));
    Export.toCSV('deposits.csv', mapped);
  }, [rows]);

  const cols = [
    { key:'id',       title:'کد',      dataIndex:'id',       type:'string' },
    { key:'orgUnit',  title:'واحد',    dataIndex:'orgUnit',  type:'string' },
    { key:'type',     title:'نوع',     dataIndex:'type',     type:'string' },
    { key:'status',   title:'وضعیت',   dataIndex:'status',   type:'string', render:(v)=>Util.tStatus(v) },
    { key:'balance',  title:'مانده',   dataIndex:'balance',  type:'number', render:(v)=>Util.money(v) },
    {
      key:'details', title:'', dataIndex:'id', type:'string',
      render:(v,row)=>(
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={()=>openDetails(row)} title="مشاهده جزئیات">
            <span className="material-symbols-outlined">info</span>
          </Button>
          {isAdmin && (
            <Button variant="ghost" size="sm" onClick={()=>{
              if(confirm('حذف این سپرده قطعی است. ادامه می‌دهید؟')){
                const ok = Store.deleteDeposit(row.id);
                if(ok){ Toast?.success?.('سپرده حذف شد'); }
              }
            }} title="حذف سپرده">
              <span className="material-symbols-outlined">delete</span>
            </Button>
          )}
        </div>
      )
    }
  ];
  return (
    <section className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="page-title-icon">
            <span className="material-symbols-outlined">table_chart</span>
          </span>
          <h1 className="text-xl font-bold rtl:text-right">فهرست سپرده‌ها</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={exportExcel} title="دریافت فایل اکسل">
            <span className="material-symbols-outlined">download</span>
            خروجی اکسل
          </Button>
          {Store.can('create') && (
            <a href="#/deposits/new"><Button icon={<span className="material-symbols-outlined">add</span>}>ثبت سپرده</Button></a>
          )}
        </div>
      </div>
      
      <div className="mb-3"><Input label="جستجو" value={q} onChange={setQ} placeholder="عبارت جستجو..."/></div>
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3 bg-white dark:bg-gray-900">
        <Table columns={cols} rows={rows} keyField="id"/>
      </div>
      <Modal open={detailsOpen} onClose={()=>setDetailsOpen(false)} title="جزئیات سپرده">
        {selectedDeposit && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="soft-card p-3">
                <div className="text-sm text-muted mb-1">کد سپرده</div>
                <div className="font-bold">{selectedDeposit.id}</div>
              </div>
              <div className="soft-card p-3">
                <div className="text-sm text-muted mb-1">وضعیت</div>
                <div className="font-bold">{Util.tStatus(selectedDeposit.status)}</div>
              </div>
              <div className="soft-card p-3">
                <div className="text-sm text-muted mb-1">واحد سازمانی</div>
                <div className="font-bold">{selectedDeposit.orgUnit}</div>
              </div>
              <div className="soft-card p-3">
                <div className="text-sm text-muted mb-1">نوع سپرده</div>
                <div className="font-bold">{selectedDeposit.type}</div>
              </div>
              <div className="soft-card p-3">
                <div className="text-sm text-muted mb-1">طبقه‌بندی</div>
                <div className="font-bold">
                  {selectedDeposit.category==='capital'?'سرمایه‌ای':
                   selectedDeposit.category==='cost'?'هزینه‌ای':
                   selectedDeposit.category==='insurance'?'بیمه‌ای':
                   selectedDeposit.category==='blocked'?'مسدود':'سایر'}
                </div>
              </div>
              <div className="soft-card p-3">
                <div className="text-sm text-muted mb-1">مانده</div>
                <div className="font-bold text-lg value-strong">{Util.money(selectedDeposit.balance||0)}</div>
              </div>
            </div>
            {selectedDeposit.history && selectedDeposit.history.length > 0 && (
              <div className="soft-card p-3">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <span className="icon-glass"><span className="material-symbols-outlined">history</span></span>
                  تاریخچه عملیات
                </h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {selectedDeposit.history.slice().reverse().map((h,i)=>(
                    <div key={i} className="border border-base rounded-xl p-2 text-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary-600" style={{fontSize:'18px'}}>
                            {h.action==='status'?'change_circle':h.action==='op'?'account_balance_wallet':'info'}
                          </span>
                          <span className="font-medium">{h.action==='status'?'تغییر وضعیت':h.action==='op'?'عملیات مالی':'سایر'}</span>
                        </div>
                        <span className="text-xs text-muted">{new Date(h.ts).toLocaleString('fa-IR')}</span>
                      </div>
                      {h.status && <div className="mt-1 mr-6 text-muted">وضعیت: {Util.tStatus(h.status)}</div>}
                      {h.opType && <div className="mt-1 mr-6 text-muted">نوع: {h.opType} - مبلغ: {Util.money(h.amount||0)}</div>}
                      {h.by && <div className="mt-1 mr-6 text-xs text-muted">توسط: {h.by}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2 border-t border-base">
              <a href={`#/deposits/view?id=${selectedDeposit.id}`}>
                <Button variant="primary">
                  <span className="material-symbols-outlined">open_in_new</span>
                  مشاهده کامل
                </Button>
              </a>
              <Button variant="ghost" onClick={()=>setDetailsOpen(false)}>بستن</Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}