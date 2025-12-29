function DepositView(){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const {params} = Router.parse();
  const dep = React.useMemo(()=> Store.findDeposit(params.id), [params.id, s.data.deposits]);
  const [opOpen,setOpOpen]=React.useState(false);
  const [opType,setOpType]=React.useState('increase');
  if(!dep){ return <section className="p-4">رکورد یافت نشد</section>; }
  const cols=React.useMemo(()=>[
    {key:'ts', title:'زمان', dataIndex:'ts', type:'date', render:(v)=> new Date(v).toLocaleString('fa-IR')},
    {key:'action', title:'اقدام', dataIndex:'action', type:'string'},
    {key:'status', title:'وضعیت', dataIndex:'status', type:'string', render:(v)=> v? Util.tStatus(v): ''},
    {key:'op', title:'جزئیات', dataIndex:'opType', type:'string', render:(v,row)=> v? `${v} — ${Util.money(row.amount||0)}` : ''}
  ], [dep?.id]);
  const doTransition = React.useCallback((target)=>{
    const t=Store.transitionDeposit(dep.id, target, {from:'DepositView'});
    if(!t.ok){ Toast?.error?.('عدم مجوز/گذار نامعتبر'); return; }
    Toast?.success?.('بروزرسانی وضعیت انجام شد');
  }, [dep?.id]);
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl font-bold rtl:text-right">سپرده {dep.id}</h1>
          <div className="flex gap-2 flex-wrap">
            <Tag color="blue">{dep.orgUnit}</Tag>
            <Tag color="green">{dep.type||'-'}</Tag>
            <Tag color="amber">{dep.category==='capital'?'سرمایه‌ای':'هزینه‌ای'}</Tag>
            <Tag color="gray">وضعیت: {Util.tStatus(dep.status)}</Tag>
            <Tag color="gray">مانده: {Util.money(dep.balance||0)}</Tag>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          <Button variant="ghost" onClick={()=>Export.toCSV(`deposit-${dep.id}-history.csv`, dep.history||[])}><span className="material-symbols-outlined">download</span> خروجی تاریخچه</Button>
          <Button onClick={()=>setOpOpen(true)}><span className="material-symbols-outlined">add</span> عملیات</Button>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Button variant="ghost" onClick={()=>doTransition('Registered')}>ارسال برای بازبینی</Button>
        <Button variant="ghost" onClick={()=>doTransition('Active')}>تایید و فعال‌سازی</Button>
        <a href={`#/refund`}><Button variant="ghost"><span className="material-symbols-outlined">assignment_return</span> درخواست استرداد</Button></a>
        <Button variant="ghost" onClick={()=>doTransition('Closed')}>بستن سپرده</Button>
      </div>
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3">
        <h2 className="font-bold mb-2">تاریخچه</h2>
        <Table columns={cols} rows={React.useMemo(()=> (dep.history||[]).slice().reverse(), [dep.history])} keyField="ts"/>
      </div>
      <Modal open={opOpen} onClose={()=>setOpOpen(false)} title="ثبت عملیات">
        <div className="space-y-3">
          <label className="flex flex-col gap-1 text-sm">
            <span>نوع عملیات</span>
            <select value={opType} onChange={e=>setOpType(e.target.value)} className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2">
              <option value="increase">افزایش</option>
              <option value="decrease">کاهش</option>
              <option value="refund">درخواست استرداد</option>
            </select>
          </label>
          <DepositOperationForm opType={opType} depositId={dep.id} onDone={()=>{ setOpOpen(false); Toast.success('ثبت شد'); }}/>
        </div>
      </Modal>
    </section>
  );
}