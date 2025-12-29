function Sidebar(){
  const [s,setS]=React.useState(Store.getState());
  const collapsed = !s.ui.sidebar;

  const depositsArr = (Array.isArray(s.deposits)
    ? s.deposits
    : (s.data && Array.isArray(s.data.deposits) ? s.data.deposits : []));

  const hasCostDeposits = depositsArr.some(function(d){
    if(!d) return false;
    return d.type==='cost' || d.kind==='cost' || d.category==='cost' || d.depType==='cost' || d.type==='هزینه‌ای' || d.category==='هزینه‌ای';
  });

  const hasCapitalDeposits = depositsArr.some(function(d){
    if(!d) return false;
    return d.type==='capital' || d.kind==='capital' || d.category==='capital' || d.depType==='capital' || d.type==='سرمایه‌ای' || d.category==='سرمایه‌ای';
  });

  const [open,setOpen]=React.useState(()=>{
    const p = Router.parse().path || '/';
    return {
      general:true,
      deposits: p.startsWith('/deposits') || p==='/',
      vouchers: p.startsWith('/vouchers'),
      reports: p.startsWith('/reports') || p==='/reconcile',
      system: p.startsWith('/audit') || p.startsWith('/admin'),
      letters: p.startsWith('/letters')
    };
  });

  React.useEffect(()=>Store.subscribe(setS),[]);

  const user = s.auth.user;

  const can = (perm)=>{
    if(!user || !perm) return false;
    if(typeof Store.can === 'function') return Store.can(perm);
    if(typeof Store.hasPermission === 'function') return Store.hasPermission(perm);
    return false;
  };

  const path = Router.parse().path;

  function NavItem({it}){
    const active = path===it.path;
    return (
      <a
        key={it.path}
        href={`#${it.path}`}
        title={it.label}
        className={
          'group flex items-center ' + (collapsed? 'justify-center' : 'justify-start') + ' gap-3 rounded-xl ' + (collapsed? 'px-0 py-2' : 'px-3 py-2') + ' transition ' +
          (active
            ? 'bg-sky-500/90 dark:bg-sky-600 text-white shadow-md border border-sky-600'
            : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200 border border-transparent')
        }
        aria-current={active? 'page': undefined}
      >
        <span className="icon-glass shrink-0"><span className="material-symbols-outlined">{it.icon}</span></span>
        <span className={Util.cls('truncate text-sm', collapsed && 'hidden')}>{it.label}</span>
      </a>
    );
  }

  function Group({id, title, icon, children}){
    const isOpen = collapsed ? false : !!open[id];
    return (
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-950">
        <button
          className={Util.cls('w-full flex items-center gap-2 text-right hover:bg-gray-50 dark:hover:bg-gray-900', collapsed? 'justify-center px-0 py-2' : 'justify-between px-3 py-2')}
          onClick={()=>{ if(!collapsed) setOpen(o=>({...o, [id]: !o[id]})); }}
          aria-expanded={isOpen}
          title={title}
        >
          <div className={Util.cls('flex items-center gap-2', collapsed && 'justify-center') }>
            <span className="icon-glass"><span className="material-symbols-outlined">{icon}</span></span>
            <span className={Util.cls('font-semibold text-sm', collapsed && 'hidden')}>{title}</span>
          </div>
          {!collapsed && (
            <span className="material-symbols-outlined text-[18px] transition" style={{transform:isOpen?'rotate(180deg)':'rotate(0deg)'}}>expand_more</span>
          )}
        </button>
        {isOpen && <div className="px-2 pb-2 pt-1 flex flex-col gap-1">{children}</div>}
      </div>
    );
  }

  const reportItems = [
    { path:'/reports', label:'نمای کلی گزارش‌ها', icon:'pivot_table_chart', perm:'reports.view' },
    { path:'/reports/aging', label:'گزارش سنی سپرده‌ها', icon:'schedule', perm:'reports.view' },
    { path:'/reports/logbook', label:'دفتر وقایع', icon:'article', perm:'reports.view' },
    { path:'/reconcile', label:'آشتی دوره', icon:'balance', perm:'reports.view' }
  ];

  if(hasCostDeposits){
    reportItems.push({ path:'/reports/cost', label:'سپرده‌های هزینه‌ای', icon:'payments', perm:'reports.view' });
  }

  if(hasCapitalDeposits){
    reportItems.push({ path:'/reports/capital', label:'سپرده‌های سرمایه‌ای', icon:'savings', perm:'reports.view' });
  }

  const items = {
    general: [
      { path:'/', label:'داشبورد', icon:'space_dashboard', perm:'dashboard.view' }
    ],
    deposits: [
      { path:'/deposits', label:'فهرست سپرده‌ها', icon:'table_chart', perm:'deposit.view' },
      { path:'/deposits/new', label:'ثبت سپرده', icon:'note_add', perm:'deposit.create' }
    ],
    vouchers: [
      { path:'/vouchers', label:'فهرست اسناد', icon:'receipt_long', perm:'voucher.view' },
      { path:'/vouchers/new', label:'ثبت سند جدید', icon:'post_add', perm:'voucher.create' }
    ],
    reports: reportItems,
    system: [
      { path:'/audit', label:'ثبت وقایع', icon:'history', perm:'audit.view' },
      { path:'/admin', label:'تنظیمات سامانه', icon:'settings', perm:'settings.manage' }
    ],
    letters: [
      { path:'/letters', label:'ارسال نامه مالی', icon:'outgoing_mail', perm:'letter.view' }
    ]
  };

  const visibleGeneral = items.general.filter(it => can(it.perm));
  const visibleDeposits = items.deposits.filter(it => can(it.perm));
  const visibleVouchers = items.vouchers.filter(it => can(it.perm));
  const visibleReports = items.reports.filter(it => can(it.perm));
  const visibleSystem = items.system.filter(it => can(it.perm));
  const visibleLetters = items.letters.filter(it => {
    const u = s.auth.user;
    if(u && u.role==='reviewer') return false;
    return can(it.perm);
  });

  return (
    <aside
      className={
        Util.cls(
          'app-sidebar h-[calc(100vh-56px)] md:sticky md:top-14 md:block hidden bg-surface border-r border-base overflow-y-auto',
          collapsed ? 'w-16 px-1' : 'w-64 p-2'
        )
      }
      aria-label={collapsed? 'sidebar-collapsed' : 'sidebar-expanded'}
    >
      <nav className="flex flex-col gap-2">
        {visibleGeneral.length>0 && (
          <Group id="general" title="عمومی" icon="home">
            {visibleGeneral.map(it=> <NavItem key={it.path} it={it}/>)}
          </Group>
        )}
        {visibleDeposits.length>0 && (
          <Group id="deposits" title="سپرده‌ها" icon="account_balance">
            {visibleDeposits.map(it=> <NavItem key={it.path} it={it}/>)}
          </Group>
        )}
        {visibleVouchers.length>0 && (
          <Group id="vouchers" title="اسناد حسابداری" icon="receipt_long">
            {visibleVouchers.map(it=> <NavItem key={it.path} it={it}/>)}
          </Group>
        )}
        {visibleReports.length>0 && (
          <Group id="reports" title="گزارش‌ها" icon="insights">
            {visibleReports.map(it=> <NavItem key={it.path} it={it}/>)}
          </Group>
        )}
        {visibleSystem.length>0 && (
          <Group id="system" title="سامانه" icon="tune">
            {visibleSystem.map(it=> <NavItem key={it.path} it={it}/>)}
          </Group>
        )}
        {visibleLetters.length>0 && (
          <Group id="letters" title="ارسال نامه مالی" icon="mail">
            {visibleLetters.map(it=> <NavItem key={it.path} it={it}/>)}
          </Group>
        )}
      </nav>
    </aside>
  );
}
