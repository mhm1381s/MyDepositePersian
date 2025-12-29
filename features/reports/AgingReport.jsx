function AgingReport(){
  const [bucket,setBucket]=React.useState('all');
  const rows = Store.getState().data.deposits.map(d=>{
    const last = (d.history||[]).slice(-1)[0];
    const lastTs = last?.ts ? new Date(last.ts) : new Date();
    const days = Math.floor((Date.now()-lastTs.getTime())/86400000);
    let band = days<=30? '0-30' : days<=60? '31-60' : days<=90? '61-90' : '90+';
    return { id:d.id, orgUnit:d.orgUnit, status:d.status, days, band, balance:d.balance };
  }).filter(r=> bucket==='all' ? true : r.band===bucket);
  const cols=[
    {key:'id', title:'سپرده', dataIndex:'id', type:'string'},
    {key:'org', title:'واحد', dataIndex:'orgUnit', type:'string'},
    {key:'status', title:'وضعیت', dataIndex:'status', type:'string'},
    {key:'days', title:'روز از آخرین تغییر', dataIndex:'days', type:'number'},
    {key:'band', title:'گروه سنی', dataIndex:'band', type:'string'},
    {key:'bal', title:'مانده', dataIndex:'balance', type:'number', render:(v)=>Util.money(v)},
    {key:'_actions', title:'جزئیات', dataIndex:'_', type:'string', render:(_,row)=> React.createElement(DetailsButton_ai,{row, label:'جزئیات'})}
  ];
  const total = rows.reduce((s,r)=> s+Number(r.balance||0), 0);
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {['all','0-30','31-60','61-90','90+'].map(k=> (
          <Button key={k} variant={bucket===k?'primary':'ghost'} onClick={()=>setBucket(k)}>{Util.tBandLabel(k)}</Button>
        ))}
        <Button variant="ghost" onClick={()=>Export.toCSV('aging.csv', rows)}><span className="material-symbols-outlined">download</span> خروجی اکسل</Button>
      </div>
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3">
        <Table columns={cols} rows={rows.map(r=>({...r, band: Util.tBandLabel(r.band)}))} keyField="id"/>
        <p className="text-sm mt-2">جمع مانده: <b>{Util.money(total)}</b></p>
      </div>
    </div>
  );
}