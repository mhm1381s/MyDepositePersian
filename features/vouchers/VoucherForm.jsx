function VoucherForm(){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const deposits = s.data.deposits;
  const [depositId,setDepositId]=React.useState(deposits[0]?.id||'');
  const [date,setDate]=React.useState(new Date().toISOString().slice(0,10));
  const [manualNo,setManualNo]=React.useState('');
  const [desc,setDesc]=React.useState('');
  const [debit,setDebit]=React.useState('سپرده نزد...');
  const [credit,setCredit]=React.useState('منبع وجه');
  const [amount,setAmount]=React.useState('');
  
  function saveDraft(){
    if(!depositId){ Toast?.error?.('سپرده را انتخاب کنید'); return; }
    const a=Number(amount||0);
    if(!(a>0)){ Toast?.error?.('مبلغ نامعتبر'); return; }
    const v = Store.createVoucher({ depositId, date, manualNo: manualNo? Number(manualNo): null, desc, status:'Draft', lines:[{debit, credit, amount:a}] });
    if(v){ Toast?.success?.('پیش‌نویس ذخیره شد'); Router.go('/vouchers'); }
  }
  function post(){
    if(!depositId){ Toast?.error?.('سپرده را انتخاب کنید'); return; }
    const a=Number(amount||0); if(!(a>0)){ Toast?.error?.('مبلغ نامعتبر'); return; }
    const v = Store.createVoucher({ depositId, date, manualNo: manualNo? Number(manualNo): null, desc, status:'Draft', lines:[{debit, credit, amount:a}] });
    if(v){ const ok=Store.postVoucher(v.id); if(ok){ Toast?.success?.('سند ثبت قطعی شد'); Router.go('/vouchers'); } }
  }
  const total = Number(amount||0);
  
  return (
    <section className="p-4 space-y-4 h-[calc(100vh-56px)] flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="page-title-icon">
            <span className="material-symbols-outlined">post_add</span>
          </span>
          <h1 className="text-2xl font-extrabold rtl:text-right text-gray-800 dark:text-white">ثبت سند جدید</h1>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <a href="#/vouchers"><Button variant="ghost"><span className="material-symbols-outlined">arrow_back</span> بازگشت</Button></a>
        </div>
      </div>
      
      {/* Main Form Content - Scrollable */}
      <div className="grid lg:grid-cols-12 gap-4 flex-1 overflow-hidden min-h-0">
        <div className="lg:col-span-9 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm h-full overflow-auto">
          <div className="p-6 space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">سپرده</span>
                <select 
                  className="h-10 rounded-lg border border-gray-300 dark:border-gray-700 px-3 bg-white dark:bg-gray-950 focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  value={depositId} 
                  onChange={e=>setDepositId(e.target.value)}
                >
                  {deposits.map(d=> (<option key={d.id} value={d.id}>{d.id} — {d.orgUnit}</option>))}
                </select>
              </label>
              <div className="mt-1">
                <JDatePicker_ai label="تاریخ" value={date} onChange={setDate} />
              </div>
              <Input type="number" label="شماره سند" value={manualNo} onChange={setManualNo} placeholder="مثلاً 12345" />
            </div>
            <Input label="شرح سند" value={desc} onChange={setDesc} placeholder="بابت..." />
            
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-4 space-y-4 bg-gray-50 dark:bg-gray-900/50">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-gray-700 dark:text-gray-300">اقلام سند</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-3">
                <Input label="بدهکار" value={debit} onChange={setDebit} />
                <Input label="بستانکار" value={credit} onChange={setCredit} />
                <Input label="مبلغ (ریال)" type="number" value={amount} onChange={setAmount} />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 text-left pt-2 border-t border-gray-200 dark:border-gray-700">
                جمع کل: <b className="value-strong text-lg text-gray-900 dark:text-white">{Util.money(total||0)}</b> ریال
              </p>
            </div>
          </div>
        </div>
        
        {/* Sidebar Summary */}
        <aside className="lg:col-span-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm h-full overflow-auto p-4 space-y-3">
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-gray-500">سپرده انتخابی</div>
              <span className="material-symbols-outlined text-gray-400 text-lg">account_balance</span>
            </div>
            <div className="text-sm font-medium">{depositId || '-'}</div>
            <div className="text-xs text-gray-500 mt-1 truncate">{deposits.find(d=>d.id===depositId)?.orgUnit || '-'}</div>
          </div>
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
             <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-gray-500">تاریخ سند</div>
              <span className="material-symbols-outlined text-gray-400 text-lg">event</span>
            </div>
            <div className="text-sm font-medium">{date}</div>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800">
             <div className="flex items-center justify-between mb-2">
              <div className="text-xs text-blue-600 dark:text-blue-400">جمع نهایی</div>
              <span className="material-symbols-outlined text-blue-500 text-lg">summarize</span>
            </div>
            <div className="text-xl font-bold value-strong text-blue-700 dark:text-blue-300">{Util.money(total||0)}</div>
          </div>
        </aside>
      </div>
      
      {/* Sticky Action Bar (Improved Contrast & UX) */}
      <div className="sticky bottom-0 z-10 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 p-4 -mx-4 -mb-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] flex items-center justify-end gap-3">
        <Button variant="ghost" onClick={()=>Router.go('/vouchers')}>انصراف</Button>
        <Button onClick={saveDraft} className="bg-gray-600 hover:bg-gray-700 text-white shadow-sm"><span className="material-symbols-outlined">save</span> ذخیره پیش‌نویس</Button>
        <Button onClick={post} className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg"><span className="material-symbols-outlined">how_to_reg</span> ثبت قطعی</Button>
      </div>
    </section>
  );
}