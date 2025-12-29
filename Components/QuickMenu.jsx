function QuickMenu() {
  const [appState, setAppState] = React.useState(Store.getState());
  const [menuState, setMenuState] = React.useState({ open: false, x: 0, y: 0 });
  const menuRef = React.useRef(null);

  const MENU_DIMENSIONS = {
    width: 260,
    height: 420,
    margin: 8
  };

  const MENU_SECTIONS = [
    {
      title: 'صفحات اصلی',
      rows: [
        { icon: 'space_dashboard', label: 'داشبورد سپرده‌ها', perm: 'dashboard.view', path: '/' },
        { icon: 'table_chart', label: 'فهرست سپرده‌ها', perm: 'deposit.view', path: '/deposits' },
        { icon: 'note_add', label: 'ثبت سپرده جدید', perm: 'deposit.create', path: '/deposits/new' },
        { icon: 'receipt_long', label: 'فهرست اسناد', perm: 'voucher.view', path: '/vouchers' },
        { icon: 'post_add', label: 'ثبت سند جدید', perm: 'voucher.create', path: '/vouchers/new' }
      ]
    },
    {
      title: 'گزارش و خزانه',
      rows: [
        { icon: 'insights', label: 'گزارش‌ها', perm: 'reports.view', path: '/reports' },
        { icon: 'schedule', label: 'گزارش سنی سپرده‌ها', perm: 'reports.view', path: '/reports/aging' },
        { icon: 'article', label: 'دفتر وقایع', perm: 'reports.view', path: '/reports/logbook' },
        { icon: 'account_balance_wallet', label: 'صف خزانه', perm: 'treasury', path: '/treasury' }
      ]
    },
    {
      title: 'سایر عملیات',
      rows: [
        { icon: 'outgoing_mail', label: 'ارسال نامه مالی', perm: 'letter.view', path: '/letters' },
        { icon: 'history', label: 'ثبت وقایع سیستم', perm: 'audit.view', path: '/audit' },
        { icon: 'settings', label: 'تنظیمات سامانه', perm: 'settings.manage', path: '/admin' }
      ]
    }
  ];

  React.useEffect(() => {
    return Store.subscribe(setAppState);
  }, []);

  React.useEffect(() => {
    function closeMenu() {
      setMenuState(prev => prev.open ? { ...prev, open: false } : prev);
    }

    function handleContextMenu(e) {
      try {
        const path = e.composedPath ? e.composedPath() : [];
        for (let i = 0; i < path.length; i++) {
          const el = path[i];
          if (el && el.getAttribute && el.getAttribute('data-no-quickmenu') === 'true') {
            return;
          }
        }
      } catch (error) {
      }
      e.preventDefault();
      const position = calculatePosition(e.clientX, e.clientY);
      setMenuState({ open: true, ...position });
    }

    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        closeMenu();
      }
    }

    function handleEscape(e) {
      if (e.key === 'Escape') {
        closeMenu();
      }
    }

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', closeMenu);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', closeMenu);
    };
  }, []);

  function calculatePosition(clientX, clientY) {
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const { width, height, margin } = MENU_DIMENSIONS;
    let x = clientX;
    let y = clientY;

    if (x + width + margin > vw) {
      x = Math.max(margin, vw - width - margin);
    }
    if (y + height + margin > vh) {
      y = Math.max(margin, vh - height - margin);
    }

    return { x, y };
  }

  function hasPermission(perm) {
    const user = appState?.auth?.user;
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (!perm) return false;
    if (typeof Store.can === 'function') return Store.can(perm);
    if (typeof Store.hasPermission === 'function') return Store.hasPermission(perm);
    return false;
  }

  function handleNavigate(path) {
    setMenuState(prev => ({ ...prev, open: false }));
    Router.go(path);
  }

  function toggleTheme() {
    const currentTheme = appState?.ui?.theme;
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    Store.set({ ui: { theme: nextTheme } });
    try {
      window.dispatchEvent(new CustomEvent('cde_theme_changed', { 
        detail: { theme: nextTheme } 
      }));
    } catch (error) {
      console.error('Theme change event failed:', error);
    }
  }

  function handleLogout() {
    setMenuState(prev => ({ ...prev, open: false }));
    const user = appState?.auth?.user;
    if (user) {
      Store.logout();
    }
    Router.go('/login');
  }

  if (!menuState.open) return null;

  const user = appState?.auth?.user;
  const theme = appState?.ui?.theme;
  const userName = user ? user.name : 'کاربر مهمان';
  const userRole = user ? Util.tRole(user.role) : 'برای دسترسی کامل وارد شوید';
  const userInitials = user ? (user.name || '؟').toString().slice(0, 2) : '؟';

  return ReactDOM.createPortal(
    React.createElement(
      'div',
      { 
        className: 'fixed inset-0 z-[9999] pointer-events-none',
        'aria-label': 'منوی سریع دسترسی'
      },
      React.createElement(
        'div',
        {
          ref: menuRef,
          className: 'absolute pointer-events-auto select-none',
          style: { top: menuState.y + 'px', left: menuState.x + 'px' },
          onClick: e => e.stopPropagation(),
          role: 'menu',
          'aria-orientation': 'vertical'
        },
        React.createElement(
          'div',
          { className: 'qm-container' },
          React.createElement(
            'div',
            { className: 'qm-header' },
            React.createElement(
              'div',
              { className: 'flex items-center gap-2' },
              React.createElement(
                'div',
                { className: 'qm-avatar' },
                userInitials
              ),
              React.createElement(
                'div',
                { className: 'flex flex-col' },
                React.createElement(
                  'span',
                  { className: 'text-xs font-semibold truncate' },
                  userName
                ),
                React.createElement(
                  'span',
                  { className: 'text-[11px] opacity-80' },
                  userRole
                )
              )
            ),
            React.createElement(
              'button',
              {
                type: 'button',
                onClick: toggleTheme,
                className: 'qm-theme-toggle',
                'aria-label': 'تغییر تم'
              },
              React.createElement(
                'span',
                { className: 'material-symbols-outlined text-[18px]' },
                theme === 'dark' ? 'light_mode' : 'dark_mode'
              )
            )
          ),
          React.createElement(
            'div',
            { className: 'qm-body overflow-y-auto max-h-[300px]' },
            MENU_SECTIONS.map((section, idx) => {
              const visibleRows = section.rows.filter(row => !row.perm || hasPermission(row.perm));
              if (visibleRows.length === 0) return null;
              return React.createElement(
                'div',
                { key: idx, className: 'qm-section' },
                React.createElement(
                  'div',
                  { className: 'qm-section-title' },
                  section.title
                ),
                visibleRows.map(row => {
                  return React.createElement(
                    'button',
                    {
                      key: row.path,
                      type: 'button',
                      onClick: () => handleNavigate(row.path),
                      className: 'qm-item w-full text-left',
                      role: 'menuitem',
                      'aria-label': row.label
                    },
                    React.createElement(
                      'div',
                      { className: 'flex items-center gap-2' },
                      React.createElement(
                        'span',
                        { className: 'qm-item-icon-wrapper' },
                        React.createElement(
                          'span',
                          { className: 'material-symbols-outlined text-[18px]' },
                          row.icon
                        )
                      ),
                      React.createElement(
                        'span',
                        { className: 'truncate' },
                        row.label
                      )
                    ),
                    React.createElement(
                      'span',
                      { className: 'material-symbols-outlined text-[16px] text-gray-400 rtl:rotate-180' },
                      'chevron_left'
                    )
                  );
                })
              );
            })
          ),
          React.createElement(
            'div',
            { className: 'qm-footer' },
            React.createElement(
              'button',
              {
                type: 'button',
                onClick: handleLogout,
                className: 'qm-logout-btn',
                'aria-label': user ? 'خروج از حساب' : 'ورود به سامانه'
              },
              React.createElement(
                'span',
                { className: 'material-symbols-outlined text-[18px]' },
                user ? 'logout' : 'login'
              ),
              React.createElement(
                'span',
                null,
                user ? 'خروج / تغییر نقش' : 'ورود به سامانه'
              )
            ),
            React.createElement(
              'span',
              { className: 'qm-hint' },
              null
            )
          )
        )
      )
    ),
    document.body
  );
}
