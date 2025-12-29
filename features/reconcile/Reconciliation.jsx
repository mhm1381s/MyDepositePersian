function Reconciliation(){
  const [period,setPeriod]=React.useState({from:'', to:''});
  const deps = Store.listDeposits({});
  function calc(){
    const from = period.from? new Date(period.from).getTime() : 0;
    const to = period.to? new Date(period.to).getTime() : Date.now();
    const ops = Store.listOperations().filter(o=>{ const t=new Date(o.ts).getTime(); return t>=from && t<=to; });
    const byDep = {};
    deps.forEach(d=>{ byDep[d.id]={ depositId:d.id, orgUnit:d.orgUnit, adds:0, subs:0, vouchers:0, diff:0 }; });
    ops.forEach(o=>{
      const row = byDep[o.depositId] || (byDep[o.depositId]={ depositId:o.depositId, orgUnit:'-', adds:0, subs:0, vouchers:0, diff:0 });
      if(o.type==='DepositOp'){ if(o.opType==='increase') row.adds+=Number(o.amount||0); if(o.opType==='decrease') row.subs+=Number(o.amount||0); }
      if(o.type==='Voucher' && o.status==='Posted') row.vouchers+=Number(o.amount||0);
    });
    Object.values(byDep).forEach(r=>{ r.diff = (r.adds - r.subs) - r.vouchers; });
    return Object.values(byDep);
  }
  const rows = calc();
  const cols=[
    {key:'dep', title:'سپرده', dataIndex:'depositId', type:'string'},
    {key:'org', title:'واحد', dataIndex:'orgUnit', type:'string'},
    {key:'adds', title:'افزایش‌ها', dataIndex:'adds', type:'number', render:(v)=>Util.money(v)},
    {key:'subs', title:'کاهش‌ها', dataIndex:'subs', type:'number', render:(v)=>Util.money(v)},
    {key:'vch', title:'اسناد قطعی', dataIndex:'vouchers', type:'number', render:(v)=>Util.money(v)},
    {key:'diff', title:'مغایرت', dataIndex:'diff', type:'number', render:(v)=> <span className={v===0? 'text-green-600':'text-red-600'}>{Util.money(v)}</span>}
  ];
  return (
    <div className="space-y-3">
      <div className="grid md:grid-cols-3 gap-2">
        <JDatePicker_ai label="از تاریخ" value={period.from} onChange={(iso)=>setPeriod({...period, from: iso})} />
        <JDatePicker_ai label="تا تاریخ" value={period.to} onChange={(iso)=>setPeriod({...period, to: iso})} />
        <div className="flex items-end"><Button variant="ghost" onClick={()=>Export.toCSV('reconciliation.csv', rows)}><span className="material-symbols-outlined">download</span> خروجی اکسل</Button></div>
      </div>
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3">
        <Table columns={cols} rows={rows} keyField="depositId"/>
      </div>
    </div>
  );
}