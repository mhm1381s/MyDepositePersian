function Topbar_ai({ user, theme, onToggleTheme, onLogout, currentPage }) {
  const [showMenu_ai, setShowMenu_ai] = React.useState(false);

  const pageTitles_ai = {
    dashboard: 'داشبورد',
    deposits: 'مدیریت سپرده‌ها'
  };

  const title_ai = pageTitles_ai[currentPage] || 'داشبورد';

  const safeUser = user || {};
  const username = typeof safeUser.username === 'string' && safeUser.username.trim()
    ? safeUser.username
    : 'کاربر';
  const role = typeof safeUser.role === 'string' ? safeUser.role : '';
  const avatarInitial = username.charAt(0).toUpperCase();

  const handleToggleTheme = typeof onToggleTheme === 'function' ? onToggleTheme : () => {};
  const handleLogout = typeof onLogout === 'function' ? onLogout : () => {};
  const currentTheme = theme === 'dark' ? 'dark' : 'light';

  return (
    <div className="topbar_ai">
      <div className="breadcrumb_ai">
        <h3>{title_ai}</h3>
      </div>
      <div className="topbar-actions_ai">
        <button
          onClick={handleToggleTheme}
          className="icon-btn_ai"
          title={currentTheme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
        >
          <MIcon name={currentTheme === 'dark' ? 'light_mode' : 'dark_mode'} />
        </button>
        <div className="profile-menu_ai">
          <button
            onClick={() => setShowMenu_ai(v => !v)}
            className="profile-btn_ai"
          >
            <div className="avatar_ai">{avatarInitial}</div>
            <div className="profile-info_ai">
              <span className="username_ai">{username}</span>
              {role && <span className="role_ai">{role}</span>}
            </div>
            <MIcon name="expand_more" />
          </button>
          {showMenu_ai && (
            <div className="dropdown-menu_ai">
              <button onClick={handleLogout}>
                <MIcon name="logout" />
                <span>خروج</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
