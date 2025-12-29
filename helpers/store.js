(function(){
  const NS = 'deposit-app:v1';
  function deleteDeposit(id){
    const u = state.auth.user;
    if(!(u && u.role==='admin')){ Toast?.error?.('فقط مدیر سیستم می‌تواند سپرده را حذف کند'); return false; }
    const arr = state.data.deposits = state.data.deposits || [];
    const idx = arr.findIndex(d=>d.id===id);
    if(idx===-1){ Toast?.error?.('سپرده یافت نشد'); return false; }
    const removed = arr.splice(idx,1)[0];
    log('deposit.delete', {id: removed.id});
    save(); emit();
    return true;
  }
  const SCHEMA = 2;
  let state = load() || getDefaultState();
  const migrated = migrate(state);
  if(migrated.changed){ state = migrated.state; save(); }
  const listeners = new Set();
  function getDefaultState(){
    return {
      _schema: SCHEMA,
      ui:{ theme:'light', sidebar:true, fontSize:'medium' },
      auth:{ user:null },
      org:{ level:'ستاد', name:'وزارت' },
      rbac:{
        roles:['registrar','reviewer','approver','treasury','auditor','admin'],
        matrix:{
          registrar:['view','create','edit-draft'],
          reviewer:['view','review'],
          approver:['view','approve','voucher.create','voucher.post'],
          treasury:['view','treasury'],
          auditor:['view','audit'],
          admin:['*']
        }
      },
      data:{ deposits:[], vouchers:[], audit:[], notifications:[], letters:[] }
    };
  }
  function migrate(s){
    let changed = false;
    const st = s && typeof s==='object' ? s : {};
    st._schema = st._schema || 1;
    st.ui = st.ui || { theme:'light', sidebar:true, fontSize:'medium' };
    if(!st.ui.fontSize){ st.ui.fontSize = 'medium'; changed = true; }
    st.auth = st.auth || { user:null };
    st.org = st.org || { level:'ستاد', name:'وزارت' };
    st.rbac = st.rbac || getDefaultState().rbac;
    st.data = st.data || {};
    if(!Array.isArray(st.data.deposits)){ st.data.deposits = []; changed = true; }
    if(!Array.isArray(st.data.vouchers)){ st.data.vouchers = []; changed = true; }
    if(!Array.isArray(st.data.audit)){ st.data.audit = []; changed = true; }
    if(!Array.isArray(st.data.notifications)){ st.data.notifications = []; changed = true; }
    if(!Array.isArray(st.data.letters)){ st.data.letters = []; changed = true; }
    if(st._schema !== SCHEMA){ st._schema = SCHEMA; changed = true; }
    return {changed, state: st};
  }
  function save(){ try{ localStorage.setItem(NS, JSON.stringify(state)); }catch(e){} }
  function load(){ try{ return JSON.parse(localStorage.getItem(NS)||''); }catch(e){ return null; } }
  function set(partial){ state = deepMerge(state, partial); const m = migrate(state); if(m.changed){ state = m.state; } save(); emit(); }
  function emit(){ listeners.forEach(fn=>fn(state)); }
  function subscribe(fn){ listeners.add(fn); return ()=>listeners.delete(fn); }
  function deepMerge(a,b){ if(Array.isArray(b)) return b.slice(); if(typeof b==='object'&&b){ const out={...a}; for(const k in b){ out[k]=deepMerge(a? a[k]:undefined,b[k]); } return out; } return b===undefined? a : b; }
  function has(role, perm){ if(role==='admin') return true; const allowed = (state.rbac.matrix[role]||[]); return allowed.includes('*') || allowed.includes(perm); }
  function can(perm){ const u=state.auth.user; if(!u) return false; return has(u.role, perm); }
  function loginAs(role){ const user={ id:Date.now(), name:role.toUpperCase(), role }; set({ auth:{ user } }); log('auth.login', {role}); return true; }
  function logout(){ const u=state.auth.user; set({ auth:{ user:null } }); log('auth.logout', {userId:u?.id}); }
  function createDeposit(input){ const d={ id: 'D'+(Date.now()), status: input.status||'Draft', ...input, history:[] };
    state.data.deposits.push(d); save(); log('deposit.create', {id:d.id}); emit(); return d; }
  function listDeposits(filter={}){ return (state.data.deposits||[]).filter(x=>{ if(filter.status && x.status!==filter.status) return false; return true; }); }
  function findDeposit(id){ return (state.data.deposits||[]).find(d=>d.id===id); }
  function createVoucher(v){ if(!can('voucher.create') && !can('approve')){ Toast?.error?.('دسترسی ثبت سند ندارید'); return null; }
    state.data.vouchers = state.data.vouchers || [];
    const id = 'V'+Date.now();
    const lines = (v.lines||[]).map((ln,i)=>({ i:i+1, debit:ln.debit||'', credit:ln.credit||'', amount:Number(ln.amount||0) }));
    const total = lines.reduce((s,ln)=> s+Number(ln.amount||0), 0);
    const voucher = { id, date: v.date || new Date().toISOString().slice(0,10), depositId: v.depositId||null, desc: v.desc||'', status: v.status||'Draft', lines, total, manualNo: (v.manualNo??null) };
    state.data.vouchers.push(voucher); save(); log('voucher.create',{id, depositId:voucher.depositId, total}); emit(); return voucher; }
  function listVouchers(filter={}){ const arr = state.data && Array.isArray(state.data.vouchers)? state.data.vouchers : []; return arr.filter(v=>{
      if(filter.depositId && v.depositId!==filter.depositId) return false;
      if(filter.status && v.status!==filter.status) return false;
      if(filter.from && v.date < filter.from) return false;
      if(filter.to && v.date > filter.to) return false;
      if(filter.min && v.total < Number(filter.min)) return false;
      if(filter.max && v.total > Number(filter.max)) return false;
      return true; }); }
  function postVoucher(id){ if(!can('voucher.post') && !can('approve')){ Toast?.error?.('دسترسی ثبت قطعی ندارید'); return false; } const arr = state.data.vouchers = state.data.vouchers||[]; const v=arr.find(x=>x.id===id); if(!v) return false; v.status='Posted'; v.postedAt = new Date().toISOString(); save(); log('voucher.post',{id}); emit(); return true; }
  function log(action, payload){ state.data.audit = state.data.audit||[]; state.data.audit.push({ ts:new Date().toISOString(), action, user:state.auth.user?.name||'system', payload }); save(); }
  (function seed(){ if((state.data.deposits||[]).length) return; const d1=createDeposit({ orgUnit:'ستاد', type:'سپرده جاری', category:'cost', balance:120000000, status:'Active' }); const d2=createDeposit({ orgUnit:'استان تهران', type:'سپرده بلندمدت', category:'capital', balance:90000000, status:'Draft' }); })();
  function canSendLetter(){ const u = state.auth.user; if(!u) return false; return u.role !== 'reviewer'; }
  function listLetters(filter={}){
    const arr = state.data.letters || [];
    return arr.filter(l=>{
      if(filter.depositId && l.depositId!==filter.depositId) return false;
      if(filter.voucherId && l.voucherId!==filter.voucherId) return false;
      if(filter.to && l.to!==filter.to) return false;
      if(filter.status && l.status!==filter.status) return false;
      return true;
    }).slice().sort((a,b)=> (a.createdAt>b.createdAt? -1:1));
  }
  function createLetter(input){
    if(!canSendLetter()){ Toast?.error?.('بازبین اجازه ارسال نامه ندارد'); return null; }
    state.data.letters = state.data.letters || [];
    const id = 'L' + Date.now();
    const u = state.auth.user;
    const now = new Date().toISOString();
    const letter = {
      id,
      title: String(input.title||'').trim(),
      body: String(input.body||'').trim(),
      note: String(input.note||'').trim(),
      to: input.to||'',
      date: input.date || now.slice(0,10),
      depositId: input.depositId||null,
      voucherId: input.voucherId||null,
      sender: u?.name||'کاربر',
      senderRole: u?.role||'',
      status: 'Sent',
      createdAt: now,
      updatedAt: now,
      history: [{ ts: now, action:'create', by: u?.name||'user' }]
    };
    state.data.letters.push(letter);
    save(); emit();
    log('letter.create', { id: letter.id, to: letter.to, depositId: letter.depositId, voucherId: letter.voucherId });
    return letter;
  }
  function updateLetter(id, patch){
    const u = state.auth.user; if(!u){ Toast?.error?.('ابتدا وارد شوید'); return false; }
    const l = (state.data.letters||[]).find(x=>x.id===id); if(!l){ Toast?.error?.('نامه یافت نشد'); return false; }
    if(u.role==='reviewer'){ Toast?.error?.('بازبین اجازه ویرایش ندارد'); return false; }
    const allowedKeys = ['title','body','note','to','date','depositId','voucherId'];
    allowedKeys.forEach(k=>{ if(k in patch){ l[k] = patch[k]; } });
    l.updatedAt = new Date().toISOString();
    l.history = l.history || []; l.history.push({ ts:l.updatedAt, action:'update', by:u.name||'user' });
    save(); emit(); log('letter.update', { id });
    return true;
  }
  function deleteLetter(id){
    const u = state.auth.user; if(!(u && u.role==='admin')){ Toast?.error?.('حذف فقط توسط مدیر سیستم مجاز است'); return false; }
    const arr = state.data.letters = state.data.letters || [];
    const idx = arr.findIndex(x=>x.id===id); if(idx===-1){ Toast?.error?.('نامه یافت نشد'); return false; }
    const removed = arr.splice(idx,1)[0];
    save(); emit(); log('letter.delete', { id: removed.id });
    return true;
  }
  window.Store = { getState:()=>state, set, subscribe, loginAs, logout, can, createDeposit, deleteDeposit, listDeposits, findDeposit, createVoucher, listVouchers, postVoucher, canSendLetter, listLetters, createLetter, updateLetter, deleteLetter };
})();