function VoucherFormModal_ai(props){
  const { open, onClose, onSaved } = props||{};
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const deposits = s.data.deposits||[];

  // keep current fields + PRD-aligned defaults
  const [depositId,setDepositId]=React.useState(deposits[0]?.id||"");
  const [date,setDate]=React.useState(new Date().toISOString().slice(0,10));
  const [desc,setDesc]=React.useState("");

  // one-row minimal voucher per current flow (can extend to multi-line later)
  const [debit,setDebit]=React.useState("سپرده نزد...");
  const [credit,setCredit]=React.useState("منبع وجه");
  const [amount,setAmount]=React.useState("");

  function validate(){
    if(!depositId){ Toast?.error?.("سپرده را انتخاب کنید"); return false; }
    const a = Number(amount||0); if(!(a>0)){ Toast?.error?.("مبلغ نامعتبر"); return false; }
    return true;
  }
  function doSaveDraft(){ if(!validate()) return; const v = Store.createVoucher({ depositId, date, desc, status:'Draft', lines:[{debit,credit,amount:Number(amount||0)}]}); if(v){ Toast?.success?.('پیش‌نویس ذخیره شد'); onSaved?.(v); onClose?.(); } }
  function doPost(){ if(!validate()) return; const v = Store.createVoucher({ depositId, date, desc, status:'Draft', lines:[{debit,credit,amount:Number(amount||0)}]}); if(v){ const ok = Store.postVoucher(v.id); if(ok){ Toast?.success?.('سند ثبت قطعی شد'); onSaved?.(v); onClose?.(); } } }

  return (
    <Modal open={!!open} onClose={onClose} title="ثبت سند جدید">
      <div className="space-y-4">
        <div className="grid md:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm"><span>سپرده</span>
            <select className="rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2" value={depositId} onChange={e=>setDepositId(e.target.value)}>
              {deposits.map(d=> (<option key={d.id} value={d.id}>{d.id} — {d.orgUnit}</option>))}
            </select>
          </label>
          <div className="mt-1">
            <JDatePicker_ai label="تاریخ" value={date} onChange={setDate} />
          </div>
        </div>
        <Input label="شرح" value={desc} onChange={setDesc} placeholder="شرح سند" />
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-3 space-y-3">
          <h2 className="font-bold text-sm">ردیف‌ها</h2>
          <div className="grid md:grid-cols-3 gap-2">
            <Input label="بدهکار" value={debit} onChange={setDebit} />
            <Input label="بستانکار" value={credit} onChange={setCredit} />
            <Input label="مبلغ" type="number" value={amount} onChange={setAmount} />
          </div>
          <p className="text-sm text-gray-600">جمع: <b>{Util.money(amount||0)}</b></p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>انصراف</Button>
          <Button onClick={doSaveDraft}><span className="material-symbols-outlined">save</span> ذخیره پیش‌نویس</Button>
          <Button onClick={doPost}><span className="material-symbols-outlined">how_to_reg</span> ثبت قطعی</Button>
        </div>
      </div>
    </Modal>
  );
}
