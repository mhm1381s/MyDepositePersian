function DepositFormModal_ai({ deposit, user, theme, onSave, onClose, existingCodes }) {
    const isNew_ai = !deposit?.id;
    const [formData_ai, setFormData_ai] = useState(() => deposit?.id ? deposit : {
        id: generateId_ai(),
        code: '',
        title: '',
        type: null,
        orgLevel: null,
        unitName: '',
        openDateSh: '',
        closeDateSh: null,
        status: 'فعال',
        blockedAmount: 0,
        category: 'cost',
        openingBalance: 0,
        currentBalance: 0,
        notes: '',
        audit: []
    });
    const [errors_ai, setErrors_ai] = useState({});

    const validate_ai = () => {
        const errs = {};
        if (!formData_ai.title) errs.title = 'عنوان الزامی است';
        if (!formData_ai.orgLevel) errs.orgLevel = 'سطح سازمانی الزامی است';
        if (!formData_ai.openDateSh) errs.openDateSh = 'تاریخ افتتاح الزامی است';
        if (formData_ai.code && existingCodes.includes(formData_ai.code)) errs.code = 'کد تکراری است';
        if (formData_ai.status === 'مسدود' && !formData_ai.blockedAmount) errs.blockedAmount = 'مبلغ مسدودی الزامی است';
        if (formData_ai.closeDateSh && formData_ai.closeDateSh < formData_ai.openDateSh) errs.closeDateSh = 'تاریخ بسته شدن نمی‌تواند قبل از تاریخ افتتاح باشد';
        return errs;
    };

    const handleSubmit_ai = (e) => {
        e.preventDefault();
        const errs = validate_ai();
        if (Object.keys(errs).length > 0) {
            setErrors_ai(errs);
            return;
        }
        const currentBalance = formData_ai.openingBalance - formData_ai.blockedAmount;
        const audit = [...formData_ai.audit];
        if (isNew_ai) {
            audit.push({
                t: new Date().toLocaleString('fa-IR'),
                by: user.username,
                msg: 'ایجاد سپرده'
            });
        } else {
            audit.push({
                t: new Date().toLocaleString('fa-IR'),
                by: user.username,
                msg: 'ویرایش سپرده'
            });
        }
        onSave({ ...formData_ai, currentBalance, audit });
    };

    const handleChange_ai = (field, value) => {
        setFormData_ai(prev => ({ ...prev, [field]: value }));
        setErrors_ai(prev => ({ ...prev, [field]: '' }));
    };

    useEffect(() => {
        const onKeyDown_ai = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                handleSubmit_ai(e);
            }
        };
        window.addEventListener('keydown', onKeyDown_ai);
        return () => window.removeEventListener('keydown', onKeyDown_ai);
    }, [formData_ai]);

    return (
        <div className="modal-overlay_ai" onClick={onClose}>
            <div className="modal-content_ai" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header_ai">
                    <h3>{isNew_ai ? 'سپرده جدید' : 'ویرایش سپرده'}</h3>
                    <button onClick={onClose} className="btn-close_ai">
                        <MIcon name="close" />
                    </button>
                </div>
                <form onSubmit={handleSubmit_ai} className="deposit-form_ai">
                    <div className="form-row_ai">
                        <div className="form-group_ai">
                            <label>عنوان *</label>
                            <input type="text" value={formData_ai.title} onChange={(e) => handleChange_ai('title', e.target.value)} />
                            {errors_ai.title && <span className="error_ai">{errors_ai.title}</span>}
                        </div>
                        <div className="form-group_ai">
                            <label>کد</label>
                            <input type="text" value={formData_ai.code} onChange={(e) => handleChange_ai('code', e.target.value)} />
                            {errors_ai.code && <span className="error_ai">{errors_ai.code}</span>}
                        </div>
                    </div>
                    <div className="form-row_ai">
                        <div className="form-group_ai">
                            <label>نوع</label>
                            <select value={formData_ai.type || ''} onChange={(e) => handleChange_ai('type', e.target.value || null)}>
                                <option value="">انتخاب کنید</option>
                                <option value="امانی">امانی</option>
                                <option value="سپرده جاری">سپرده جاری</option>
                                <option value="ودیعه">ودیعه</option>
                            </select>
                        </div>
                        <div className="form-group_ai">
                            <label>سطح سازمانی *</label>
                            <select value={formData_ai.orgLevel || ''} onChange={(e) => handleChange_ai('orgLevel', e.target.value || null)}>
                                <option value="">انتخاب کنید</option>
                                <option value="ستاد">ستاد</option>
                                <option value="استان">استان</option>
                                <option value="منطقه">منطقه</option>
                                <option value="مدرسه">مدرسه</option>
                            </select>
                            {errors_ai.orgLevel && <span className="error_ai">{errors_ai.orgLevel}</span>}
                        </div>
                    </div>
                    <div className="form-row_ai">
                        <div className="form-group_ai">
                            <label>نام واحد</label>
                            <input type="text" value={formData_ai.unitName} onChange={(e) => handleChange_ai('unitName', e.target.value)} />
                        </div>
                        <div className="form-group_ai">
                            <label>دسته</label>
                            <select value={formData_ai.category} onChange={(e) => handleChange_ai('category', e.target.value)}>
                                <option value="cost">هزینه‌ای</option>
                                <option value="capital">سرمایه‌ای</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-row_ai">
                        <div className="form-group_ai">
                            <label>تاریخ افتتاح *</label>
                            <input type="text" placeholder="1403/01/01" value={formData_ai.openDateSh} onChange={(e) => handleChange_ai('openDateSh', e.target.value)} />
                            {errors_ai.openDateSh && <span className="error_ai">{errors_ai.openDateSh}</span>}
                        </div>
                        <div className="form-group_ai">
                            <label>تاریخ بسته شدن</label>
                            <input type="text" placeholder="1403/12/29" value={formData_ai.closeDateSh || ''} onChange={(e) => handleChange_ai('closeDateSh', e.target.value || null)} />
                            {errors_ai.closeDateSh && <span className="error_ai">{errors_ai.closeDateSh}</span>}
                        </div>
                    </div>
                    <div className="form-row_ai">
                        <div className="form-group_ai">
                            <label>موجودی افتتاحیه</label>
                            <input type="number" value={formData_ai.openingBalance} onChange={(e) => handleChange_ai('openingBalance', Number(e.target.value))} />
                        </div>
                        <div className="form-group_ai">
                            <label>مبلغ مسدودی</label>
                            <input type="number" value={formData_ai.blockedAmount} onChange={(e) => handleChange_ai('blockedAmount', Number(e.target.value))} />
                            {errors_ai.blockedAmount && <span className="error_ai">{errors_ai.blockedAmount}</span>}
                        </div>
                    </div>
                    <div className="form-group_ai">
                        <label>یادداشت</label>
                        <textarea rows="3" value={formData_ai.notes} onChange={(e) => handleChange_ai('notes', e.target.value)}></textarea>
                    </div>
                    <div className="form-actions_ai">
                        <button type="submit" className="btn-primary_ai">ذخیره (Ctrl+S)</button>
                        <button type="button" onClick={onClose} className="btn-outline_ai">انصراف</button>
                    </div>
                </form>
                {formData_ai.audit?.length > 0 && (
                    <div className="audit-trail_ai">
                        <h4>تاریخچه تغییرات</h4>
                        <ul>
                            {formData_ai.audit.map((a, i) => (
                                <li key={i}>
                                    <span>{a.t}</span> - <strong>{a.by}</strong>: {a.msg}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}