(function(){
  if (window.Tabs) return; // avoid duplicate identifier errors
  function TabsInner({items=[], value, onChange}){
    return (
      <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-800 mb-3" role="tablist" aria-orientation="horizontal">
        {items.map(it=>{
          const active = value===it.key;
          return (
            <button
              key={it.key}
              role="tab"
              aria-selected={active? 'true':'false'}
              onClick={()=>onChange?.(it.key)}
              className={(active? 'bg-primary-600 text-white': 'bg-gray-100 dark:bg-gray-800 text-gray-700') + ' px-3 py-1.5 rounded-xl text-sm'}
            >
              {it.label}
            </button>
          );
        })}
      </div>
    );
  }
  window.Tabs = TabsInner;
})();
