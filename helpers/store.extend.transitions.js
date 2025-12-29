(function(){
  function wait(fn){ if(window.Store) return fn(); setTimeout(()=>wait(fn),0); }
  wait(()=>{
    const S = window.Store; if(S._flows) return; S._flows = true;
    const Transitions = {
      Draft: { to:{ Registered:['reviewer','admin'] } },
      Registered: { to:{ Active:['approver','admin'] } },
      Active: { to:{ 'Adjusted':['approver','admin'], 'Frozen':['approver','admin'], 'Pending-Refund':['registrar','approver','admin'], 'Closed':['approver','admin'] } },
      'Pending-Refund': { to:{ Refunded:['treasury','approver','admin'] } },
      Refunded: { to:{ Closed:['approver','admin'] } },
      Frozen: { to:{ Active:['approver','admin'] } }
    };
    function userRole(){ return S.getState().auth.user?.role; }
    function transitionDeposit(id, target, meta={}){
      const d = S.findDeposit(id); if(!d) return {ok:false, reason:'notfound'};
      const conf = Transitions[d.status]; if(!conf || !conf.to[target]) return {ok:false, reason:'illegal'};
      const role = userRole(); const allowed = conf.to[target];
      if(!(role==='admin' || allowed.includes(role))) return {ok:false, reason:'forbidden'};
      d.status = target; d.history = d.history || []; d.history.push({ ts:new Date().toISOString(), action:'status', from:meta.from||'', status:target, by: S.getState().auth.user?.name||'user' });
      if(target==='Pending-Refund' && Number(d.balance)>0){  }
      S.set({ data:{ deposits: S.getState().data.deposits } });
      return {ok:true};
    }
    function listOperations(){
      const st = S.getState();
      const ops = [];
      (st.data.deposits||[]).forEach(d=>{
        (d.history||[]).forEach(h=>{
          if(h.action==='op'){ ops.push({ ts:h.ts, user:h.by||st.auth?.user?.name||'', type:'DepositOp', opType:h.opType, amount:h.amount, depositId:d.id }); }
          if(h.action==='status'){ ops.push({ ts:h.ts, user:h.by||'', type:'Status', status:h.status, depositId:d.id }); }
        });
      });
      (st.data.vouchers||[]).forEach(v=>{
        ops.push({ ts: v.postedAt || v.ts || new Date(v.date).toISOString(), user:'system', type:'Voucher', status:v.status, depositId:v.depositId, amount:v.total, voucherId:v.id });
      });
      return ops.sort((a,b)=> (a.ts>b.ts? -1:1));
    }
    window.Store = { ...S, transitionDeposit, listOperations };
  });
})();