function OrgLevelSelect({label='سطح سازمانی', value, onChange, required}){
  const opts = [
    {key:'ستاد', label:'ستاد'},
    {key:'استان', label:'استان'},
    {key:'منطقه', label:'منطقه'},
    {key:'مدرسه', label:'مدرسه'}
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
