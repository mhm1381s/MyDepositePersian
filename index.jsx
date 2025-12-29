function Guard({children}){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const path = Router.parse().path;
  const isPublic = path==='/login';
  if(!s.auth.user && !isPublic){ location.hash = '/login'; }
  return children;
}

function AccessDenied(){
  return (
    <div className="max-w-xl mx-auto mt-10 p-6 rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-right">
      <div className="flex items-center gap-2 mb-2">
        <span className="material-symbols-outlined text-red-600 dark:text-red-400">block</span>
        <h2 className="font-semibold text-red-800 dark:text-red-200">عدم دسترسی</h2>
      </div>
      <p className="text-sm text-red-800/90 dark:text-red-100/90">
        شما مجوز مشاهده این بخش را ندارید. در صورت نیاز، با مدیر سامانه تماس بگیرید.
      </p>
    </div>
  );
}

function RouteView(){
  const [, setTick] = React.useState(0);
  React.useEffect(()=>{ const fn=()=>setTick(x=>x+1); window.addEventListener('routechange',fn); return ()=>window.removeEventListener('routechange',fn); },[]);
  const {path} = Router.parse();
  const state = Store.getState();
  const user = state.auth.user;

  function requirePerm(perm, component){
    if(!user) return <AccessDenied/>;
    if(typeof Store.can === 'function'){
      return Store.can(perm) ? component : <AccessDenied/>;
    }
    if(typeof Store.hasPermission === 'function'){
      return Store.hasPermission(perm) ? component : <AccessDenied/>;
    }
    return component;
  }

  if(path==='/login') return <LoginPage/>;

  return (
    <div className="flex">
      <Sidebar/>
      <main className="flex-1 min-h-[calc(100vh-56px)] p-2">
        {path==='/' && requirePerm('dashboard.view', <Home/>)}
        {path==='/deposits' && requirePerm('deposit.view', <DepositsList/>)}
        {path==='/letters' && requirePerm('letter.view', <Letters/>)}
        {path==='/deposits/new' && requirePerm('deposit.create', <DepositWizard/>)}
        {path==='/deposits/view' && requirePerm('deposit.view', <DepositView/>)}
        {path==='/vouchers' && requirePerm('voucher.view', <VouchersList/>)}
        {path==='/vouchers/new' && requirePerm('voucher.create', <VoucherForm/>)}
        {path==='/reports' && requirePerm('reports.view', <ReportsPage/>)}
        {path==='/reports/aging' && requirePerm('reports.view', <AgingReport/>)}
        {path==='/reports/logbook' && requirePerm('reports.view', <Logbook/>)}
        {path==='/reports/cost' && requirePerm('reports.view', <CostDepositsReport/>)}
        {path==='/reports/capital' && requirePerm('reports.view', <CapitalDepositsReport/>)}
        {path==='/reconcile' && requirePerm('reports.view', <Reconciliation/>)}
        {path==='/audit' && requirePerm('audit.view', <AuditLog/>)}
        {path==='/admin' && requirePerm('settings.manage', <AdminPage/>)}
      </main>
    </div>
  );
}

function Appseporde(){
  React.useEffect(()=>{ document.documentElement.dir='rtl'; },[]);
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  React.useEffect(()=>{ 
    document.documentElement.classList.toggle('dark', s.ui.theme==='dark'); 
    try{ window.dispatchEvent(new CustomEvent('cde_theme_changed',{detail:{theme:s.ui.theme}})); }catch(_){ } 
  },[s.ui.theme]);
  React.useEffect(()=>{
    const fontSize = s.ui.fontSize || 'medium';
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px',
      xlarge: '20px'
    };
    document.documentElement.style.fontSize = fontSizeMap[fontSize] || fontSizeMap.medium;
  }, [s.ui.fontSize]);
  return (
    <div className={s.ui.sidebar? 'sidebar-open' : 'sidebar-closed'}>
      <Topbar/>
      <Guard>
        <RouteView/>
      </Guard>
    </div>
  );
}

export default Appseporde;
