function Table({ columns = [], rows = [], keyField = 'id', empty = 'رکوردی یافت نشد' }) {
  const [filters, setFilters] = React.useState({});
  const [openKey, setOpenKey] = React.useState(null);

  function inferType(col) {
    if (col.type) return col.type;
    const sample = (rows || [])
      .map(r => (col.render ? undefined : r[col.dataIndex]))
      .find(v => v !== undefined && v !== null);
    if (sample instanceof Date) return 'date';
    if (typeof sample === 'number') return 'number';
    if (typeof sample === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(sample)) return 'date';
      if (/^\d+$/.test(sample)) return 'number';
      return 'string';
    }
    return 'string';
  }

  function applyFilters(list) {
    const active = Object.entries(filters).filter(([, f]) => !!f && !!f.op);
    if (!active.length) return list;
    return list.filter(row => {
      for (const [key, f] of active) {
        const col = columns.find(c => c.key === key);
        if (!col) continue;
        const type = f.type || inferType(col);
        const raw = col.render ? row.__raw?.[key] : row[col.dataIndex];
        let val = raw;
        if (type === 'number') {
          val = Number((raw ?? '').toString().replace(/,/g, '')) || 0;
        } else if (type === 'date') {
          val = raw ? new Date(raw).getTime() : 0;
        }
        const v1 = (function () {
          if (type === 'number') return Number(f.v1 || 0);
          if (type === 'date') return f.v1 ? new Date(f.v1).getTime() : 0;
          return f.v1 || '';
        })();
        const v2 = (function () {
          if (type === 'number') return Number(f.v2 || 0);
          if (type === 'date') return f.v2 ? new Date(f.v2).getTime() : 0;
          return f.v2 || '';
        })();
        let ok = true;
        if (type === 'number') {
          if (f.op === 'gt') ok = val > v1;
          else if (f.op === 'gte') ok = val >= v1;
          else if (f.op === 'eq') ok = val === v1;
          else if (f.op === 'lte') ok = val <= v1;
          else if (f.op === 'lt') ok = val < v1;
          else if (f.op === 'between') ok = val >= v1 && val <= v2;
        } else if (type === 'date') {
          if (f.op === 'before') ok = val < v1;
          else if (f.op === 'after') ok = val > v1;
          else if (f.op === 'on') ok = new Date(val).toDateString() === new Date(v1).toDateString();
          else if (f.op === 'between') ok = val >= v1 && val <= v2;
        } else {
          const sval = (val ?? '').toString();
          const t = f.v1 ?? '';
          if (f.op === 'contains') ok = sval.includes(t);
          else if (f.op === 'equals') ok = sval === t;
          else if (f.op === 'starts') ok = sval.startsWith(t);
          else if (f.op === 'ends') ok = sval.endsWith(t);
        }
        if (!ok) return false;
      }
      return true;
    });
  }

  function FilterButton({ col }) {
    const type = inferType(col);
    const isOpen = openKey === col.key;
    const isActive = !!filters[col.key];
    const [draft, setDraft] = React.useState(() => ({
      type,
      op: filters[col.key]?.op || '',
      v1: filters[col.key]?.v1 || '',
      v2: filters[col.key]?.v2 || ''
    }));

    React.useEffect(() => {
      if (!isOpen) return;
      setDraft({
        type,
        op: filters[col.key]?.op || '',
        v1: filters[col.key]?.v1 || '',
        v2: filters[col.key]?.v2 || ''
      });
    }, [isOpen, type, filters[col.key]?.op, filters[col.key]?.v1, filters[col.key]?.v2]);

    function clear() {
      setDraft({ type, op: '', v1: '', v2: '' });
      setFilters(prev => {
        const next = { ...prev };
        delete next[col.key];
        return next;
      });
      setOpenKey(null);
    }

    function apply() {
      if (!draft.op) {
        clear();
        return;
      }
      setFilters(prev => ({
        ...prev,
        [col.key]: {
          type,
          op: draft.op,
          v1: draft.v1,
          v2: draft.v2
        }
      }));
      setOpenKey(null);
    }

    const ops = (function () {
      if (type === 'number') {
        return [
          ['gt', '>'], ['gte', '≥'], ['eq', '='], ['lte', '≤'], ['lt', '<'], ['between', 'بین']
        ];
      }
      if (type === 'date') {
        return [
          ['after', 'بعد از'], ['before', 'قبل از'], ['on', 'در تاریخ'], ['between', 'بین']
        ];
      }
      return [
        ['contains', 'شامل'], ['equals', 'برابر با'], ['starts', 'شروع با'], ['ends', 'پایان با']
      ];
    })();

    function handleOpenClick(e) {
      e.stopPropagation();
      setOpenKey(isOpen ? null : col.key);
    }

    function handleKeyDown(e) {
      if (e.key === 'Enter') { e.preventDefault(); apply(); }
    }

    return (
      <div className="inline-block relative">
        <button
          type="button"
          aria-label="فیلتر"
          className={`transition p-1 rounded-md ${isActive ? 'text-primary-600 bg-primary-50 dark:bg-primary-900/30' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          onClick={handleOpenClick}
        >
          <span className="material-symbols-outlined text-[18px] align-middle">filter_list</span>
        </button>
        {isOpen ? (
          <Modal
            open={isOpen}
            onClose={() => setOpenKey(null)}
            title={col.title ? `فیلتر: ${col.title}` : 'فیلتر ستون'}
            maxWidth="sm:max-w-xs"
            footer={(
              <div className="flex w-full justify-between">
                 <button type="button" onClick={clear} className="text-xs text-red-500 hover:text-red-600 px-2">حذف فیلتر</button>
                 <button type="button" onClick={apply} className="btn btn-sm btn-primary">اعمال</button>
              </div>
            )}
          >
            <div className="space-y-3 filter-panel">
               <label className="flex flex-col gap-1 text-sm">
                <span className="text-gray-500">شرط</span>
                <select
                  value={draft.op || ''}
                  onChange={e => setDraft(p => ({ ...p, op: e.target.value }))}
                  className="input text-sm py-1.5"
                  autoFocus
                >
                  <option value="">— انتخاب کنید —</option>
                  {ops.map(([k, l]) => (<option key={k} value={k}>{l}</option>))}
                </select>
              </label>
              {(type === 'number' || type === 'date' || type === 'string') && draft.op && (
                <div className={"grid " + (draft.op === 'between' ? 'grid-cols-2 gap-2' : 'grid-cols-1 gap-0')}>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-gray-500">مقدار {draft.op === 'between' ? 'از' : ''}</span>
                    <input
                      type={type === 'number' ? 'number' : type === 'date' ? 'date' : 'text'}
                      value={draft.v1 || ''}
                      onChange={e => setDraft(p => ({ ...p, v1: e.target.value }))}
                      onKeyDown={handleKeyDown}
                      className="input text-sm py-1.5"
                    />
                  </label>
                  {draft.op === 'between' && (
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-gray-500">تا</span>
                      <input
                        type={type === 'number' ? 'number' : type === 'date' ? 'date' : 'text'}
                        value={draft.v2 || ''}
                        onChange={e => setDraft(p => ({ ...p, v2: e.target.value }))}
                        onKeyDown={handleKeyDown}
                        className="input text-sm py-1.5"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          </Modal>
        ) : null}
      </div>
    );
  }

  const normalizedRows = React.useMemo(() => rows.map(r => {
    const raw = {};
    columns.forEach(c => {
      raw[c.key] = r[c.dataIndex];
    });
    return { ...r, __raw: raw };
  }), [rows, columns]);

  const filteredRows = React.useMemo(() => applyFilters(normalizedRows), [normalizedRows, filters]);

  const activeFilters = Object.entries(filters).filter(([, f]) => !!f && !!f.op);

  function removeFilter(key) {
    setFilters(prev => {
       const next = {...prev};
       delete next[key];
       return next;
    });
  }

  return (
    <div className="space-y-3">
      {/* Active Filters Bar - UX Improvement */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center text-sm">
          <span className="text-gray-500 text-xs">فیلترهای فعال:</span>
          {activeFilters.map(([key, f]) => {
            const col = columns.find(c => c.key === key);
            return (
               <span key={key} className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 text-xs">
                 <span>{col?.title || key}: {f.op} {f.v1} {f.v2 ? `- ${f.v2}` : ''}</span>
                 <button onClick={() => removeFilter(key)} className="hover:text-red-500">
                    <span className="material-symbols-outlined text-[14px] align-middle">close</span>
                 </button>
               </span>
            )
          })}
          <button onClick={() => setFilters({})} className="text-xs text-red-600 hover:underline px-2">حذف همه</button>
        </div>
      )}

      <div className="table-wrapper bg-white dark:bg-gray-900 overflow-x-auto">
        <table className="table-modern">
          <thead>
            <tr>
              {columns.map(c => (
                <th key={c.key}>
                  <div className="flex items-center gap-2 justify-between">
                    <span>{c.title}</span>
                    <FilterButton col={c} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.length > 0
              ? filteredRows.map(r => (
                  <tr key={r[keyField] || Math.random()}>
                    {columns.map(c => (
                      <td key={c.key}>
                        {c.render ? c.render(r[c.dataIndex], r) : r[c.dataIndex]}
                      </td>
                    ))}
                  </tr>
                ))
              : (
                <tr>
                  <td colSpan={columns.length} className="p-8 text-center text-gray-500 italic">{empty}</td>
                </tr>
              )}
          </tbody>
        </table>
      </div>
      <div className="text-xs text-gray-500 px-1">
         تعداد رکورد: {filteredRows.length}
      </div>
    </div>
  );
}