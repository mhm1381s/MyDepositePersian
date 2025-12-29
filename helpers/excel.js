(function(){
  const Templates = {
    MinistryEconomy: {
      name: 'MoE-Deposit-Form',
      version: '1.0.0',
      fields: ['row','depositId','orgUnit','type','status','balance','date']
    }
  };
  function validateTemplate(name, version){
    const t = Templates[name];
    if(!t){ Toast?.error?.('قالب یافت نشد'); return {ok:false, reason:'missing'}; }
    if(version && version !== t.version){ Toast?.error?.(`نسخه قالب ناسازگار است؛ نسخه فعلی: ${t.version}`); return {ok:false, reason:'version'}; }
    return {ok:true, template:t};
  }
  function exportDepositsCSV({template='MinistryEconomy', version, filter={}}={}){
    const chk = validateTemplate(template, version);
    if(!chk.ok) return;
    const rows = Store.listDeposits(filter);
    const todayIso = new Date().toISOString().slice(0,10);
    const data = rows.map((d,i)=>({
      row:i+1,
      depositId:d.id,
      orgUnit:d.orgUnit,
      type:d.type,
      status:d.status,
      balance:d.balance,
      date: (d.dates?.open) || todayIso
    }));
    Export.toCSV(`${chk.template.name}-v${chk.template.version}.csv`, data);
  }
  window.Excel = { validateTemplate, exportDepositsCSV, templates:Templates };
})();
