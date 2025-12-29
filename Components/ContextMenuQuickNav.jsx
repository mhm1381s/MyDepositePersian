(function() {
  const MENU_CONFIG = {
    width: 320,
    maxHeight: 520,
    margin: 8
  };
  const MENU_SECTIONS = [
    {
      title: 'صفحات اصلی',
      items: [
        { path: '/', icon: 'space_dashboard', label: 'داشبورد سپرده‌ها', perm: 'view' },
        { path: '/deposits', icon: 'table_chart', label: 'فهرست سپرده‌ها', perm: 'view' },
        { path: '/deposits/new', icon: 'note_add', label: 'ثبت سپرده جدید', perm: 'create' },
        { path: '/vouchers', icon: 'receipt_long', label: 'فهرست اسناد', perm: 'view' },
        { path: '/vouchers/new', icon: 'post_add', label: 'ثبت سند جدید', perm: 'approve' }
      ]
    },
    {
      title: 'گزارش و خزانه',
      items: [
        { path: '/reports', icon: 'insights', label: 'مرکز گزارش‌ها', perm: 'view' },
        { path: '/reports/aging', icon: 'schedule', label: 'گزارش سنی سپرده‌ها', perm: 'view' },
        { path: '/reports/logbook', icon: 'article', label: 'دفتر وقایع', perm: 'view' },
        { path: '/reconcile', icon: 'balance', label: 'آشتی دوره', perm: 'view' },
        { path: '/treasury', icon: 'account_balance_wallet', label: 'صف خزانه', perm: 'treasury' },
        { path: '/refund', icon: 'assignment_return', label: 'ویزارد استرداد', perm: 'view' }
      ]
    },
    {
      title: 'سامانه و نامه‌ها',
      items: [
        { path: '/letters', icon: 'outgoing_mail', label: 'ارسال نامه مالی', perm: 'view' },
        { path: '/audit', icon: 'history', label: 'ثبت وقایع', perm: 'audit' },
        { path: '/admin', icon: 'settings', label: 'تنظیمات سامانه', perm: '*' }
      ]
    }
  ];
  function ContextMenuQuickNav() {
    const [appState, setAppState] = React.useState(Store.getState());
    const [menu, setMenu] = React.useState({ x: 0, y: 0, visible: false });
    const menuRef = React.useRef(null);
    React.useEffect(() => {
      return Store.subscribe(setAppState);
    }, []);
    React.useEffect(() => {
      function handleContextMenu(e) {
        if (e.target.closest && e.target.closest('.disable-quick-menu')) {
          return;
        }
        e.preventDefault();
        const position = calculateMenuPosition(e.clientX, e.clientY);
        setMenu({ ...position, visible: true });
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
      function closeMenu() {
        setMenu(prev => prev.visible ? { ...prev, visible: false } : prev);
      }
      window.addEventListener('contextmenu', handleContextMenu);
      window.addEventListener('click', handleClickOutside);
      window.addEventListener('keydown', handleEscape);
      window.addEventListener('resize', closeMenu);
      return () => {
        window.removeEventListener('contextmenu', handleContextMenu);
        window.removeEventListener('click', handleClickOutside);
        window.removeEventListener('keydown', handleEscape);
        window.removeEventListener('resize', closeMenu);
      };
    }, []);
    function calculateMenuPosition(clientX, clientY) {
      const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
      const vh = window.innerHeight || document.documentElement.clientHeight || 768;
      const panelWidth = MENU_CONFIG.width;
      const panelHeight = Math.min(MENU_CONFIG.maxHeight, vh - MENU_CONFIG.margin * 2);
      let x = clientX;
      let y = clientY;
      if (x + panelWidth > vw - MENU_CONFIG.margin) {
        x = vw - panelWidth - MENU_CONFIG.margin;
      }
      if (x < MENU_CONFIG.margin) {
        x = MENU_CONFIG.margin;
      }
      if (y + panelHeight > vh - MENU_CONFIG.margin) {
        y = vh - panelHeight - MENU_CONFIG.margin;
      }
      if (y < MENU_CONFIG.margin) {
        y = MENU_CONFIG.margin;
      }
      return { x, y };
    }
    function handleNavigate(path) {
      setMenu(prev => ({ ...prev, visible: false }));
      Router.go(path);
    }
    function handleLogout() {
      setMenu(prev => ({ ...prev, visible: false }));
      if (appState.auth && appState.auth.user) {
        Store.logout();
      }
      Router.go('/login');
    }
    function handleClose() {
      setMenu(prev => ({ ...prev, visible: false }));
    }
    function hasPermission(perm) {
      const user = appState.auth && appState.auth.user;
      if (!user) return false;
      if (user.role === 'admin') return true;
      return Store.can(perm);
    }
    if (!menu.visible) return null;
    const user = appState.auth && appState.auth.user;
    const roleLabel = user ? Util.tRole(user.role) : 'کاربر مهمان';
    const initials = (user && user.name && user.name.trim().slice(0, 2).toUpperCase()) || 'GU';
    return React.createElement(
      'div',
      {
        className: 'cqm-backdrop',
        onContextMenu: e => e.preventDefault()
      },
      React.createElement(
        'div',
        {
          ref: menuRef,
          className: 'cqm-panel',
          style: { top: menu.y + 'px', left: menu.x + 'px' },
          onClick: e => e.stopPropagation()
        },
        React.createElement(
          'header',
          { className: 'cqm-header' },
          React.createElement(
            'div',
            { className: 'cqm-user-avatar' },
            initials
          ),
          React.createElement(
            'div',
            { className: 'cqm-user-info' },
            React.createElement(
              'div',
              { className: 'cqm-user-name' },
              user && user.name ? user.name : 'بدون نام'
            ),
            React.createElement(
              'div',
              { className: 'cqm-user-role' },
              roleLabel
            )
          ),
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'cqm-close',
              onClick: handleClose,
              'aria-label': 'بستن منو'
            },
            React.createElement(
              'span',
              { className: 'material-symbols-outlined' },
              'close'
            )
          )
        ),
        React.createElement(
          'div',
          { className: 'cqm-body' },
          React.createElement(
            'div',
            { className: 'cqm-scroll overflow-y-auto max-h-[400px]' },
            MENU_SECTIONS.map((section, sectionIndex) => {
              const visibleItems = section.items.filter(item => hasPermission(item.perm));
              if (visibleItems.length === 0) return null;
              return React.createElement(
                'section',
                { key: sectionIndex, className: 'cqm-group' },
                React.createElement(
                  'div',
                  { className: 'cqm-group-title' },
                  section.title
                ),
                visibleItems.map(item => {
                  return React.createElement(
                    'button',
                    {
                      key: item.path,
                      type: 'button',
                      className: 'cqm-item w-full text-left',
                      onClick: () => handleNavigate(item.path),
                      'aria-label': item.label
                    },
                    React.createElement(
                      'span',
                      { className: 'cqm-item-icon material-symbols-outlined' },
                      item.icon
                    ),
                    React.createElement(
                      'span',
                      { className: 'cqm-item-label' },
                      item.label
                    ),
                    React.createElement(
                      'span',
                      { className: 'cqm-item-chevron material-symbols-outlined' },
                      'chevron_left'
                    )
                  );
                })
              );
            })
          )
        ),
        React.createElement(
          'footer',
          { className: 'cqm-footer' },
          React.createElement(
            'button',
            {
              type: 'button',
              className: 'cqm-logout',
              onClick: handleLogout,
              'aria-label': user ? 'خروج از حساب' : 'ورود به سامانه'
            },
            React.createElement(
              'span',
              { className: 'material-symbols-outlined' },
              appState.auth && appState.auth.user ? 'logout' : 'login'
            ),
            React.createElement(
              'span',
              null,
              appState.auth && appState.auth.user ? 'خروج / تغییر نقش' : 'ورود / انتخاب نقش'
            )
          ),
          React.createElement(
            'div',
            { className: 'cqm-footer-hint' },
            'منوی سریع نقش‌محور — برای دسترسی سریع، در هر نقطه صفحه راست‌کلیک کنید'
          )
        )
      )
    );
  }
  window.ContextMenuQuickNav = ContextMenuQuickNav;
})();