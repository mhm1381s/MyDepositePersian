function VouchersList(){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const [f,setF]=React.useState({ status:'all', depositId:'', from:'', to:'', min:'', max:'' });
  const [openNew,setOpenNew]=React.useState(false);
  const cols=[
    {key:'id', title:'شماره سند', dataIndex:'id', type:'string'},
    {key:'date', title:'تاریخ', dataIndex:'date', type:'date'},
    {key:'deposit', title:'کد سپرده', dataIndex:'depositId', type:'string'},
    {key:'lines', title:'تعداد ردیف', dataIndex:'lines', type:'number', render:(v)=> (v||[]).length },
    {key:'total', title:'جمع مبلغ', dataIndex:'total', type:'number', render:(v)=> Util.money(v)},
    {key:'status', title:'وضعیت', dataIndex:'status', type:'string', render:(v)=> <Tag color={v==='Posted'?'green':'amber'}>{Util.tVoucherStatus(v)}</Tag>}
  ];
  const filterObj = {
    depositId: f.depositId || undefined,
    status: f.status==='all'? undefined : f.status,
    from: f.from || undefined,
    to: f.to || undefined,
    min: f.min || undefined,
    max: f.max || undefined
  };
  const rows = Store.listVouchers(filterObj);
  function exportCSV(){
     Export.toCSV('vouchers.csv', rows.map(v=>({ id:v.id, date:v.date, depositId:v.depositId, total:v.total, status:v.status })));
  }
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="page-title-icon">
            <span className="material-symbols-outlined">receipt_long</span>
          </span>
          <h1 className="text-xl font-bold rtl:text-right">فهرست اسناد حسابداری</h1>
        </div>
        <div className="flex gap-2">
          <Button onClick={()=>setOpenNew(true)}><span className="material-symbols-outlined">post_add</span> سند جدید</Button>
          <Button variant="ghost" onClick={exportCSV}><span className="material-symbols-outlined">download</span> خروجی اکسل</Button>
        </div>
      </div>
      <div className="grid md:grid-cols-6 gap-2">
        <Input label="کد سپرده" value={f.depositId} onChange={v=>setF({...f, depositId:v})}/>
        <label className="flex flex-col gap-1 text-sm"><span>وضعیت</span>
          <select className="rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2 bg-white dark:bg-gray-900" value={f.status} onChange={e=>setF({...f, status:e.target.value})}>
            <option value="all">همه</option>
            <option value="Draft">پیش‌نویس</option>
            <option value="Posted">ثبت قطعی</option>
          </select>
        </label>
        <div className="mt-1">
          <JDatePicker_ai label="از تاریخ" value={f.from} onChange={(iso)=>setF({...f, from: iso})} />
        </div>
        <div className="mt-1">
          <JDatePicker_ai label="تا تاریخ" value={f.to} onChange={(iso)=>setF({...f, to: iso})} />
        </div>
        <Input type="number" label="حداقل مبلغ" value={f.min} onChange={v=>setF({...f, min:v})} />
        <Input type="number" label="حداکثر مبلغ" value={f.max} onChange={v=>setF({...f, max:v})} />
      </div>
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3 bg-white dark:bg-gray-900">
        <Table columns={cols} rows={rows} keyField="id"/>
      </div>
      <VoucherFormModal_ai open={openNew} onClose={()=>setOpenNew(false)} onSaved={()=>{ setOpenNew(false); }}/>
    </section>
  );
}