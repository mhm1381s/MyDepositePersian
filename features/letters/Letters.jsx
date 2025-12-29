function Letters(){
  const [s,setS] = React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const user = s.auth.user;
  const [open,setOpen] = React.useState(false);
  const [editing,setEditing] = React.useState(null);
  const letters = Store.listLetters ? Store.listLetters() : [];
  const handleNew = () => { setEditing(null); setOpen(true); };
  const handleEdit = (row) => { setEditing(row); setOpen(true); };
  const handleDelete = (row) => {
    const ok = Store.deleteLetter ? Store.deleteLetter(row.id) : false;
    if(ok){ Toast?.success?.('نامه حذف شد'); }
  };
  
  const exportExcel = () => {
    try{
      const rows = (Store.listLetters ? Store.listLetters() : []);
      if(!rows.length) { Toast?.info?.('داده‌ای برای خروجی نیست'); return; }
      
      const csvData = rows.map(r => ({
        id: r.id || '',
        date: r.date || '',
        to: r.to || '',
        title: r.title || '',
        tempNo: r.tempNo || '',
        regNo: r.regNo || '',
        status: r.status || ''
      }));
      
      Export.toCSV('letters.csv', csvData);
    }catch(err){ 
      console.error(err);
      Toast?.error?.('خطا در ایجاد خروجی اکسل'); 
    }
  };

  const cols = [
    { key:'id', title:'کد', dataIndex:'id', type:'string' },
    { key:'date', title:'تاریخ', dataIndex:'date', type:'date' },
    { key:'to', title:'گیرنده', dataIndex:'to', type:'string' },
    { key:'title', title:'عنوان', dataIndex:'title', type:'string' },
    { key:'tempNo', title:'شماره موقت', dataIndex:'tempNo', type:'string' },
    { key:'regNo', title:'شماره ثبت', dataIndex:'regNo', type:'string' },
    { key:'status', title:'وضعیت', dataIndex:'status', type:'string' },
    { key:'actions', title:'اکشن', dataIndex:'id', type:'string', render:(_v,row)=> (
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={()=>handleEdit(row)}><span className="material-symbols-outlined">visibility</span> جزئیات</Button>
        {(user && user.role!=='reviewer') && (
          <Button variant="ghost" onClick={()=>handleEdit(row)}><span className="material-symbols-outlined">edit</span> ویرایش</Button>
        )}
        {(user && user.role==='admin') && (
          <Button variant="danger" onClick={()=>handleDelete(row)}><span className="material-symbols-outlined">delete</span> حذف</Button>
        )}
      </div>
    )}
  ];
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="page-title-icon">
            <span className="material-symbols-outlined">outgoing_mail</span>
          </span>
          <h1 className="text-xl font-bold rtl:text-right">ارسال نامه مالی</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={exportExcel}><span className="material-symbols-outlined">download</span> خروجی اکسل</Button>
          {(user && user.role!=='reviewer') && (
            <Button onClick={handleNew}><span className="material-symbols-outlined">outgoing_mail</span> ارسال نامه جدید</Button>
          )}
        </div>
      </div>
      <div className="rounded-2xl border border-base bg-surface p-3">
        <Table columns={cols} rows={letters} keyField="id" />
      </div>
      <LetterFormModal_ai open={open} onClose={()=>setOpen(false)} onSaved={()=>setOpen(false)} initial={editing} />
    </section>
  );
}