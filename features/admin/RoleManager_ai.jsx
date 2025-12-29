function RoleManager_ai(){
  const [roles, setRoles] = React.useState(Store.getAllRoles());
  const [selectedRoleId, setSelectedRoleId] = React.useState(roles[0]?.id || null);
  const [permissionGroups, setPermissionGroups] = React.useState(Store.getAllPermissions());
  const [activePermissions, setActivePermissions] = React.useState([]);

  React.useEffect(()=>{
    if(selectedRoleId){
      const role = Store.getRoleById(selectedRoleId);
      if(role){
        setActivePermissions(role.permissions.slice());
      }
    }
  }, [selectedRoleId]);

  function togglePermission(permKey){
    const newPerms = activePermissions.includes(permKey)
      ? activePermissions.filter(p => p !== permKey)
      : [...activePermissions, permKey];
    setActivePermissions(newPerms);
  }

  function saveChanges(){
    if(!selectedRoleId){
      Toast?.error?.('نقشی انتخاب نشده است');
      return;
    }
    const success = Store.updateRolePermissions(selectedRoleId, activePermissions);
    if(success){
      Toast?.success?.('دسترسی‌های نقش با موفقیت بروزرسانی شد');
      setRoles(Store.getAllRoles());
    }
  }

  function resetToDefaults(){
    if(!selectedRoleId) return;
    const role = Store.getRoleById(selectedRoleId);
    if(role){
      setActivePermissions(role.permissions.slice());
      Toast?.info?.('تغییرات لغو شد');
    }
  }

  const selectedRole = roles.find(r => r.id === selectedRoleId);

  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="page-title-icon">
          <span className="material-symbols-outlined">admin_panel_settings</span>
        </span>
        <h1 className="text-xl font-bold rtl:text-right">مدیریت نقش‌ها و دسترسی‌ها</h1>
      </div>

      <div className="neomorph-card p-4 space-y-4">
        <div className="max-w-md">
          <label className="block text-sm font-medium mb-2">
            <span className="material-symbols-outlined text-base align-middle ml-1">badge</span>
            انتخاب نقش
          </label>
          <select
            value={selectedRoleId || ''}
            onChange={(e) => setSelectedRoleId(Number(e.target.value))}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
          >
            {roles.map(role => (
              <option key={role.id} value={role.id}>{role.label}</option>
            ))}
          </select>
        </div>

        {selectedRole && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="material-symbols-outlined text-base">info</span>
              <span>در حال ویرایش دسترسی‌های نقش: <strong>{selectedRole.label}</strong></span>
            </div>

            <div className="space-y-6">
              {permissionGroups.map(group => (
                <div key={group.group} className="space-y-3">
                  <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                    <span className="material-symbols-outlined text-lg">folder</span>
                    {group.group}
                  </h3>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {group.permissions.map(perm => {
                      const isActive = activePermissions.includes(perm.key);
                      return (
                        <button
                          key={perm.key}
                          onClick={() => togglePermission(perm.key)}
                          className={`
                            relative px-4 py-3 rounded-lg text-right transition-all duration-200
                            ${isActive 
                              ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg shadow-green-500/30 hover:shadow-green-500/40' 
                              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                            }
                            flex items-center justify-between gap-2
                          `}
                        >
                          <span className="text-sm font-medium">{perm.label}</span>
                          <span className="material-symbols-outlined text-lg">
                            {isActive ? 'check_circle' : 'radio_button_unchecked'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button onClick={saveChanges} variant="primary">
                <span className="material-symbols-outlined">save</span>
                ذخیره تغییرات
              </Button>
              <Button onClick={resetToDefaults} variant="ghost">
                <span className="material-symbols-outlined">refresh</span>
                لغو تغییرات
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="neomorph-card p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">info</span>
          <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <p className="font-medium">راهنمای استفاده:</p>
            <ul className="list-disc list-inside space-y-1 mr-4">
              <li>نقش مورد نظر را از منوی بالا انتخاب کنید</li>
              <li>روی هر دسترسی کلیک کنید تا فعال/غیرفعال شود</li>
              <li>دکمه "ذخیره تغییرات" را برای اعمال تغییرات بزنید</li>
              <li>در صورت نیاز به بازگشت، از دکمه "لغو تغییرات" استفاده کنید</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}