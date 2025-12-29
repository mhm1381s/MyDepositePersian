function Topbar(){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);

  const ui = s.ui || {};
  const auth = s.auth || {};
  const user = auth.user;
  const currentTheme = ui.theme === 'dark' ? 'dark' : 'light';

  const handleToggleSidebar = () => {
    Store.set({ ui: { ...ui, sidebar: !ui.sidebar } });
  };

  const handleToggleTheme = () => {
    const next = currentTheme === 'dark' ? 'light' : 'dark';
    Store.set({ ui: { ...ui, theme: next } });
    try {
      window.dispatchEvent(new CustomEvent('cde_theme_changed', { detail: { theme: next } }));
    } catch (_){ }
  };

  const handleLogout = () => {
    Store.logout();
    Router.go('/login');
  };

  const handleLogin = () => {
    Router.go('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 backdrop-blur bg-surface/90 border-b border-base px-3 flex items-center gap-3">
        <div className="flex items-center gap-2 ms-auto order-3 md:order-1">
          <Button
            variant="ghost"
            aria-label="toggle sidebar"
            onClick={handleToggleSidebar}
          >
            <span className="material-symbols-outlined">menu</span>
          </Button>
          <span className="hidden md:inline text-lg font-bold text-white tracking-wide">سامانه سپرده</span>
        </div>
        <div className="flex-1 order-2 hidden md:flex items-center justify-center">
          <div className="w-full max-w-md h-9 opacity-0 pointer-events-none select-none" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 order-1 md:order-3">
          <TopbarClock />
          {user && <span className="text-sm text-muted">{user.name} • {Util.tRole(user.role)}</span>}
          <Button variant="ghost" onClick={handleToggleTheme}>
            <span className="material-symbols-outlined">{currentTheme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
          </Button>
          {user ? (
            <Button variant="ghost" onClick={handleLogout}>
              <span className="material-symbols-outlined">logout</span>
              خروج
            </Button>
          ):(
            <Button variant="primary" onClick={handleLogin}>
              <span className="material-symbols-outlined">login</span>
              ورود
            </Button>
          )}
        </div>
      </header>
      <QuickMenu />
    </>
  );
}
