function DepositsPage_ai({ deposits, user, theme, filters, onFiltersChange, onEdit, onDelete, onClose, onBlock, onPrint, onExportJSON, onExportCSV, onImportJSON }) {
    const fileInputRef_ai = useRef(null);

    const filteredDeposits_ai = useMemo(() => {
        return deposits.filter(d => {
            if (filters.title && !d.title.includes(filters.title)) return false;
            if (filters.status && d.status !== filters.status) return false;
            if (filters.category && d.category !== filters.category) return false;
            if (filters.orgLevel && d.orgLevel !== filters.orgLevel) return false;
            return true;
        }).sort((a, b) => b.openDateSh.localeCompare(a.openDateSh));
    }, [deposits, filters]);

    const handleBlockClick_ai = (deposit) => {
        const amount = prompt('مبلغ مسدودی را وارد کنید:');
        if (amount && !isNaN(amount)) {
            onBlock(deposit.id, Number(amount));
        }
    };

    const canDelete_ai = user.role === 'سرپرست';
    const canCloseOrBlock_ai = ['حسابدار', 'سرپرست'].includes(user.role);
    const canImport_ai = ['حسابدار', 'سرپرست'].includes(user.role);

    return (
        <div className="deposits-page_ai">
            <div className="page-header_ai">
                <button onClick={() => onEdit({})} className="btn-primary_ai">
                    <MIcon name="add" />
                    <span>سپرده جدید</span>
                </button>
                <div className="header-actions_ai">
                    <button onClick={onExportJSON} className="btn-outline_ai">
                        <MIcon name="file_download" />
                        <span>JSON</span>
                    </button>
                    <button onClick={onExportCSV} className="btn-outline_ai">
                        <MIcon name="file_download" />
                        <span>CSV</span>
                    </button>
                    {canImport_ai && (
                        <>
                            <button onClick={() => fileInputRef_ai.current?.click()} className="btn-outline_ai">
                                <MIcon name="file_upload" />
                                <span>وارد کردن</span>
                            </button>
                            <input 
                                ref={fileInputRef_ai}
                                type="file" 
                                accept=".json"
                                style={{ display: 'none' }}
                                onChange={(e) => e.target.files[0] && onImportJSON(e.target.files[0])}
                            />
                        </>
                    )}
                </div>
            </div>

            <div className="filters-bar_ai">
                <input 
                    type="text"
                    placeholder="جستجو در عنوان..."
                    value={filters.title}
                    onChange={(e) => onFiltersChange({ ...filters, title: e.target.value })}
                    className="filter-input_ai"
                />
                <select value={filters.status} onChange={(e) => onFiltersChange({ ...filters, status: e.target.value })} className="filter-select_ai">
                    <option value="">همه وضعیت‌ها</option>
                    <option value="فعال">فعال</option>
                    <option value="مسدود">مسدود</option>
                    <option value="مختومه">مختومه</option>
                </select>
                <select value={filters.category} onChange={(e) => onFiltersChange({ ...filters, category: e.target.value })} className="filter-select_ai">
                    <option value="">همه دسته‌ها</option>
                    <option value="cost">هزینه‌ای</option>
                    <option value="capital">سرمایه‌ای</option>
                </select>
                <select value={filters.orgLevel} onChange={(e) => onFiltersChange({ ...filters, orgLevel: e.target.value })} className="filter-select_ai">
                    <option value="">همه سطوح</option>
                    <option value="ستاد">ستاد</option>
                    <option value="استان">استان</option>
                    <option value="منطقه">منطقه</option>
                    <option value="مدرسه">مدرسه</option>
                </select>
            </div>

            <div className="table-container_ai">
                <table className="deposits-table_ai">
                    <thead>
                        <tr>
                            <th>کد</th>
                            <th>عنوان</th>
                            <th>نوع</th>
                            <th>سطح سازمانی</th>
                            <th>تاریخ افتتاح</th>
                            <th>وضعیت</th>
                            <th>موجودی جاری</th>
                            <th>عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDeposits_ai.map(deposit => (
                            <tr key={deposit.id}>
                                <td>{deposit.code || '-'}</td>
                                <td>{deposit.title}</td>
                                <td>{deposit.type || '-'}</td>
                                <td>{deposit.orgLevel || '-'}</td>
                                <td>{deposit.openDateSh}</td>
                                <td>
                                    <span className={`badge_ai badge-${deposit.status === 'فعال' ? 'success' : deposit.status === 'مسدود' ? 'warning' : 'secondary'}_ai`}>
                                        {deposit.status}
                                    </span>
                                </td>
                                <td>{deposit.currentBalance.toLocaleString('fa-IR')}</td>
                                <td>
                                    <div className="action-btns_ai">
                                        <button onClick={() => onEdit(deposit)} className="btn-icon_ai" title="ویرایش">
                                            <MIcon name="edit" />
                                        </button>
                                        {canCloseOrBlock_ai && deposit.status === 'فعال' && (
                                            <>
                                                <button onClick={() => handleBlockClick_ai(deposit)} className="btn-icon_ai" title="مسدود کردن">
                                                    <MIcon name="block" />
                                                </button>
                                                <button onClick={() => onClose(deposit.id)} className="btn-icon_ai" title="بستن">
                                                    <MIcon name="close" />
                                                </button>
                                            </>
                                        )}
                                        <button onClick={() => onPrint(deposit)} className="btn-icon_ai" title="چاپ">
                                            <MIcon name="print" />
                                        </button>
                                        {canDelete_ai && (
                                            <button onClick={() => onDelete(deposit.id)} className="btn-icon_ai btn-danger_ai" title="حذف">
                                                <MIcon name="delete" />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}