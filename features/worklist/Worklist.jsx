function Worklist(){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const user = s.auth.user;
  const my = s.data.deposits.filter(d=> d.status==='Draft');
  const forReview = s.data.deposits.filter(d=> d.status==='Registered');
  const forApprove = s.data.deposits.filter(d=> d.status==='Active' && (d.history||[]).some(h=>h.action==='op'));
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="page-title-icon">
          <span className="material-symbols-outlined">assignment</span>
        </span>
        <h1 className="text-xl font-bold rtl:text-right">میزکار</h1>
      </div>
      <p className="text-sm text-gray-600">کاربر: {user?.name||'-'} ({user? Util.tRole(user.role): '-'})</p>
      <div className="grid md:grid-cols-3 gap-3">
        <WLCol title="کارهای من (پیش‌نویس)" rows={my}/>
        <WLCol title="برای بازبینی" rows={forReview}/>
        <WLCol title="برای تأیید" rows={forApprove}/>
      </div>
    </section>
  );
}
function WLCol({title, rows}){
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden shadow-soft">
      <div className="card-header-blue">
         <h2 className="font-bold text-sm">{title}</h2>
      </div>
      <div className="p-3">
        <ul className="space-y-2">
          {rows.map(r=> (
            <li key={r.id} className="flex items-center justify-between gap-2 p-2 rounded-xl border border-gray-100 dark:border-gray-800">
              <div className="truncate">
                <b>{r.id}</b><span className="mx-2 text-gray-500">•</span><span>{r.orgUnit}</span>
              </div>
              <a className="text-primary-600 hover:underline" href={`#/deposits/view?id=${r.id}`}>جزئیات</a>
            </li>
          ))}
          {!rows.length && <li className="text-gray-500 text-sm">موردی نیست</li>}
        </ul>
      </div>
    </div>
  );
}