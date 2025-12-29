(function(){
  function ContextMenuQuickNav_ai(){
    const [state,setState]=React.useState(Store.getState());
    const [menu,setMenu]=React.useState({x:0,y:0,visible:false});
    React.useEffect(function(){return Store.subscribe(setState);},[]);
    React.useEffect(function(){
      function handleContext(e){
        if(e.target.closest&&e.target.closest('.disable-quick-menu'))return;
        e.preventDefault();
        var vw=window.innerWidth||document.documentElement.clientWidth||1024;
        var vh=window.innerHeight||document.documentElement.clientHeight||768;
        var panelW=320;var panelH=Math.min(520,vh-16);
        var x=e.clientX;var y=e.clientY;
        if(x+panelW>vw-8)x=vw-panelW-8;
        if(y+panelH>vh-8)y=vh-panelH-8;
        if(x<8)x=8;if(y<8)y=8;
        setMenu({x:x,y:y,visible:true});
      }
      function close(){setMenu(function(m){return m.visible?{x:m.x,y:m.y,visible:false}:m;});}
      window.addEventListener('contextmenu',handleContext);
      window.addEventListener('click',close);
      window.addEventListener('resize',close);
      return function(){
        window.removeEventListener('contextmenu',handleContext);
        window.removeEventListener('click',close);
        window.removeEventListener('resize',close);
      };
    },[]);
    if(!menu.visible)return null;
    var s=state;var user=s.auth&&s.auth.user;function can(perm){if(!user)return false;if(user.role==='admin')return true;return Store.can(perm);}var roleLabel=user?Util.tRole(user.role):'کاربر مهمان';var initials=(user&&user.name&&user.name.trim().slice(0,2).toUpperCase())||'GU';
    var groups=[
      {title:'صفحات اصلی',items:[{path:'/',icon:'space_dashboard',label:'داشبورد سپرده‌ها',perm:'view'},{path:'/deposits',icon:'table_chart',label:'فهرست سپرده‌ها',perm:'view'},{path:'/deposits/new',icon:'note_add',label:'ثبت سپرده جدید',perm:'create'},{path:'/vouchers',icon:'receipt_long',label:'فهرست اسناد',perm:'view'},{path:'/vouchers/new',icon:'post_add',label:'ثبت سند جدید',perm:'approve'}]},
      {title:'گزارش و خزانه',items:[{path:'/reports',icon:'insights',label:'مرکز گزارش‌ها',perm:'view'},{path:'/reports/aging',icon:'schedule',label:'گزارش سنی سپرده‌ها',perm:'view'},{path:'/reports/logbook',icon:'article',label:'دفتر وقایع',perm:'view'},{path:'/reconcile',icon:'balance',label:'آشتی دوره',perm:'view'},{path:'/treasury',icon:'account_balance_wallet',label:'صف خزانه',perm:'treasury'},{path:'/refund',icon:'assignment_return',label:'ویزارد استرداد',perm:'view'}]},
      {title:'سامانه و نامه‌ها',items:[{path:'/letters',icon:'outgoing_mail',label:'ارسال نامه مالی',perm:'view'},{path:'/audit',icon:'history',label:'ثبت وقایع',perm:'audit'},{path:'/admin',icon:'settings',label:'تنظیمات سامانه',perm:'*'}]}
    ];
    function go(path){setMenu(function(m){return{x:m.x,y:m.y,visible:false};});Router.go(path);}function handleLogout(){setMenu(function(m){return{x:m.x,y:m.y,visible:false};});if(state.auth&&state.auth.user){Store.logout();}Router.go('/login');}
    return React.createElement(
      'div',
      {className:'cqm-backdrop_ai',onContextMenu:function(e){e.preventDefault();}},
      React.createElement(
        'div',
        {className:'cqm-panel_ai',style:{top:menu.y+'px',left:menu.x+'px'}},
        React.createElement(
          'header',
          {className:'cqm-header_ai'},
          React.createElement('div',{className:'cqm-user-avatar_ai'},initials),
          React.createElement(
            'div',
            {className:'cqm-user-info_ai'},
            React.createElement('div',{className:'cqm-user-name_ai'},user&&user.name?user.name:'بدون نام'),
            React.createElement('div',{className:'cqm-user-role_ai'},roleLabel)
          ),
          React.createElement(
            'button',
            {type:'button',className:'cqm-close_ai',onClick:function(){setMenu(function(m){return{x:m.x,y:m.y,visible:false};});}},
            React.createElement('span',{className:'material-symbols-outlined'},'close')
          )
        ),
        React.createElement(
          'div',
          {className:'cqm-body_ai'},
          React.createElement(
            'div',
            {className:'cqm-scroll_ai overflow-y-auto max-h-[400px]'},
            groups.map(function(g,gi){
              return React.createElement(
                'section',
                {key:gi,className:'cqm-group_ai'},
                React.createElement('div',{className:'cqm-group-title_ai'},g.title),
                g.items.filter(function(it){return can(it.perm);}).map(function(it){
                  return React.createElement(
                    'button',
                    {key:it.path,type:'button',className:'cqm-item_ai w-full text-left',onClick:function(){go(it.path);}},
                    React.createElement('span',{className:'cqm-item-icon_ai material-symbols-outlined'},it.icon),
                    React.createElement('span',{className:'cqm-item-label_ai'},it.label),
                    React.createElement('span',{className:'cqm-item-chevron_ai material-symbols-outlined'},'chevron_left')
                  );
                })
              );
            })
          )
        ),
        React.createElement(
          'footer',
          {className:'cqm-footer_ai'},
          React.createElement(
            'button',
            {type:'button',className:'cqm-logout_ai',onClick:handleLogout},
            React.createElement('span',{className:'material-symbols-outlined'},state.auth&&state.auth.user?'logout':'login'),
            React.createElement('span',null,state.auth&&state.auth.user?'خروج / تغییر نقش':'ورود / انتخاب نقش')
          ),
          React.createElement('div',{className:'cqm-footer-hint_ai'},'منوی سریع نقش‌محور — برای دسترسی سریع، در هر نقطه صفحه راست‌کلیک کنید')
        )
      )
    );
  }
  window.ContextMenuQuickNav_ai=ContextMenuQuickNav_ai;
})();