function AuditLog(){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const rows = (s.data.audit||[]).slice().reverse();
  const user = s.auth.user;
  const canDetails = !!(user && (user.role==='admin' || Store.can('audit')));
  const [open,setOpen] = React.useState(false);
  const [sel,setSel] = React.useState(null);
  
  function openDetails(item){ setSel(item); setOpen(true); }
  
  function exportExcel(){
    if(!rows.length) { Toast?.info?.('داده‌ای برای خروجی وجود ندارد'); return; }
    const csvData = rows.map(r => ({
      timestamp: r.ts ? new Date(r.ts).toISOString() : '',
      user: r.user || 'Unknown',
      action: r.action || '',
      details: r.payload ? JSON.stringify(r.payload).replace(/"/g, "'") : ''
    }));
    Export.toCSV('audit-log.csv', csvData);
  }

  return (
    <section className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="page-title-icon">
            <span className="material-symbols-outlined">history</span>
          </span>
          <h1 className="text-xl font-bold rtl:text-right">ثبت وقایع</h1>
        </div>
        <div className="flex">
          <Button variant="ghost" onClick={exportExcel}>
            <span className="material-symbols-outlined">download</span>
            خروجی اکسل
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-right text-gray-600">
              <th className="p-2">زمان</th>
              <th className="p-2">کاربر</th>
              <th className="p-2">اقدام</th>
              <th className="p-2">جزئیات</th>
              {canDetails && <th className="p-2 text-left">عملیات</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r,i)=> (
              <tr key={i} className="odd:bg-gray-50 dark:odd:bg-gray-800">
                <td className="p-2 whitespace-nowrap">{new Date(r.ts).toLocaleString('fa-IR')}</td>
                <td className="p-2">{r.user}</td>
                <td className="p-2">{r.action}</td>
                <td className="p-2 text-gray-600"><pre className="max-w-md overflow-auto">{JSON.stringify(r.payload||{}, null, 0)}</pre></td>
                {canDetails && (
                  <td className="p-2 text-left">
                    <Button variant="ghost" onClick={()=>openDetails(r)} title="نمایش جزئیات">
                      <span className="material-symbols-outlined">info</span>
                      جزئیات
                    </Button>
                  </td>
                )}
              </tr>
            ))}
            {rows.length===0 && (
              <tr>
                <td colSpan={canDetails?5:4} className="p-6 text-center text-gray-500">لاگی ثبت نشده است</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="جزئیات رویداد">
        {sel ? (
          <div className="space-y-3 text-sm">
            <div className="grid md:grid-cols-2 gap-2">
              <div className="rounded-xl border border-base p-2">
                <div className="text-muted">زمان (محلی)</div>
                <div className="font-bold">{new Date(sel.ts).toLocaleString('fa-IR')}</div>
              </div>
              <div className="rounded-xl border border-base p-2">
                <div className="text-muted">زمان (UTC)</div>
                <div className="font-bold">{new Date(sel.ts).toISOString()}</div>
              </div>
              <div className="rounded-xl border border-base p-2">
                <div className="text-muted">کاربر</div>
                <div className="font-bold">{sel.user||'-'}</div>
              </div>
              <div className="rounded-xl border border-base p-2">
                <div className="text-muted">اقدام</div>
                <div className="font-bold">{sel.action||'-'}</div>
              </div>
            </div>
            <div className="rounded-2xl border border-base p-3">
              <div className="mb-2 font-bold">Payload</div>
              <pre className="max-h-72 overflow-auto text-left">{JSON.stringify(sel.payload||{}, null, 2)}</pre>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted">موردی انتخاب نشده</div>
        )}
      </Modal>
    </section>
  );
}