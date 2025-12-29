(function(){
  if (window.DetailsModal_ai) return;
  function fmtVal(v){
    if(v==null) return '';
    if(typeof v==='number' && isFinite(v)) return Util? Util.money(v) : v;
    if(/^\d{4}-\d{2}-\d{2}T/.test(String(v))||/Z$/.test(String(v))){ try{return new Date(v).toLocaleString('fa-IR');}catch(_){return String(v);} }
    return String(v);
  }
  function KVRow({k,v}){
    return React.createElement('div', {className:'flex items-center justify-between py-1 border-b border-gray-100 dark:border-gray-800'}, [
      React.createElement('div', {key:'k', className:'text-xs text-gray-500'}, k),
      React.createElement('div', {key:'v', className:'text-sm font-semibold text-right'}, fmtVal(v))
    ]);
  }
  function DetailsModal({open, onClose, title, data}){
    const keys = React.useMemo(()=>{
      if(!data||typeof data!=='object') return [];
      const base = Object.keys(data);
      // put important fields first
      const order = ['id','depositId','voucherId','type','opType','status','amount','balance','orgUnit','user','ts','date'];
      base.sort((a,b)=> (order.indexOf(a)===-1? 999:order.indexOf(a)) - (order.indexOf(b)===-1? 999:order.indexOf(b)) );
      return base;
    }, [data]);
    if(!open) return null;
    return (
      React.createElement('div', {className:'fixed inset-0 z-[999] grid place-items-center'},
        React.createElement('div', {className:'absolute inset-0 bg-black/30', onClick:onClose}),
        React.createElement('div', {className:'relative w-[min(680px,92vw)] max-h-[86vh] overflow-hidden rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-soft'}, [
          React.createElement('div', {key:'hd', className:'flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800'}, [
            React.createElement('h3', {className:'font-bold text-base'}, title||'جزئیات'),
            React.createElement('button', {className:'btn btn-sm btn-ghost', onClick:onClose}, [
              React.createElement('span', {className:'material-symbols-outlined'}, 'close'), 'بستن'
            ])
          ]),
          React.createElement('div', {key:'bd', className:'p-4 overflow-auto max-h-[70vh] space-y-3'}, [
            React.createElement('div', {key:'kvs', className:'grid grid-cols-1 gap-1'}, keys.map(k=> React.createElement(KVRow, {key:k, k, v:data[k]}))),
            React.createElement('details', {key:'raw', className:'mt-2'}, [
              React.createElement('summary', {className:'cursor-pointer text-sm text-gray-500'}, 'JSON خام'),
              React.createElement('pre', {className:'mt-2 text-xs bg-gray-50 dark:bg-gray-800 p-3 rounded-lg overflow-auto'}, JSON.stringify(data, null, 2))
            ])
          ])
        ])
      )
    );
  }
  function mount(){
    const id='details-modal-root';
    let host=document.getElementById(id);
    if(!host){ host=document.createElement('div'); host.id=id; document.body.appendChild(host); }
    const root = host.__root || (host.__root = ReactDOM.createRoot(host));
    return {host, root};
  }
  function showDetailsModal(data={}, opts={}){
    const {root} = mount();
    function close(){ root.render(null); }
    root.render(React.createElement(DetailsModal, {open:true, onClose:close, title:opts.title||'جزئیات رکورد', data}));
  }
  function DetailsButton_ai(props){
    const row = props.row || props.data || {};
    const label = props.label || 'جزئیات';
    return React.createElement('button', {className:'btn btn-sm btn-ghost', onClick:()=>showDetailsModal(row, {title:label})}, [
      React.createElement('span', {className:'material-symbols-outlined', key:'i'}, 'info'), label
    ]);
  }
  window.DetailsModal_ai = DetailsModal;
  window.showDetailsModal = showDetailsModal;
  window.DetailsButton_ai = DetailsButton_ai;
})();