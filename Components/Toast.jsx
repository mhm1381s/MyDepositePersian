(function(){
  const bus = [];
  function push(msg){ bus.push(msg); render(); setTimeout(()=>{ bus.shift(); render(); }, msg.ttl||2500); }
  function render(){
    const rootId = 'toast-root';
    let root = document.getElementById(rootId);
    if(!root){ root = document.createElement('div'); root.id=rootId; document.body.appendChild(root); }
    ReactDOM.render(React.createElement(ToastHost,{items:bus.slice()}), root);
  }
  function ToastHost({items}){
    return (
      <div className="fixed z-[9999] bottom-4 left-1/2 -translate-x-1/2 flex flex-col gap-2 w-[calc(100%-1rem)] max-w-md">
        {items.map((it,i)=> (
          <div key={i} role="status" className={"rounded-2xl border px-4 py-3 shadow-soft text-sm flex items-center gap-2 " + (it.variant==='error'?"bg-red-50 border-red-200 text-red-700": it.variant==='success'?"bg-green-50 border-green-200 text-green-700":"bg-gray-50 border-gray-200 text-gray-700") }>
            <span className="material-symbols-outlined text-base">{it.icon|| (it.variant==='error'?'error': it.variant==='success'?'check_circle':'info')}</span>
            <div className="flex-1">{it.text}</div>
          </div>
        ))}
      </div>
    );
  }
  window.Toast = {
    show:(text,variant='info')=>push({text,variant}),
    info:(t)=>push({text:t,variant:'info',icon:'info'}),
    success:(t)=>push({text:t,variant:'success',icon:'check_circle'}),
    error:(t)=>push({text:t,variant:'error',icon:'error'})
  };
})();