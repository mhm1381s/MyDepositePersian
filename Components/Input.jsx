function Input({label, value, onChange, type='text', placeholder='', required, dir='rtl', name, labelClass='', inputClass=''}){
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      {label && <span className={`label font-medium text-gray-700 dark:text-gray-300 ${labelClass}`}>{label}{required && <b className="text-red-500"> *</b>}</span>}
      <input
        dir={dir}
        name={name}
        value={value}
        onChange={e=>onChange?.(e.target.value)}
        type={type}
        placeholder={placeholder}
        className={`input h-10 px-3 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all placeholder:text-gray-400 ${inputClass}`}
      />
    </label>
  );
}
