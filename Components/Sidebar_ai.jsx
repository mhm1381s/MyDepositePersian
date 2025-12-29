function Sidebar_ai({ collapsed, onToggle, currentPage, onNavigate, theme }) {
  const menuItems_ai = [
    { id: 'dashboard', label: 'داشبورد', icon: 'dashboard' },
    { id: 'deposits', label: 'سپرده‌ها', icon: 'account_balance' }
  ];

  const isCollapsed = !!collapsed;
  const handleToggle = typeof onToggle === 'function' ? onToggle : () => {};
  const handleNavigate = typeof onNavigate === 'function' ? onNavigate : () => {};

  return (
    <div className={`sidebar_ai ${isCollapsed ? 'collapsed_ai' : ''}`}>
      <div className="sidebar-header_ai">
        {!isCollapsed && <h2>سامانه مالی</h2>}
        <button onClick={handleToggle} className="toggle-btn_ai">
          <MIcon name={isCollapsed ? 'chevron_left' : 'chevron_right'} />
        </button>
      </div>
      <nav className="sidebar-nav_ai">
        {menuItems_ai.map(item => (
          <button
            key={item.id}
            className={`nav-item_ai ${currentPage === item.id ? 'active_ai' : ''}`}
            onClick={() => handleNavigate(item.id)}
            title={isCollapsed ? item.label : ''}
          >
            <MIcon name={item.icon} />
            {!isCollapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}
