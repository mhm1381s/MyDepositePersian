function DepositCard_ai({ deposit, theme, onClose }) {
    const handlePrint_ai = () => {
        window.print();
    };

    return (
        <div className="print-modal_ai">
            <div className="print-actions_ai no-print_ai">
                <button onClick={handlePrint_ai} className="btn-primary_ai">
                    <MIcon name="print" />
                    <span>چاپ</span>
                </button>
                <button onClick={onClose} className="btn-outline_ai">
                    <span>بستن</span>
                </button>
            </div>
            <div className="deposit-card_ai" dir="rtl">
                <div className="card-header_ai">
                    <h2>کارت اطلاعات سپرده</h2>
                    <p>سامانه مدیریت سپرده‌ها</p>
                </div>
                <table className="info-table_ai">
                    <tbody>
                        <tr>
                            <td><strong>کد:</strong></td>
                            <td>{deposit.code || '-'}</td>
                            <td><strong>عنوان:</strong></td>
                            <td>{deposit.title}</td>
                        </tr>
                        <tr>
                            <td><strong>نوع:</strong></td>
                            <td>{deposit.type || '-'}</td>
                            <td><strong>سطح سازمانی:</strong></td>
                            <td>{deposit.orgLevel || '-'}</td>
                        </tr>
                        <tr>
                            <td><strong>نام واحد:</strong></td>
                            <td>{deposit.unitName || '-'}</td>
                            <td><strong>دسته:</strong></td>
                            <td>{deposit.category === 'cost' ? 'هزینه‌ای' : 'سرمایه‌ای'}</td>
                        </tr>
                        <tr>
                            <td><strong>تاریخ افتتاح:</strong></td>
                            <td>{deposit.openDateSh}</td>
                            <td><strong>تاریخ بسته شدن:</strong></td>
                            <td>{deposit.closeDateSh || '-'}</td>
                        </tr>
                        <tr>
                            <td><strong>وضعیت:</strong></td>
                            <td>{deposit.status}</td>
                            <td><strong>موجودی افتتاحیه:</strong></td>
                            <td>{deposit.openingBalance.toLocaleString('fa-IR')} ریال</td>
                        </tr>
                        <tr>
                            <td><strong>مبلغ مسدودی:</strong></td>
                            <td>{deposit.blockedAmount.toLocaleString('fa-IR')} ریال</td>
                            <td><strong>موجودی جاری:</strong></td>
                            <td>{deposit.currentBalance.toLocaleString('fa-IR')} ریال</td>
                        </tr>
                        {deposit.notes && (
                            <tr>
                                <td><strong>یادداشت:</strong></td>
                                <td colSpan="3">{deposit.notes}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                {deposit.audit?.length > 0 && (
                    <div className="audit-section_ai">
                        <h4>تاریخچه تغییرات</h4>
                        <ul>
                            {deposit.audit.map((a, i) => (
                                <li key={i}>{a.t} - {a.by}: {a.msg}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}