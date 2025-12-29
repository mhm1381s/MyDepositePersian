function DepositTypeSelect({label='نوع سپرده', value, onChange, required}){
  const opts = [
    {key:'نقدی', label:'نقدی'},
    {key:'بانکی', label:'بانکی'},
    {key:'پیش پرداخت', label:'پیش پرداخت'},
    {key:'تضمینی', label:'تضمینی'}
  ];
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="label">{label}{required && <b className="text-danger"> *</b>}</span>
      <select
        className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2"
        value={value||''}
        onChange={e=>onChange?.(e.target.value)}
      >
        {opts.map(o=> <option key={o.key} value={o.key}>{o.label}</option>)}
      </select>
    </label>
  );
}
