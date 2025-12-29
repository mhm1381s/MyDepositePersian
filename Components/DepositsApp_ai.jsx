function DepositsApp_ai() {
    const [user_ai, setUser_ai] = useState(() => {
        try {
            const stored = localStorage.getItem('cde_user');
            return stored ? JSON.parse(stored) : null;
        } catch { return null; }
    });
    const [theme_ai, setTheme_ai] = useState(() => {
        try {
            const stored = localStorage.getItem('cde_theme');
            if (stored) return stored;
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        } catch { return 'dark'; }
    });
    const [sidebarCollapsed_ai, setSidebarCollapsed_ai] = useState(() => {
        try {
            const stored = localStorage.getItem('cde_sidebar');
            return stored === 'compact';
        } catch { return false; }
    });
    const [currentPage_ai, setCurrentPage_ai] = useState('dashboard');
    const [deposits_ai, setDeposits_ai] = useState(() => loadDeposits_ai());
    const [editingDeposit_ai, setEditingDeposit_ai] = useState(null);
    const [showDepositCard_ai, setShowDepositCard_ai] = useState(null);
    const [filters_ai, setFilters_ai] = useState({
        title: '',
        status: '',
        category: '',
        orgLevel: ''
    });

    useEffect(() => {
        localStorage.setItem('cde_theme', theme_ai);
        document.documentElement.classList.toggle('dark', theme_ai === 'dark');
    }, [theme_ai]);

    useEffect(() => {
        localStorage.setItem('cde_sidebar', sidebarCollapsed_ai ? 'compact' : 'wide');
    }, [sidebarCollapsed_ai]);

    useEffect(() => {
        if (user_ai) {
            localStorage.setItem('cde_user', JSON.stringify(user_ai));
        } else {
            localStorage.removeItem('cde_user');
        }
    }, [user_ai]);

    useEffect(() => {
        saveDeposits_ai(deposits_ai);
    }, [deposits_ai]);

    const handleLogin_ai = (userData) => {
        setUser_ai(userData);
    };

    const handleLogout_ai = () => {
        setUser_ai(null);
        setCurrentPage_ai('dashboard');
    };

    const toggleTheme_ai = () => {
        setTheme_ai(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const toggleSidebar_ai = () => {
        setSidebarCollapsed_ai(prev => !prev);
    };

    const handleSaveDeposit_ai = (deposit) => {
        if (editingDeposit_ai) {
            setDeposits_ai(prev => prev.map(d => d.id === deposit.id ? deposit : d));
            setEditingDeposit_ai(null);
        } else {
            setDeposits_ai(prev => [...prev, deposit]);
        }
    };

    const handleDeleteDeposit_ai = (id) => {
        if (user_ai?.role !== 'سرپرست') return;
        if (confirm('آیا از حذف این سپرده اطمینان دارید؟')) {
            setDeposits_ai(prev => prev.filter(d => d.id !== id));
        }
    };

    const handleCloseDeposit_ai = (id) => {
        if (!['حسابدار', 'سرپرست'].includes(user_ai?.role)) return;
        setDeposits_ai(prev => prev.map(d => {
            if (d.id === id) {
                return {
                    ...d,
                    status: 'مختومه',
                    audit: [...d.audit, {
                        t: new Date().toLocaleString('fa-IR'),
                        by: user_ai?.username,
                        msg: 'بستن سپرده'
                    }]
                };
            }
            return d;
        }));
    };

    const handleBlockDeposit_ai = (id, amount) => {
        if (!['حسابدار', 'سرپرست'].includes(user_ai?.role)) return;
        setDeposits_ai(prev => prev.map(d => {
            if (d.id === id) {
                const currentBalance = d.openingBalance - amount;
                return {
                    ...d,
                    status: 'مسدود',
                    blockedAmount: amount,
                    currentBalance,
                    audit: [...d.audit, {
                        t: new Date().toLocaleString('fa-IR'),
                        by: user_ai?.username,
                        msg: `مسدودسازی با مبلغ ${amount.toLocaleString('fa-IR')}`
                    }]
                };
            }
            return d;
        }));
    };

    const handleExportJSON_ai = () => {
        const data = JSON.stringify(deposits_ai, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `deposits_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleExportCSV_ai = () => {
        const headers = 'ID,Code,Title,Type,OrgLevel,UnitName,OpenDateSh,CloseDateSh,Status,BlockedAmount,Category,OpeningBalance,CurrentBalance,Notes\n';
        const rows = deposits_ai.map(d => 
            `${d.id},${d.code || ''},"${d.title}",${d.type || ''},${d.orgLevel || ''},${d.unitName || ''},${d.openDateSh},${d.closeDateSh || ''},${d.status},${d.blockedAmount},${d.category},${d.openingBalance},${d.currentBalance},"${d.notes || ''}"`
        ).join('\n');
        const csv = headers + rows;
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `deposits_${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImportJSON_ai = (file) => {
        if (!['حسابدار', 'سرپرست'].includes(user_ai?.role)) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (Array.isArray(data)) {
                    setDeposits_ai(data);
                    alert('داده‌ها با موفقیت وارد شدند');
                } else {
                    alert('فرمت فایل نامعتبر است');
                }
            } catch {
                alert('خطا در خواندن فایل');
            }
        };
        reader.readAsText(file);
    };

    if (!user_ai) {
        return <LoginGate_ai onLogin={handleLogin_ai} theme={theme_ai} />;
    }

    return (
        <div className="deposits-app-container_ai" style={{ display: 'block', position: 'fixed', inset: 0, zIndex: 9999 }}>
            <style>{getDepositStyles_ai(theme_ai)}</style>
            <div className={`app-wrapper_ai ${theme_ai === 'dark' ? 'theme-dark_ai' : 'theme-light_ai'}`} dir="rtl" lang="fa">
                <Sidebar_ai 
                    collapsed={sidebarCollapsed_ai}
                    onToggle={toggleSidebar_ai}
                    currentPage={currentPage_ai}
                    onNavigate={setCurrentPage_ai}
                    theme={theme_ai}
                />
                <div className={`main-content_ai ${sidebarCollapsed_ai ? 'sidebar-collapsed_ai' : ''}`}>
                    <Topbar_ai 
                        user={user_ai}
                        theme={theme_ai}
                        onToggleTheme={toggleTheme_ai}
                        onLogout={handleLogout_ai}
                        currentPage={currentPage_ai}
                    />
                    <div className="page-content_ai">
                        {currentPage_ai === 'dashboard' && (
                            <Dashboard_ai deposits={deposits_ai} theme={theme_ai} />
                        )}
                        {currentPage_ai === 'deposits' && (
                            <DepositsPage_ai 
                                deposits={deposits_ai}
                                user={user_ai}
                                theme={theme_ai}
                                filters={filters_ai}
                                onFiltersChange={setFilters_ai}
                                onEdit={setEditingDeposit_ai}
                                onDelete={handleDeleteDeposit_ai}
                                onClose={handleCloseDeposit_ai}
                                onBlock={handleBlockDeposit_ai}
                                onPrint={setShowDepositCard_ai}
                                onExportJSON={handleExportJSON_ai}
                                onExportCSV={handleExportCSV_ai}
                                onImportJSON={handleImportJSON_ai}
                            />
                        )}
                    </div>
                </div>
                {editingDeposit_ai !== null && (
                    <DepositFormModal_ai 
                        deposit={editingDeposit_ai}
                        user={user_ai}
                        theme={theme_ai}
                        onSave={handleSaveDeposit_ai}
                        onClose={() => setEditingDeposit_ai(null)}
                        existingCodes={deposits_ai.filter(d => d.id !== editingDeposit_ai?.id).map(d => d.code).filter(Boolean)}
                    />
                )}
                {showDepositCard_ai && (
                    <DepositCard_ai 
                        deposit={showDepositCard_ai}
                        theme={theme_ai}
                        onClose={() => setShowDepositCard_ai(null)}
                    />
                )}
            </div>
        </div>
    );
}