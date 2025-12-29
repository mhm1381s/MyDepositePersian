(function(){
  function wait(fn){ if(window.Store) return fn(); setTimeout(()=>wait(fn),0); }
  wait(()=>{
    const S = window.Store;
    if(S._rolesExtended) return; S._rolesExtended = true;

    const ROLES_KEY = 'cde_roles';
    const CURRENT_USER_KEY = 'cde_currentUser';

    function getDefaultRoles(){
      return [
        {
          id: 1,
          name: "admin",
          label: "مدیر سیستم",
          permissions: [
            "dashboard.view",
            "roles.manage",
            "users.manage",
            "deposit.view",
            "deposit.create",
            "deposit.edit",
            "deposit.approve",
            "deposit.delete",
            "voucher.view",
            "voucher.create",
            "voucher.post",
            "voucher.delete",
            "letter.view",
            "letter.create",
            "letter.edit",
            "letter.delete",
            "reports.view",
            "reports.export",
            "audit.view",
            "settings.manage"
          ]
        },
        {
          id: 2,
          name: "operator",
          label: "اپراتور سپرده",
          permissions: [
            "dashboard.view",
            "deposit.view",
            "deposit.create",
            "deposit.edit",
            "voucher.view",
            "letter.view",
            "letter.create"
          ]
        },
        {
          id: 3,
          name: "reviewer",
          label: "بازبین",
          permissions: [
            "dashboard.view",
            "deposit.view",
            "voucher.view",
            "letter.view",
            "audit.view"
          ]
        },
        {
          id: 4,
          name: "approver",
          label: "تایید کننده",
          permissions: [
            "dashboard.view",
            "deposit.view",
            "deposit.approve",
            "voucher.view",
            "voucher.create",
            "voucher.post",
            "letter.view",
            "letter.create"
          ]
        },
        {
          id: 5,
          name: "treasury",
          label: "خزانه‌دار",
          permissions: [
            "dashboard.view",
            "deposit.view",
            "voucher.view",
            "voucher.create",
            "letter.view",
            "letter.create",
            "reports.view"
          ]
        },
        {
          id: 6,
          name: "auditor",
          label: "حسابرس",
          permissions: [
            "dashboard.view",
            "deposit.view",
            "voucher.view",
            "letter.view",
            "audit.view",
            "reports.view",
            "reports.export"
          ]
        }
      ];
    }

    function loadRoles(){
      try{
        const raw = localStorage.getItem(ROLES_KEY);
        if(raw) return JSON.parse(raw);
      }catch(e){}
      return getDefaultRoles();
    }

    function saveRoles(roles){
      try{
        localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
      }catch(e){}
    }

    function loadCurrentUser(){
      try{
        const raw = localStorage.getItem(CURRENT_USER_KEY);
        if(raw) return JSON.parse(raw);
      }catch(e){}
      return null;
    }

    function saveCurrentUser(user){
      try{
        if(user){
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        } else {
          localStorage.removeItem(CURRENT_USER_KEY);
        }
      }catch(e){}
    }

    let roles = loadRoles();
    let currentUser = loadCurrentUser();

    const legacyCan = typeof S.can === 'function' ? S.can.bind(S) : null;
    const legacyLoginAs = typeof S.loginAs === 'function' ? S.loginAs.bind(S) : null;

    function getAllRoles(){
      return roles.slice();
    }

    function getRoleById(id){
      return roles.find(r => r.id === id);
    }

    function getRoleByName(name){
      return roles.find(r => r.name === name);
    }

    function updateRolePermissions(roleId, permissions){
      const role = getRoleById(roleId);
      if(!role){
        Toast?.error?.('نقش یافت نشد');
        return false;
      }
      role.permissions = permissions.slice();
      saveRoles(roles);
      if(currentUser && currentUser.roleId === roleId){
        currentUser.permissions = permissions.slice();
        saveCurrentUser(currentUser);
        S.set({ auth: { user: currentUser } });
      }
      return true;
    }

    function setCurrentUserRole(roleName){
      const role = getRoleByName(roleName);
      if(!role){
        Toast?.error?.('نقش یافت نشد');
        return false;
      }
      currentUser = {
        id: Date.now(),
        name: role.label,
        role: role.name,
        roleId: role.id,
        permissions: role.permissions.slice()
      };
      saveCurrentUser(currentUser);
      S.set({ auth: { user: currentUser } });
      return true;
    }

    function getCurrentUser(){
      return currentUser;
    }

    function hasPermission(permission){
      if(!currentUser) return false;
      if(currentUser.role === 'admin') return true;
      return (currentUser.permissions || []).includes(permission);
    }

    function getAllPermissions(){
      return [
        { group: 'داشبورد', permissions: [
          { key: 'dashboard.view', label: 'مشاهده داشبورد' }
        ]},
        { group: 'مدیریت نقش‌ها و کاربران', permissions: [
          { key: 'roles.manage', label: 'مدیریت نقش‌ها' },
          { key: 'users.manage', label: 'مدیریت کاربران' }
        ]},
        { group: 'سپرده‌ها', permissions: [
          { key: 'deposit.view', label: 'مشاهده سپرده‌ها' },
          { key: 'deposit.create', label: 'ثبت سپرده جدید' },
          { key: 'deposit.edit', label: 'ویرایش سپرده' },
          { key: 'deposit.approve', label: 'تایید سپرده' },
          { key: 'deposit.delete', label: 'حذف سپرده' }
        ]},
        { group: 'اسناد و سند حسابداری', permissions: [
          { key: 'voucher.view', label: 'مشاهده اسناد' },
          { key: 'voucher.create', label: 'ثبت سند جدید' },
          { key: 'voucher.post', label: 'ثبت قطعی سند' },
          { key: 'voucher.delete', label: 'حذف سند' }
        ]},
        { group: 'نامه‌های اداری', permissions: [
          { key: 'letter.view', label: 'مشاهده نامه‌ها' },
          { key: 'letter.create', label: 'ارسال نامه' },
          { key: 'letter.edit', label: 'ویرایش نامه' },
          { key: 'letter.delete', label: 'حذف نامه' }
        ]},
        { group: 'گزارش‌ها', permissions: [
          { key: 'reports.view', label: 'مشاهده گزارش‌ها' },
          { key: 'reports.export', label: 'خروجی گزارش' }
        ]},
        { group: 'حسابرسی', permissions: [
          { key: 'audit.view', label: 'مشاهده لاگ‌ها' }
        ]},
        { group: 'تنظیمات', permissions: [
          { key: 'settings.manage', label: 'مدیریت تنظیمات' }
        ]}
      ];
    }

    function canPermission(permission){
      if(!permission) return false;
      if(typeof permission === 'string' && permission.indexOf('.') !== -1){
        return hasPermission(permission);
      }
      if(legacyCan){
        return legacyCan(permission);
      }
      return false;
    }

    function loginAsWithRoles(roleName){
      if(legacyLoginAs){
        legacyLoginAs(roleName);
      }
      let mappedRole = roleName;
      if(roleName === 'registrar') mappedRole = 'operator';
      const targetRole = getRoleByName(mappedRole);
      if(targetRole){
        currentUser = {
          id: Date.now(),
          name: targetRole.label,
          role: targetRole.name,
          roleId: targetRole.id,
          permissions: targetRole.permissions.slice()
        };
        saveCurrentUser(currentUser);
        S.set({ auth: { user: currentUser } });
      }
      return true;
    }

    window.Store = {
      ...S,
      getAllRoles,
      getRoleById,
      getRoleByName,
      updateRolePermissions,
      setCurrentUserRole,
      getCurrentUser,
      hasPermission,
      getAllPermissions,
      can: canPermission,
      loginAs: loginAsWithRoles
    };

    if(!currentUser && S.getState().auth.user){
      const legacyUser = S.getState().auth.user;
      setCurrentUserRole(legacyUser.role || 'operator');
    }
  });
})();
