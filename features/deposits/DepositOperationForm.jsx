function DepositOperationForm({depositId, opType='increase', onDone}){
  const [amount,setAmount]=React.useState('');
  const [note,setNote]=React.useState('');
  const submit = React.useCallback((e)=>{ e?.preventDefault?.();
    const a = Number(amount||0);
    if(!(a>0)){ Toast?.error?.('مبلغ نامعتبر'); return; }
    Store.addOperation(depositId, { opType, amount:a, note });
    if(opType==='refund'){ Toast?.info?.('سپرده به حالت Pending-Refund رفت'); }
    onDone?.();
  }, [amount, note, opType, depositId, onDone]);
  return (
    <form onSubmit={submit} className="space-y-3">
      <Input type="number" label="مبلغ" value={amount} onChange={setAmount} placeholder="مثلاً 50000000" required/>
      <Input type="text" label="توضیحات" value={note} onChange={setNote} placeholder="اختیاری"/>
      <div className="flex justify-end gap-2">
        <Button type="submit" variant="primary"><span className="material-symbols-outlined">check</span> ثبت</Button>
      </div>
    </form>
  );
}