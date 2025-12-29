function LoginPage(){
  const roles = [
    {key:'registrar', label:'ثبت‌کننده'},
    {key:'reviewer', label:'بازبین'},
    {key:'approver', label:'تأییدکننده'},
    {key:'treasury', label:'رابط خزانه'},
    {key:'auditor', label:'ممیز'},
    {key:'admin', label:'مدیر سیستم'}
  ];
  const [name, setName] = React.useState('');
  const [role, setRole] = React.useState('registrar');
  function submit(e){ e?.preventDefault?.(); if(!role) return; Store.loginAs(role); if(name.trim()) Store.set({ auth:{ user:{...Store.getState().auth.user, name: Util.sanitize(name)} } }); Router.go('/'); }
  return (
    <main className="min-h-[calc(100vh-56px)] grid place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-soft">
        <h1 className="text-xl font-bold mb-4 text-right">ورود سریع نقش‌محور</h1>
        <div className="space-y-4">
          <Input label="نام کاربر (اختیاری)" value={name} onChange={setName} placeholder="مثلاً کارشناس مالی" />
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-gray-700 dark:text-gray-200">نقش</span>
            <select value={role} onChange={e=>setRole(e.target.value)} className="rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2">
              {roles.map(r=>(<option key={r.key} value={r.key}>{r.label}</option>))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {roles.map(r=> (
              <Button key={r.key} variant={r.key===role?'primary':'ghost'} onClick={()=>{ setRole(r.key); }}>
                <span className="material-symbols-outlined">person</span>
                {r.label}
              </Button>
            ))}
          </div>
          <Button as="button" type="submit" className="w-full">
            <span className="material-symbols-outlined">login</span>
            ورود
          </Button>
        </div>
      </form>
    </main>
  );
}
