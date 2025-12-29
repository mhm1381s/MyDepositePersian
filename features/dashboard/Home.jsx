function Home(){
  const [s,setS]=React.useState(Store.getState());
  React.useEffect(()=>Store.subscribe(setS),[]);
  const deposits = s.data.deposits||[];
  const vouchers = s.data.vouchers||[];
  const ops = Store.listOperations ? Store.listOperations() : [];
  const currentUser = (s.auth && s.auth.user) || null;
  const currentRole = currentUser && currentUser.role ? currentUser.role : null;
  const theme = (s.ui && s.ui.theme) || null;
  const kpiTotal = deposits.length;
  const kpiActive = deposits.filter(d=>d.status==='Active').length;
  const kpiDraft = deposits.filter(d=>d.status==='Draft').length;
  const kpiBalance = deposits.reduce((sum,d)=>sum+Number(d.balance||0),0);
  const aging = { all:0, b0:0, b1:0, b2:0, b3:0 };
  deposits.forEach(d=>{
    aging.all++;
    const last = (d.history||[]).slice(-1)[0];
    const lastTs = last?.ts ? new Date(last.ts) : new Date();
    const days = Math.floor((Date.now()-lastTs.getTime())/86400000);
    if(days<=30) aging.b0++; else if(days<=60) aging.b1++; else if(days<=90) aging.b2++; else aging.b3++;
  });
  const top = deposits.slice().sort((a,b)=>Number(b.balance||0)-Number(a.balance||0)).slice(0,6);
  const recentV = vouchers.slice().sort((a,b)=> (a.date>b.date? -1:1)).slice(0,6);
  return (
    <section className="p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="page-title-icon">
            <span className="material-symbols-outlined">space_dashboard</span>
          </span>
          <h1 className="text-xl font-bold rtl:text-right">داشبورد سپرده‌ها</h1>
        </div>
        <div className="hidden md:flex gap-2">
          <a href="#/deposits/new"><Button><span className="material-symbols-outlined">add</span> سپرده جدید</Button></a>
          <a href="#/vouchers/new"><Button variant="ghost"><span className="material-symbols-outlined">post_add</span> سند جدید</Button></a>
        </div>
      </div>

      <Dashboard_ai deposits={deposits} role={currentRole} theme={theme} />

      <div className="grid xl:grid-cols-3 gap-3">
        <div className="xl:col-span-2 space-y-3">
          <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
            <div className="card-header-blue">
              <div className="flex items-center gap-2"><span className="icon-glass"><span className="material-symbols-outlined">timeline</span></span><b>تایم‌لاین عملیات</b></div>
              <a className="text-sm hover:underline" href="#/reports/logbook">مشاهده دفتر وقایع</a>
            </div>
            <Timeline ops={ops.slice(0,12)} />
          </div>
          <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
            <div className="card-header-blue">
              <div className="flex items-center gap-2"><span className="icon-glass"><span className="material-symbols-outlined">leaderboard</span></span><b>سپرده‌ها با بیشترین مانده</b></div>
              <button className="text-sm px-3 py-1 rounded-lg border" onClick={()=>Export.toCSV('top-deposits.csv', top.map(d=>({id:d.id,orgUnit:d.orgUnit,balance:d.balance,status:d.status})))}>خروجی CSV</button>
            </div>
            <TopBalances rows={top} />
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
            <div className="card-header-blue">
              <div className="flex items-center gap-2"><span className="icon-glass"><span className="material-symbols-outlined">donut_large</span></span><b>توزیع سنی</b></div>
              <button className="text-sm px-3 py-1 rounded-lg border" onClick={()=>Export.toCSV('aging-overview.csv',[{bucket:'0–30',count:aging.b0},{bucket:'31–60',count:aging.b1},{bucket:'61–90',count:aging.b2},{bucket:'90+',count:aging.b3}])}>خروجی</button>
            </div>
            <AgingDonut aging={aging} />
          </div>
          <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
            <div className="card-header-blue">
              <div className="flex items-center gap-2"><span className="icon-glass"><span className="material-symbols-outlined">receipt_long</span></span><b>اسناد اخیر</b></div>
              <a className="text-sm hover:underline" href="#/vouchers">همه اسناد</a>
            </div>
            <RecentVouchers rows={recentV} />
          </div>
          <QuickActions />
        </div>
      </div>
    </section>
  );
}
function KPI({title,value,icon,spark=[],tone='default'}){
  const toneCls = tone==='green' ? 'text-green-600' : tone==='amber' ? 'text-amber-600' : tone==='blue' ? 'text-blue-600' : 'text-primary-600';
  return (
    <div className="soft-card p-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-xs text-muted">{title}</div>
          <div className="text-2xl font-bold">{value}</div>
        </div>
        <span className="icon-glass"><span className="material-symbols-outlined">{icon}</span></span>
      </div>
      <Sparkline data={spark} className={toneCls} />
    </div>
  );
}
function Sparkline({data=[], width=220, height=48, className=''}){
  if(!data.length) data=[0,2,1,3,2,4,3];
  const max = Math.max(1, ...data);
  const pts = data.map((v,i)=>{
    const x = (i/(data.length-1))*width;
    const y = height - (v/max)*height;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={width} height={height} className="block">
      <polyline points={pts} fill="none" strokeWidth="2" className={className} stroke="currentColor" />
    </svg>
  );
}
function Timeline({ops=[]}){
  if(!ops.length) return <div className="p-4 text-sm text-muted">موردی ثبت نشده است</div>;
  return (
    <ul className="p-3 space-y-3">
      {ops.map((o,i)=>(
        <li key={i} className="flex items-start gap-3">
          <span className="icon-glass mt-0.5"><span className="material-symbols-outlined">{o.type==='Voucher'?'receipt_long': (o.type==='Status'?'published_with_changes':'bolt')}</span></span>
          <div className="flex-1 min-w-0">
            <div className="text-sm">
              {o.type==='Voucher' ? (
                <>
                  سند {o.voucherId||'-'} برای سپرده <b>{o.depositId||'-'}</b> — مبلغ {o.amount? Util.money(o.amount):'-'}
                </>
              ) : o.type==='Status' ? (
                <>
                  تغییر وضعیت سپرده <b>{o.depositId||'-'}</b> به {Util.tStatus(o.status)}
                </>
              ) : (
                <>
                  عملیات {o.opType==='increase'?'افزایش': o.opType==='decrease'?'کاهش':'استرداد'} روی سپرده <b>{o.depositId||'-'}</b> — {o.amount? Util.money(o.amount):''}
                </>
              )}
            </div>
            <div className="text-xs text-muted mt-0.5">{new Date(o.ts).toLocaleString('fa-IR')} {o.user? `• ${o.user}`:''}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
function TopBalances({rows=[]}){
  if(!rows.length) return <div className="p-4 text-sm text-muted">موردی نیست</div>;
  return (
    <div className="p-2">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-right text-muted">
            <th className="p-2">سپرده</th>
            <th className="p-2">واحد</th>
            <th className="p-2">وضعیت</th>
            <th className="p-2">مانده</th>
            <th className="p-2">جزئیات</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r,idx)=>(
            <tr key={r.id ? `${r.id}-${idx}` : `row-${idx}`} className="odd:bg-gray-50 dark:odd:bg-gray-800">
              <td className="p-2 font-bold">{r.id}</td>
              <td className="p-2">{r.orgUnit}</td>
              <td className="p-2"><Tag color={r.status==='Active'?'green': r.status==='Draft'?'amber':'gray'}>{Util.tStatus(r.status)}</Tag></td>
              <td className="p-2">{Util.money(r.balance)}</td>
              <td className="p-2"><a className="text-primary-600 hover:underline" href={`#/deposits/view?id=${r.id}`}>مشاهده</a></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function AgingDonut({aging}){
  const parts = [aging.b0, aging.b1, aging.b2, aging.b3];
  const total = Math.max(1, parts.reduce((a,b)=>a+b,0));
  const C = 52, R = 38, circ = 2*Math.PI*R;
  let acc = 0;
  const segs = parts.map((v,i)=>{
    const frac = v/total; const len = frac*circ; const off = acc; acc += len;
    return { len, off };
  });
  const labels = ['۰–۳۰','۳۱–۶۰','۶۱–۹۰','۹۰+'];
  return (
    <div className="p-4">
      <div className="grid grid-cols-2 gap-3 items-center">
        <svg width={C*2} height={C*2} viewBox={`0 0 ${C*2} ${C*2}`} className="mx-auto">
          <circle cx={C} cy={C} r={R} strokeWidth="14" className="text-gray-200 dark:text-gray-800" fill="none" stroke="currentColor" opacity="0.35" />
          {segs.map((s,i)=>(
            <circle key={i} cx={C} cy={C} r={R} strokeWidth="14" fill="none" stroke="currentColor"
              strokeDasharray={`${s.len} ${circ}`} strokeDashoffset={`${-(s.off)}`}
              className={i===0? 'text-green-600' : i===1? 'text-amber-600' : i===2? 'text-blue-600' : 'text-red-600'}
              transform={`rotate(-90 ${C} ${C})`} />
          ))}
          <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" className="fill-current" fontSize="14">{total} سپرده</text>
        </svg>
        <ul className="text-sm space-y-1">
          {parts.map((v,i)=>(
            <li key={i} className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <span className={Util.cls('w-3 h-3 rounded', i===0? 'text-green-600': i===1? 'text-amber-600': i===2? 'text-blue-600':'text-red-600')} style={{background:'currentColor'}}></span>
                <span>{labels[i]}</span>
              </span>
              <b>{v}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
function RecentVouchers({rows=[]}){
  if(!rows.length) return <div className="p-4 text-sm text-muted">موردی نیست</div>;
  return (
    <ul className="p-3 space-y-2">
      {rows.map(v=>(
        <li key={v.id} className="flex items-center justify-between gap-2 p-2 rounded-xl border border-base">
          <div className="min-w-0">
            <div className="text-sm font-bold truncate">{v.id}</div>
            <div className="text-xs text-muted">{v.date} • سپرده {v.depositId||'-'}</div>
          </div>
          <div className="flex items-center gap-3">
            <Tag color={v.status==='Posted'?'green':'amber'}>{Util.tVoucherStatus(v.status)}</Tag>
            <div className="text-sm hidden sm:block">{Util.money(v.total)}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
function QuickActions(){
  return (
    <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
      <div className="card-header-blue">
        <div className="flex items-center gap-2"><span className="icon-glass"><span className="material-symbols-outlined">bolt</span></span><b>میان‌برهای سریع</b></div>
      </div>
      <div className="p-4 grid grid-cols-2 gap-2">
        <a href="#/worklist"><Button variant="ghost"><span className="material-symbols-outlined">assignment</span> میزکار</Button></a>
        <a href="#/reports"><Button variant="ghost"><span className="material-symbols-outlined">insights</span> گزارش‌ها</Button></a>
        <a href="#/reconcile"><Button variant="ghost"><span className="material-symbols-outlined">balance</span> آشتی دوره</Button></a>
        <a href="#/treasury"><Button variant="ghost"><span className="material-symbols-outlined">account_balance_wallet</span> صف خزانه</Button></a>
      </div>
    </div>
  );
}
function sparkFromCounts(list){
  const n = 7; const arr = new Array(n).fill(0);
  list.forEach((d,i)=>{ const k = Math.abs(hashCode(d.id||String(i)))%n; arr[k] += 1; });
  return arr.map(x=>x||0);
}
function sparkFromBalances(list){
  const n = 7;
  const arr = new Array(n).fill(0);
  list.forEach((d,i)=>{ const k = Math.abs(hashCode(d.id||String(i)))%n; arr[k] += Number(d.balance||0); });
  return arr.map(v=> Math.round(v/1e6));
}
function hashCode(str){ let h=0; for(let i=0;i<str.length;i++){ h=(h<<5)-h+str.charCodeAt(i); h|=0; } return h; }
