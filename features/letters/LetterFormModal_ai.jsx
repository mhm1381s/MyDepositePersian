function LetterFormModal_ai(props){
  const { open, onClose, onSaved, initial } = props||{};
  const [s,setS] = React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);

  const deposits = s.data.deposits||[];
  const vouchers = s.data.vouchers||[];
  const user = s.auth.user;

  // recipients dropdown (مجموعه گیرنده)
  const recipients = [
    {key:'دبيرخانه مالي', label:'دبيرخانه مالي'},
    {key:'اعتبارات', label:'اعتبارات'},
    {key:'دفترداري و تنظيم حسابها و ذيحسابي', label:'دفترداري و تنظيم حسابها و ذيحسابي'},
    {key:'دريافت و پرداخت', label:'دريافت و پرداخت'},
    {key:'درآمد', label:'درآمد'},
    {key:'بودجه', label:'بودجه'},
    {key:'تضمينات', label:'تضمينات'},
    {key:'قراردادها', label:'قراردادها'}
  ];

  // base fields
  const isEdit = !!(initial && initial.id);
  const [to,setTo] = React.useState(initial?.to || recipients[0].key);
  const [date,setDate] = React.useState(initial?.date || new Date().toISOString().slice(0,10));
  const [depositId,setDepositId] = React.useState(initial?.depositId || (deposits[0]?.id||''));
  const [voucherId,setVoucherId] = React.useState(initial?.voucherId || '');
  const [title,setTitle] = React.useState(initial?.title || ''); // موضوع مکاتبه
  const [body,setBody] = React.useState(initial?.body || '');   // متن نامه
  const [note,setNote] = React.useState(initial?.note || '');   // یادداشت داخلی

  // extended registry fields
  const now = new Date();
  const hh = String(now.getHours()).padStart(2,'0');
  const mm = String(now.getMinutes()).padStart(2,'0');

  const [tempNo, setTempNo] = React.useState(initial?.tempNo || ''); // شماره موقت نامه
  const [regNo, setRegNo] = React.useState(initial?.regNo || '');     // شماره ثبت نامه
  const [regDate, setRegDate] = React.useState(initial?.regDate || new Date().toISOString().slice(0,10)); // تاریخ ثبت
  const [regTime, setRegTime] = React.useState(initial?.regTime || `${hh}:${mm}`); // ساعت ثبت

  // incoming correspondence
  const [inNo, setInNo] = React.useState(initial?.inNo || '');           // شماره مکاتبه وارده
  const [inDate, setInDate] = React.useState(initial?.inDate || '');      // تاریخ مکاتبه وارده
  const [orgFrom, setOrgFrom] = React.useState(initial?.orgFrom || '');   // سازمان فرستنده

  // recipient details
  const [toPerson, setToPerson] = React.useState(initial?.toPerson || ''); // شخص گیرنده

  // reference / follower (3-part)
  const [refA, setRefA] = React.useState(initial?.refA || '');
  const [refB, setRefB] = React.useState(initial?.refB || '');
  const [refC, setRefC] = React.useState(initial?.refC || '');
  const [folA, setFolA] = React.useState(initial?.folA || '');
  const [folB, setFolB] = React.useState(initial?.folB || '');
  const [folC, setFolC] = React.useState(initial?.folC || '');

  // attachments (image only)
  const [attachments, setAttachments] = React.useState(Array.isArray(initial?.attachments) ? initial.attachments : []);

  const canSendOrEdit = Store.canSendLetter ? Store.canSendLetter() : (user && user.role !== 'reviewer');

  const handleAttach = async (file) => {
    if(!file) return;
    if(!file.type.startsWith('image/')){ Toast?.error?.('فقط فایل تصویری مجاز است'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const next = { name:file.name, type:file.type, size:file.size, dataUrl: reader.result };
      setAttachments(prev => [...prev, next]);
    };
    reader.readAsDataURL(file);
  };
  const removeAttachment = (idx) => setAttachments(list => list.filter((_,i)=> i!==idx));

  const validate = () => {
    if(!canSendOrEdit){ Toast?.error?.('بازبین اجازه ارسال/ویرایش نامه ندارد'); return false; }
    if(!title || !title.trim()){ Toast?.error?.('موضوع/عنوان نامه را وارد کنید'); return false; }
    if(!body || !body.trim()){ Toast?.error?.('متن نامه را وارد کنید'); return false; }
    return true;
  };

  const buildPayload = (status) => ({
    to,
    toPerson,
    date,
    depositId,
    voucherId,
    title,
    body,
    note,
    tempNo,
    regNo,
    regDate,
    regTime,
    inNo,
    inDate,
    orgFrom,
    refA, refB, refC,
    folA, folB, folC,
    attachments,
    status
  });

  const handleSaveDraft = () => {
    if(!validate()) return;
    if(isEdit){
      const ok = Store.updateLetter ? Store.updateLetter(initial.id, buildPayload('Draft')) : false;
      if(ok){ Toast?.success?.('پیش‌نویس ویرایش شد'); onSaved?.(); onClose?.(); }
      return;
    }
    const letter = Store.createLetter ? Store.createLetter(buildPayload('Draft')) : null;
    if(letter){ Toast?.success?.('پیش‌نویس نامه ذخیره شد'); onSaved?.(letter); onClose?.(); }
  };

  const handleFinalizeSend = () => {
    if(!validate()) return;
    if(isEdit){
      const ok = Store.updateLetter ? Store.updateLetter(initial.id, buildPayload('Sent')) : false;
      if(ok){ Toast?.success?.('نامه ثبت نهایی و برای ارسال صف شد (ارسال واقعی توسط بک‌اند)'); onSaved?.(); onClose?.(); }
      return;
    }
    const letter = Store.createLetter ? Store.createLetter(buildPayload('Sent')) : null;
    if(letter){ Toast?.success?.('نامه ثبت شد. ارسال واقعی توسط بک‌اند انجام خواهد شد'); onSaved?.(letter); onClose?.(); }
  };

  const Section = ({title:ttl, children}) => (
    <div className="rounded-2xl border border-base p-3 bg-surface">
      <h3 className="font-bold mb-2 text-sm">{ttl}</h3>
      <div className="grid md:grid-cols-2 gap-3">{children}</div>
    </div>
  );

  const Triplet = ({label,a,b,c,sa,sb,sc}) => (
    <div className="flex flex-col gap-1 text-sm">
      <span className="label">{label}</span>
      <div className="grid grid-cols-3 gap-2">
        <input className="input" value={sa} onChange={(e)=>a(e.target.value)} placeholder="بخش ۱" />
        <input className="input" value={sb} onChange={(e)=>b(e.target.value)} placeholder="بخش ۲" />
        <input className="input" value={sc} onChange={(e)=>c(e.target.value)} placeholder="بخش ۳" />
      </div>
    </div>
  );

  return (
    <Modal open={!!open} onClose={onClose} title={isEdit? 'ویرایش نامه' : 'ارسال نامه جدید'}>
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 sm:max-h-[75vh]">
        {/* مقصد و تاریخ */}
        <div className="grid md:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm"><span className="label">مجموعه گیرنده</span>
            <select className="rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2 bg-white dark:bg-gray-900" value={to} onChange={(e)=>setTo(e.target.value)}>
              {recipients.map(r=> (<option key={r.key} value={r.key}>{r.label}</option>))}
            </select>
          </label>
          <JDatePicker_ai label="تاریخ نامه" value={date} onChange={setDate} />
        </div>

        {/* ارتباط با سپرده/سند و گیرنده/فرستنده */}
        <Section title="اطلاعات ارتباطی">
          <label className="flex flex-col gap-1 text-sm"><span className="label">سپرده مرتبط</span>
            <select className="rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2 bg-white dark:bg-gray-900" value={depositId} onChange={(e)=>setDepositId(e.target.value)}>
              <option value="">— انتخاب کنید —</option>
              {deposits.map(d=> (<option key={d.id} value={d.id}>{d.id} — {d.orgUnit}</option>))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm"><span className="label">سند مرتبط</span>
            <select className="rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2 bg-white dark:bg-gray-900" value={voucherId} onChange={(e)=>setVoucherId(e.target.value)}>
              <option value="">— انتخاب کنید —</option>
              {vouchers.map(v=> (<option key={v.id} value={v.id}>{v.id} — {v.date}</option>))}
            </select>
          </label>
          <Input label="شخص گیرنده" value={toPerson} onChange={setToPerson} placeholder="نام مخاطب" />
          <div className="soft-card p-3">
            <div className="text-muted text-sm">فرستنده</div>
            <div className="font-bold mt-1 text-sm">{user?.name||'-'} ({user? Util.tRole(user.role): '-'})</div>
          </div>
        </Section>

        {/* مشخصات ثبت */}
        <Section title="مشخصات ثبت">
          <Input label="شماره موقت نامه" value={tempNo} onChange={setTempNo} placeholder="مثلاً TMP-1400-001" />
          <Input label="شماره ثبت نامه" value={regNo} onChange={setRegNo} placeholder="مثلاً 12345" />
          <JDatePicker_ai label="تاریخ ثبت" value={regDate} onChange={setRegDate} />
          <label className="flex flex-col gap-1 text-sm"><span className="label">ساعت ثبت</span>
            <input type="time" className="input" value={regTime} onChange={(e)=>setRegTime(e.target.value)} />
          </label>
        </Section>

        {/* اطلاعات مکاتبه وارده */}
        <Section title="مکاتبه وارده">
          <Input label="شماره مکاتبه وارده" value={inNo} onChange={setInNo} placeholder="شماره وارده" />
          <JDatePicker_ai label="تاریخ مکاتبه وارده" value={inDate} onChange={setInDate} />
          <Input label="سازمان فرستنده" value={orgFrom} onChange={setOrgFrom} placeholder="نام سازمان" />
        </Section>

        {/* عنوان و متن */}
        <Input label="موضوع مکاتبه" value={title} onChange={setTitle} placeholder="مثلاً درخواست تخصیص اعتبار" />
        <label className="flex flex-col gap-1 text-sm"><span className="label">متن نامه</span>
          <textarea className="rounded-xl border border-gray-300 dark:border-gray-700 px-3 py-2 min-h-[160px] bg-white dark:bg-gray-900" value={body} onChange={(e)=>setBody(e.target.value)} placeholder="محتوای نامه..." />
        </label>
        <Input label="یادداشت داخلی" value={note} onChange={setNote} placeholder="نکته/توضیح داخلی (اختیاری)" />

        {/* نامه‌های عطف و پیرو (سه‌بخشی) */}
        <Triplet label="نامه عطف (۳ بخشی)" a={setRefA} b={setRefB} c={setRefC} sa={refA} sb={refB} sc={refC} />
        <Triplet label="نامه پیرو (۳ بخشی)" a={setFolA} b={setFolB} c={setFolC} sa={folA} sb={folB} sc={folC} />

        {/* پیوست‌ها */}
        <div className="rounded-2xl border border-base p-3 bg-surface">
          <h3 className="font-bold mb-2 text-sm">پیوست‌ها (تصویر)</h3>
          <div className="flex items-center gap-2">
            <label className="btn btn-ghost cursor-pointer">
              <span className="material-symbols-outlined">attach_file</span>
              افزودن تصویر
              <input type="file" accept="image/*" className="hidden" onChange={(e)=>handleAttach(e.target.files?.[0])} />
            </label>
            <Button variant="ghost" onClick={()=>Toast?.info?.('برای اسکن مستقیم، اتصال اسکنر در نسخه بک‌اند پیاده‌سازی می‌شود')}>اسکن و الحاق</Button>
            <Button variant="ghost" onClick={()=>window.print && window.print()}><span className="material-symbols-outlined">print</span> نمایش/چاپ</Button>
          </div>
          {attachments.length>0 && (
            <div className="mt-3 grid grid-cols-3 md:grid-cols-6 gap-2">
              {attachments.map((att,i)=> (
                <div key={i} className="relative border border-base rounded-xl overflow-hidden">
                  <img src={att.dataUrl} alt={att.name} className="w-full h-24 object-cover"/>
                  <button type="button" className="absolute top-1 left-1 bg-black/50 text-white rounded-md px-1 text-xs" onClick={()=>removeAttachment(i)}>حذف</button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* عملیات کمکی نمایشی */}
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          <div className="soft-card p-3"><div className="text-muted">کارهای مرتبط</div><div className="mt-1">—</div></div>
          <div className="soft-card p-3"><div className="text-muted">نامه‌های پیرو</div><div className="mt-1">—</div></div>
          <div className="soft-card p-3"><div className="text-muted">نامه‌های عطف</div><div className="mt-1">—</div></div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>انصراف</Button>
          <Button onClick={handleSaveDraft} disabled={!canSendOrEdit}><span className="material-symbols-outlined">save</span> ذخیره پیش‌نویس</Button>
          <Button onClick={handleFinalizeSend} disabled={!canSendOrEdit}><span className="material-symbols-outlined">how_to_reg</span> ثبت نهایی و ارسال</Button>
        </div>
      </div>
    </Modal>
  );
}
