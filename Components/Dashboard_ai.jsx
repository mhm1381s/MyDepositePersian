function CDEChart_ai({ type = 'bar', data, options }) {
  const canvasRef = React.useRef(null);
  const instanceRef = React.useRef(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const ChartLib = window.Chart;
    if (!ChartLib || !canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');

    // Destroy any existing chart instance on this canvas before creating a new one
    if (instanceRef.current) {
      try {
        instanceRef.current.destroy();
      } catch (_e) {
        // ignore destroy errors
      }
      instanceRef.current = null;
    }

    instanceRef.current = new ChartLib(ctx, {
      type,
      data,
      options: options || {}
    });

    return () => {
      if (instanceRef.current) {
        try {
          instanceRef.current.destroy();
        } catch (_e) {
          // ignore destroy errors
        }
        instanceRef.current = null;
      }
    };
  }, [type, data, options]);

  return <canvas ref={canvasRef} />;
}

function Dashboard_ai({ deposits, role, theme }) {
  const list = Array.isArray(deposits) ? deposits : [];

  const stats_ai = React.useMemo(() => {
    const total = list.length;
    let active = 0;
    let draft = 0;
    let blocked = 0;
    let closed = 0;
    let totalBalance = 0;
    let totalBlocked = 0;

    list.forEach(d => {
      const status = d.status || '';
      if (status === 'Active') active++;
      else if (status === 'Draft') draft++;
      else if (status === 'Blocked') blocked++;
      else if (status === 'Closed') closed++;

      const balance = Number(d.balance ?? d.currentBalance ?? 0) || 0;
      totalBalance += balance;
      totalBlocked += Number(d.blockedAmount || 0) || 0;
    });

    return {
      total,
      active,
      draft,
      blocked,
      closed,
      totalBalance,
      totalBlocked
    };
  }, [list]);

  const roleTitleMap = {
    registrar: 'نمای کلی سپرده‌ها برای کاربر ثبت‌کننده',
    reviewer: 'نمای کلی سپرده‌ها برای بازبین',
    approver: 'نمای کلی سپرده‌ها برای تأییدکننده و صدور سند',
    treasury: 'نمای کلی سپرده‌ها برای خزانه‌دار',
    auditor: 'نمای کلی سپرده‌ها برای حسابرس',
    admin: 'نمای کلی سپرده‌ها برای مدیر سیستم'
  };

  const roleTitle = role && roleTitleMap[role] ? roleTitleMap[role] : '';

  const statusChartData = React.useMemo(() => {
    const labels = ['فعال', 'پیش‌نویس', 'مختومه', 'مسدود'];
    const data = [
      stats_ai.active,
      stats_ai.draft,
      stats_ai.closed,
      stats_ai.blocked
    ];

    return {
      labels,
      datasets: [
        {
          label: 'تعداد سپرده‌ها بر اساس وضعیت',
          data,
          backgroundColor: [
            'rgba(34,197,94,0.7)',
            'rgba(245,158,11,0.7)',
            'rgba(148,163,184,0.7)',
            'rgba(239,68,68,0.7)'
          ],
          borderRadius: 8
        }
      ]
    };
  }, [stats_ai]);

  const topBalancesChartData = React.useMemo(() => {
    if (!list.length) {
      return {
        labels: [],
        datasets: [
          {
            label: 'برترین مانده‌ها (میلیون ریال)',
            data: []
          }
        ]
      };
    }

    const sorted = list
      .slice()
      .sort((a, b) => Number(b.balance ?? b.currentBalance ?? 0) - Number(a.balance ?? a.currentBalance ?? 0))
      .slice(0, 6);

    const labels = sorted.map(d => d.id || 'سپرده');
    const data = sorted.map(d => Math.round((Number(d.balance ?? d.currentBalance ?? 0) || 0) / 1_000_000));

    return {
      labels,
      datasets: [
        {
          label: 'برترین مانده‌ها (میلیون ریال)',
          data,
          backgroundColor: 'rgba(59,130,246,0.75)',
          borderRadius: 10
        }
      ]
    };
  }, [list]);

  const blockedRatioChartData = React.useMemo(() => {
    const free = Math.max(0, stats_ai.totalBalance - stats_ai.totalBlocked);
    const blocked = Math.max(0, stats_ai.totalBlocked);
    const hasData = free > 0 || blocked > 0;

    return {
      labels: ['موجودی آزاد', 'مبلغ مسدود'],
      datasets: [
        {
          label: 'ترکیب موجودی',
          data: hasData ? [free, blocked] : [0, 0],
          backgroundColor: [
            'rgba(59,130,246,0.8)',
            'rgba(239,68,68,0.85)'
          ]
        }
      ]
    };
  }, [stats_ai]);

  const cards_ai = [
    {
      title: 'کل سپرده‌ها',
      value: stats_ai.total.toLocaleString('fa-IR'),
      icon: 'database',
      gradient: 'from-blue-500 to-blue-700'
    },
    {
      title: 'سپرده‌های فعال',
      value: stats_ai.active.toLocaleString('fa-IR'),
      icon: 'verified',
      gradient: 'from-green-500 to-green-700'
    },
    {
      title: 'سپرده‌های پیش‌نویس',
      value: stats_ai.draft.toLocaleString('fa-IR'),
      icon: 'pending',
      gradient: 'from-amber-500 to-amber-700'
    },
    {
      title: 'سپرده‌های مختومه',
      value: stats_ai.closed.toLocaleString('fa-IR'),
      icon: 'archive',
      gradient: 'from-slate-500 to-slate-700'
    },
    {
      title: 'جمع موجودی کل',
      value: (stats_ai.totalBalance || 0).toLocaleString('fa-IR'),
      icon: 'account_balance',
      gradient: 'from-purple-500 to-purple-700',
      suffix: 'ریال'
    },
    {
      title: 'جمع مبلغ مسدود',
      value: (stats_ai.totalBlocked || 0).toLocaleString('fa-IR'),
      icon: 'lock',
      gradient: 'from-red-500 to-red-700',
      suffix: 'ریال'
    }
  ];

  return (
    <section className="dashboard_ai space-y-4 mt-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="page-title-icon">
            <span className="material-symbols-outlined">monitoring</span>
          </span>
          <div className="rtl:text-right">
            <h2 className="text-lg font-bold">نمای کلی تحلیلی سپرده‌ها</h2>
            {roleTitle && (
              <p className="text-xs text-muted mt-0.5">{roleTitle}</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-base bg-surface p-3 shadow-soft">
      <div className="stats-grid_ai grid lg:grid-cols-6 sm:grid-cols-3 gap-3">
        {cards_ai.map((card, i) => (
          <div
            key={i}
            className="stat-card_ai bg-surface rounded-2xl border border-base shadow-soft px-4 py-3 flex flex-col gap-2"
          >
            <div className="stat-header_ai flex items-center justify-between gap-2">
              <div className={`stat-icon_ai icon-glass bg-gradient-to-br ${card.gradient}`}>
                <MIcon name={card.icon} />
              </div>
              <h4 className="text-xs text-muted text-right">
                {card.title}
              </h4>
            </div>
            <div className="stat-value_ai flex items-baseline justify-end gap-1 font-bold">
              <span className="value-strong">{card.value}</span>
              {card.suffix && <small className="text-xs text-muted">{card.suffix}</small>}
            </div>
          </div>
        ))}
      </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
          <div className="card-header-blue">
            <div className="flex items-center gap-2">
              <span className="icon-glass">
                <span className="material-symbols-outlined">bar_chart_4_bars</span>
              </span>
              <b>وضعیت سپرده‌ها بر اساس نقش</b>
            </div>
          </div>
          <div className="p-4">
            <CDEChart_ai key={`status-${theme || 'default'}`} type="bar" data={statusChartData} />
          </div>
        </div>

        <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
          <div className="card-header-blue">
            <div className="flex items-center gap-2">
              <span className="icon-glass">
                <span className="material-symbols-outlined">donut_small</span>
              </span>
              <b>ترکیب موجودی آزاد و مسدود</b>
            </div>
          </div>
          <div className="p-4">
            <CDEChart_ai key={`blocked-${theme || 'default'}`} type="doughnut" data={blockedRatioChartData} />
          </div>
        </div>

        <div className="rounded-2xl border border-base bg-surface p-0 overflow-hidden shadow-soft">
          <div className="card-header-blue">
            <div className="flex items-center gap-2">
              <span className="icon-glass">
                <span className="material-symbols-outlined">leaderboard</span>
              </span>
              <b>برترین سپرده‌ها از نظر مانده</b>
            </div>
          </div>
          <div className="p-4">
            <CDEChart_ai key={`top-${theme || 'default'}`} type="bar" data={topBalancesChartData} />
          </div>
        </div>
      </div>
    </section>
  );
}
