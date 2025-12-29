function generateId_ai() {
    return `dep_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
function loadDeposits_ai() {
    try {
        const stored = localStorage.getItem('cde_s_1_deposits');
        if (stored) {
            return JSON.parse(stored);
        }
        return getSeedData_ai();
    } catch {
        return getSeedData_ai();
    }
}
function saveDeposits_ai(deposits) {
    try {
        localStorage.setItem('cde_s_1_deposits', JSON.stringify(deposits));
    } catch (e) {
        console.error('Error saving deposits:', e);
    }
}
function getSeedData_ai() {
    return [
        {
            id: generateId_ai(),
            code: '1001',
            title: 'سپرده ستاد مرکزی',
            type: 'سپرده جاری',
            orgLevel: 'ستاد',
            unitName: 'ستاد مرکزی تهران',
            openDateSh: '1403/01/15',
            closeDateSh: null,
            status: 'فعال',
            blockedAmount: 0,
            category: 'cost',
            openingBalance: 50000000,
            currentBalance: 50000000,
            notes: 'حساب جاری عملیاتی ستاد',
            audit: [
                { t: '1403/01/15 10:30', by: 'admin', msg: 'ایجاد سپرده' }
            ]
        },
        {
            id: generateId_ai(),
            code: '2001',
            title: 'سپرده استان تهران',
            type: 'ودیعه',
            orgLevel: 'استان',
            unitName: 'استان تهران',
            openDateSh: '1403/02/01',
            closeDateSh: null,
            status: 'مسدود',
            blockedAmount: 5000000,
            category: 'capital',
            openingBalance: 20000000,
            currentBalance: 15000000,
            notes: 'سپرده سرمایه‌ای استان',
            audit: [
                { t: '1403/02/01 09:00', by: 'admin', msg: 'ایجاد سپرده' },
                { t: '1403/03/10 14:20', by: 'accountant1', msg: 'مسدودسازی با مبلغ 5000000' }
            ]
        },
        {
            id: generateId_ai(),
            code: '3001',
            title: 'سپرده منطقه 5',
            type: 'امانی',
            orgLevel: 'منطقه',
            unitName: 'منطقه 5 تهران',
            openDateSh: '1402/11/20',
            closeDateSh: '1403/04/01',
            status: 'مختومه',
            blockedAmount: 0,
            category: 'cost',
            openingBalance: 10000000,
            currentBalance: 10000000,
            notes: 'حساب امانی منطقه - مختومه شده',
            audit: [
                { t: '1402/11/20 11:15', by: 'operator1', msg: 'ایجاد سپرده' },
                { t: '1403/04/01 16:45', by: 'supervisor1', msg: 'بستن سپرده' }
            ]
        }
    ];
}
function getDepositStyles_ai(theme) {
    const isDark = theme === 'dark';
    return `
    .app-wrapper_ai {
      font-family: 'Vazirmatn', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      min-height: 100vh;
      display: flex;
      background: var(--bg);
      color: var(--text);
    }

    .sidebar_ai {
      position: fixed;
      inset-block: 0;
      right: 0;
      width: 240px;
      background: var(--surface);
      border-left: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 1rem 0.75rem;
      gap: 0.75rem;
    }

    .sidebar_ai.collapsed_ai {
      width: 72px;
    }

    .sidebar-header_ai {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-inline: 0.5rem;
      padding-block: 0.5rem;
    }

    .sidebar-header_ai h2 {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text);
    }

    .nav-item_ai {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      border-radius: 0.75rem;
      font-size: 0.85rem;
      color: var(--muted);
      border: 1px solid transparent;
      background: transparent;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      width: 100%;
      text-align: right;
    }

    .nav-item_ai:hover {
      background: rgba(148, 163, 184, 0.08);
      color: var(--text);
    }

    .nav-item_ai.active_ai {
      background: rgba(59, 130, 246, 0.08);
      border-color: rgba(59, 130, 246, 0.35);
      color: #1d4ed8;
    }

    .collapsed_ai .nav-item_ai span {
      display: none;
    }

    .main-content_ai {
      flex: 1;
      margin-right: 240px;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: var(--bg);
    }

    .main-content_ai.sidebar-collapsed_ai {
      margin-right: 72px;
    }

    .topbar_ai {
      position: sticky;
      top: 0;
      z-index: 10;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0.75rem 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .breadcrumb_ai h3 {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--text);
    }

    .topbar-actions_ai {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .icon-btn_ai {
      width: 38px;
      height: 38px;
      border-radius: 0.75rem;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .icon-btn_ai:hover {
      background: rgba(148, 163, 184, 0.12);
      color: var(--text);
    }

    .profile-btn_ai {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.35rem 0.75rem;
      border-radius: 0.9rem;
      border: 1px solid var(--border);
      background: var(--surface);
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .profile-btn_ai:hover {
      background: rgba(148, 163, 184, 0.08);
      border-color: rgba(148, 163, 184, 0.8);
    }

    .avatar_ai {
      width: 32px;
      height: 32px;
      border-radius: 999px;
      background: rgba(59, 130, 246, 0.12);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #1d4ed8;
      font-weight: 700;
      font-size: 0.85rem;
    }

    .page-content_ai {
      flex: 1;
      padding: 1.25rem 1.5rem;
      overflow-y: auto;
    }

    .dashboard_ai,
    .deposits-page_ai {
      max-width: 1360px;
      margin-inline: auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .stats-grid_ai {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }

    .stat-card_ai {
      border-radius: 1rem;
      border: 1px solid var(--border);
      background: var(--card);
      padding: 1rem 1.25rem;
      box-shadow: var(--shadow-soft);
    }

    .stat-header_ai {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      gap: 0.75rem;
    }

    .stat-value_ai {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text);
    }

    .stat-value_ai small {
      font-size: 0.8rem;
      color: var(--muted);
    }

    .page-header_ai {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .header-actions_ai {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .btn-primary_ai {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      border-radius: 0.75rem;
      padding: 0.45rem 1.1rem;
      border: none;
      background: var(--primary-600);
      color: #fff;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--shadow-soft);
      transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.1s ease;
    }

    .btn-primary_ai:hover {
      background: var(--primary-700);
      transform: translateY(-1px);
    }

    .btn-outline_ai {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      border-radius: 0.75rem;
      padding: 0.4rem 1rem;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }

    .btn-outline_ai:hover {
      background: rgba(148, 163, 184, 0.08);
      border-color: rgba(148, 163, 184, 0.9);
    }

    .filters-bar_ai {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .filter-input_ai,
    .filter-select_ai {
      min-width: 190px;
      padding: 0.45rem 0.75rem;
      border-radius: 0.75rem;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 0.85rem;
    }

    .filter-input_ai:focus,
    .filter-select_ai:focus {
      outline: none;
      box-shadow: 0 0 0 2px var(--ring);
      border-color: transparent;
    }

    .table-container_ai {
      border-radius: 1rem;
      border: 1px solid var(--border);
      background: var(--card);
      box-shadow: var(--shadow-soft);
      overflow: hidden;
    }

    .deposits-table_ai {
      width: 100%;
      border-collapse: collapse;
    }

    .deposits-table_ai thead {
      background: rgba(148, 163, 184, 0.12);
    }

    .deposits-table_ai th,
    .deposits-table_ai td {
      padding: 0.6rem 0.9rem;
      text-align: right;
      font-size: 0.85rem;
      vertical-align: middle;
    }

    .deposits-table_ai th {
      font-weight: 600;
      color: var(--muted);
      border-bottom: 1px solid var(--border);
    }

    .deposits-table_ai tbody tr {
      border-top: 1px solid rgba(148, 163, 184, 0.25);
    }

    .deposits-table_ai tbody tr:nth-child(even) {
      background: rgba(148, 163, 184, 0.04);
    }

    .deposits-table_ai tbody tr:hover {
      background: rgba(148, 163, 184, 0.08);
    }

    .badge_ai {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
    }

    .badge-success_ai {
      background: rgba(34, 197, 94, 0.12);
      color: #16a34a;
    }

    .badge-warning_ai {
      background: rgba(234, 179, 8, 0.12);
      color: #ca8a04;
    }

    .badge-secondary_ai {
      background: rgba(148, 163, 184, 0.12);
      color: #6b7280;
    }

    .action-btns_ai {
      display: flex;
      gap: 0.35rem;
      justify-content: flex-end;
    }

    .btn-icon_ai {
      width: 30px;
      height: 30px;
      border-radius: 0.6rem;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--muted);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 1rem;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .btn-icon_ai:hover {
      background: rgba(148, 163, 184, 0.12);
      color: var(--text);
    }

    .modal-overlay_ai {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 50;
    }

    .modal-content_ai {
      width: 100%;
      max-width: 760px;
      max-height: 90vh;
      overflow-y: auto;
      border-radius: 1rem;
      border: 1px solid var(--border);
      background: var(--surface);
      box-shadow: var(--shadow-soft);
    }

    .modal-header_ai {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.85rem 1.25rem;
      border-bottom: 1px solid var(--border);
    }

    .modal-header_ai h3 {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text);
    }

    .btn-close_ai {
      width: 32px;
      height: 32px;
      border-radius: 999px;
      border: none;
      background: transparent;
      color: var(--muted);
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }

    .btn-close_ai:hover {
      background: rgba(148, 163, 184, 0.12);
      color: var(--text);
    }

    .deposit-form_ai {
      padding: 1rem 1.25rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .form-row_ai {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
    }

    .form-group_ai {
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
    }

    .form-group_ai label {
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--muted);
    }

    .form-group_ai input,
    .form-group_ai select,
    .form-group_ai textarea {
      border-radius: 0.75rem;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      padding: 0.45rem 0.75rem;
      font-size: 0.85rem;
    }

    .form-group_ai input:focus,
    .form-group_ai select:focus,
    .form-group_ai textarea:focus {
      outline: none;
      box-shadow: 0 0 0 2px var(--ring);
      border-color: transparent;
    }

    .error_ai {
      font-size: 0.78rem;
      color: #ef4444;
      margin-top: 0.1rem;
    }

    .form-actions_ai {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      padding-top: 0.75rem;
      margin-top: 0.75rem;
      border-top: 1px solid var(--border);
    }

    .audit-trail_ai {
      padding: 0.75rem 1.25rem 1rem;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .audit-trail_ai h4 {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--text);
    }

    .audit-trail_ai ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 0;
      margin: 0;
    }

    .audit-trail_ai li {
      padding: 0.4rem 0.75rem;
      border-radius: 0.6rem;
      background: rgba(148, 163, 184, 0.08);
      font-size: 0.8rem;
      color: var(--muted);
    }

    .login-gate_ai {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
      background: var(--bg);
    }

    .login-card_ai {
      width: 100%;
      max-width: 420px;
      border-radius: 1.25rem;
      border: 1px solid var(--border);
      background: var(--surface);
      box-shadow: var(--shadow-soft);
      padding: 2rem 2.25rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .login-header_ai {
      text-align: center;
    }

    .login-header_ai h1 {
      font-size: 1.4rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
      color: var(--text);
    }

    .login-header_ai p {
      font-size: 0.85rem;
      color: var(--muted);
    }

    .btn-login_ai {
      width: 100%;
      height: 44px;
      border-radius: 0.9rem;
      border: none;
      background: var(--primary-600);
      color: #fff;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: var(--shadow-soft);
      transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.1s ease;
    }

    .btn-login_ai:hover {
      background: var(--primary-700);
      transform: translateY(-1px);
    }

    .print-modal_ai {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.9);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      gap: 0.75rem;
      z-index: 60;
    }

    .print-actions_ai {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }

    .deposit-card_ai {
      width: 100%;
      max-width: 780px;
      border-radius: 1rem;
      background: #ffffff;
      color: #0f172a;
      padding: 2rem 2.25rem;
    }

    .card-header_ai {
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 1rem;
      margin-bottom: 1rem;
      text-align: center;
    }

    .card-header_ai h2 {
      font-size: 1.25rem;
      font-weight: 700;
      margin-bottom: 0.3rem;
    }

    .card-header_ai p {
      font-size: 0.85rem;
      color: #64748b;
    }

    .info-table_ai {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }

    .info-table_ai td {
      padding: 0.5rem 0.75rem;
      border: 1px solid #e5e7eb;
    }

    .info-table_ai strong {
      font-weight: 600;
    }

    .audit-section_ai h4 {
      font-size: 0.95rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }

    .audit-section_ai ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      padding: 0;
      margin: 0;
    }

    .audit-section_ai li {
      padding: 0.4rem 0.75rem;
      border-radius: 0.6rem;
      background: #f3f4f6;
      font-size: 0.8rem;
    }

    @media print {
      .no-print_ai,
      .sidebar_ai,
      .topbar_ai,
      .print-actions_ai {
        display: none !important;
      }

      .print-modal_ai {
        position: static;
        inset: auto;
        background: #ffffff;
        padding: 0;
      }

      .deposit-card_ai {
        box-shadow: none;
        max-width: 100%;
        border-radius: 0;
        padding: 0;
      }
    }

    @media (max-width: 992px) {
      .sidebar_ai {
        position: fixed;
        transform: translateX(100%);
      }

      .main-content_ai,
      .main-content_ai.sidebar-collapsed_ai {
        margin-right: 0;
      }

      .form-row_ai {
        grid-template-columns: minmax(0, 1fr);
      }

      .page-content_ai {
        padding-inline: 1rem;
      }
    }
  `;
}
