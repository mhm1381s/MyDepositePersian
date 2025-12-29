function Logbook(){
  const initQ = React.useMemo(()=> (Router.parse().params.q || ''), []);
  const [q,setQ]=React.useState(initQ);
  const rows = Store.listOperations().filter(r=> !q || JSON.stringify(r).includes(q));
  const cols=[
    {key:'ts', title:'زمان', dataIndex:'ts', type:'date', render:(v)=> new Date(v).toLocaleString('fa-IR')},
    {key:'type', title:'نوع', dataIndex:'type', type:'string', render:(v)=> Util.tOpType(v)},
    {key:'deposit', title:'سپرده', dataIndex:'depositId', type:'string'},
    {key:'op', title:'شرح', dataIndex:'opType', type:'string', render:(v,row)=> row.voucherId? `سند ${row.voucherId}` : (v? Util.tOpType('DepositOp') + ' ' + (v==='increase'?'افزایش': v==='decrease'?'کاهش':'استرداد') : (row.status? Util.tStatus(row.status): '')) },
    {key:'amt', title:'مبلغ', dataIndex:'amount', type:'number', render:(v)=> v? Util.money(v): ''},
    {key:'_actions', title:'جزئیات', dataIndex:'_', type:'string', render:(_,row)=> React.createElement(DetailsButton_ai,{row, label:'جزئیات'})}
  ];
  function exportExcel(){
    if(!rows.length) { Toast?.info?.('چیزی برای خروجی نیست'); return; }
    const csvData = rows.map(r=> ({
      ts: new Date(r.ts).toISOString(),
      type: r.type,
      depositId: r.depositId || '',
      opType: r.opType || '',
      amount: r.amount || 0,
      voucherId: r.voucherId || ''
    }));
    Export.toCSV('logbook.csv', csvData);
  }
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input className="flex-1" label="جستجو" value={q} onChange={setQ} placeholder="کلمه کلیدی..."/>
        <div className="flex items-end">
           <Button variant="ghost" onClick={exportExcel}>
             <span className="material-symbols-outlined">download</span>
             خروجی اکسل
           </Button>
        </div>
      </div>
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3">
        <Table columns={cols} rows={rows} keyField="ts"/>
      </div>
    </div>
  );
}