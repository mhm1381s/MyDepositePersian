(function(){
  function wait(fn){ if(window.Store) return fn(); setTimeout(()=>wait(fn),0); }
  wait(()=>{
    const S = window.Store;
    if(S._extended) return; S._extended = true;
    function addHistory(dep, entry){ dep.history = dep.history||[]; dep.history.push({ ts: new Date().toISOString(), ...entry }); }
    function findDeposit(id){ return S.getState().data.deposits.find(d=>d.id===id); }
    function changeStatus(id, status){ const d=findDeposit(id); if(!d) return false; d.status = status; addHistory(d,{ action:'status', status }); S.set({ data:{ deposits: S.getState().data.deposits } }); return true; }
    function addOperation(id, op){ const d=findDeposit(id); if(!d) return false; op.id = op.id || ('OP'+Date.now()); addHistory(d,{ action:'op', opType:op.opType, amount:op.amount });
      if(op.opType==='increase'){ d.balance = Number(d.balance||0) + Number(op.amount||0); }
      if(op.opType==='decrease'){ d.balance = Number(d.balance||0) - Number(op.amount||0); }
      if(op.opType==='refund'){ changeStatus(id,'Pending-Refund'); }
      S.set({ data:{ deposits: S.getState().data.deposits } });
      logVoucher(d, op);
      return op.id; }
    function logVoucher(dep, op){ const debit = op.opType==='increase'? 'سپرده نزد...' : (op.opType==='decrease'?'مصرف/انتقال':'خزانه'); const credit = op.opType==='increase'? 'منبع وجه' : (op.opType==='decrease'?'سپرده نزد...' : 'سپرده نزد...');
      S.getState().data.audit.push({ ts:new Date().toISOString(), user:S.getState().auth.user?.name||'system', action:'voucher.auto', payload:{ depositId:dep.id, opType:op.opType, lines:[{debit,credit,amount:op.amount}] } }); }
    function seed(){ const st=S.getState(); if(st.data.deposits.length) return; const d1=S.createDeposit({ orgUnit:'ستاد', type:'سپرده جاری', category:'cost', balance:120000000, status:'Active' }); const d2=S.createDeposit({ orgUnit:'استان تهران', type:'سپرده بلندمدت', category:'capital', balance:90000000, status:'Draft' }); addHistory(d1,{action:'status',status:'Active'}); addHistory(d2,{action:'status',status:'Draft'}); }
    window.Store = { ...S, addOperation, changeStatus, findDeposit };
    seed();
  });
})();