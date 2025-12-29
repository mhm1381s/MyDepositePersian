function AdminPage(){
  const [s,setS]=React.useState(Store.getState());
  const [level,setLevel]=React.useState(s.org.level||'ستاد');
  const [name,setName]=React.useState(s.org.name||'');
  const [fontSize,setFontSize]=React.useState(s.ui.fontSize||'medium');
  const [activeTab, setActiveTab]=React.useState('settings');

  React.useEffect(()=>Store.subscribe(setS),[]);
  
  function save(){ 
    Store.set({ 
      org:{ level, name },
      ui: { ...s.ui, fontSize }
    }); 
    Toast?.success?.('تنظیمات ذخیره شد'); 
  }
  
  const fontSizeOptions = [
    { value: 'small', label: 'کوچک' },
    { value: 'medium', label: 'متوسط' },
    { value: 'large', label: 'بزرگ' },
    { value: 'xlarge', label: 'خیلی بزرگ' }
  ];
  
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <span className="page-title-icon">
          <span className="material-symbols-outlined">settings</span>
        </span>
        <h1 className="text-xl font-bold rtl:text-right">تنظیمات و مدیریت</h1>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'settings'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <span className="material-symbols-outlined text-sm align-middle ml-1">tune</span>
          تنظیمات سامانه
        </button>
        <button
          onClick={() => setActiveTab('roles')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'roles'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <span className="material-symbols-outlined text-sm align-middle ml-1">admin_panel_settings</span>
          مدیریت نقش‌ها
        </button>
      </div>

      {activeTab === 'settings' && (
        <div className="grid sm:grid-cols-2 gap-3 max-w-2xl">
          <OrgLevelSelect value={level} onChange={setLevel} required/>
          <Input label="نام سازمان" value={name} onChange={setName} />
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-2">
              <span className="material-symbols-outlined text-base align-middle ml-1">text_fields</span>
              اندازه فونت سایت
            </label>
            <div className="flex gap-2 flex-wrap">
              {fontSizeOptions.map(opt => (
                <Button
                  key={opt.value}
                  variant={fontSize === opt.value ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setFontSize(opt.value)}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              این تنظیم برای راحتی خواندن متون توسط کاربران مختلف مفید است
            </p>
          </div>
          <Button onClick={save}>
            <span className="material-symbols-outlined">save</span> ذخیره
          </Button>
        </div>
      )}

      {activeTab === 'roles' && <RoleManager_ai />}
    </section>
  );
}