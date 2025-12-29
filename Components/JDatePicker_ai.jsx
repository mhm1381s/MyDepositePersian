function JDatePicker_ai({label, value, onChange, name, placeholder='1403/01/01', required}) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState('');
  const pickerRef = React.useRef(null);

  // --- Calendar Logic Helpers (Embedded for independence) ---
  const gregorianToJalali = React.useCallback((gy, gm, gd) => {
    const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
    let jy = (gy <= 1600) ? 0 : 979;
    gy -= (gy <= 1600) ? 621 : 1600;
    let gy2 = (gm > 2) ? (gy + 1) : gy;
    let days = (365 * gy) + (Math.floor((gy2 + 3) / 4)) - (Math.floor((gy2 + 99) / 100)) + (Math.floor((gy2 + 399) / 400)) - 80 + gd + g_d_m[gm - 1];
    jy += 33 * Math.floor(days / 12053);
    days %= 12053;
    jy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
      jy += Math.floor((days - 1) / 365);
      days = (days - 1) % 365;
    }
    const jm = (days < 186) ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
    const jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
    return [jy, jm, jd];
  }, []);

  const jalaliToGregorian = React.useCallback((jy, jm, jd) => {
    let gy = (jy <= 979) ? 621 : 1600;
    jy -= (jy <= 979) ? 0 : 979;
    let days = (365 * jy) + ((Math.floor(jy / 33)) * 8) + (Math.floor(((jy % 33) + 3) / 4)) + 78 + jd + ((jm < 7) ? (jm - 1) * 31 : ((jm - 7) * 30) + 186);
    gy += 400 * Math.floor(days / 146097);
    days %= 146097;
    let leap = true;
    if (days >= 36525) {
      days--;
      gy += 100 * Math.floor(days / 36524);
      days %= 36524;
      if (days >= 365) days++;
      else leap = false;
    }
    gy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days >= 366) {
      leap = false;
      days--;
      gy += Math.floor(days / 365);
      days %= 365;
    }
    const g_d_m = [0, 31, ((leap || ((gy % 100 !== 0) && (gy % 4 === 0))) ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let gm = 0;
    for (let i = 0; i < 13 && days >= g_d_m[i]; i++) {
      days -= g_d_m[i];
      gm = i + 1;
    }
    const gd = days + 1;
    return [gy, gm, gd];
  }, []);

  const jalaliMonthLength = React.useCallback((jy, jm) => {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    const breaks = [1, 5, 9, 13, 17, 22, 26, 30];
    let jp = breaks[0];
    let jump = 0;
    for (let i = 1; i < breaks.length; i++) {
      const jm_temp = breaks[i];
      jump = jm_temp - jp;
      if (jy < jm_temp) break;
      jp = jm_temp;
    }
    const n = jy - jp;
    if (jump - n < 6) return 30;
    const aux = Math.floor(((n - 1) % 33) / 4);
    return ((((n - 1) % 33) % 4) === 0 && aux !== 0) ? 30 : 29;
  }, []);

  // --- State & Handlers ---
  
  const today = React.useMemo(() => {
    const now = new Date();
    const [jy, jm, jd] = gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate());
    return {jy, jm, jd};
  }, [gregorianToJalali]);

  const parseIsoValue = React.useCallback((val) => {
    if (!val) return null;
    const parts = val.split('-');
    if (parts.length !== 3) return null;
    const gy = parseInt(parts[0]);
    const gm = parseInt(parts[1]);
    const gd = parseInt(parts[2]);
    if (isNaN(gy) || isNaN(gm) || isNaN(gd)) return null;
    const [jy, jm, jd] = gregorianToJalali(gy, gm, gd);
    return {jy, jm, jd};
  }, [gregorianToJalali]);

  const selectedDate = React.useMemo(() => parseIsoValue(value), [value, parseIsoValue]);

  // Sync input value with prop value (formatting ISO to Jalali string)
  React.useEffect(() => {
    if (selectedDate) {
      const {jy, jm, jd} = selectedDate;
      setInputValue(`${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`);
    } else {
      setInputValue('');
    }
  }, [selectedDate]); // Intentionally not depending on inputValue to allow typing without forced re-render overwrites

  const [view, setView] = React.useState(() => {
    const date = selectedDate || today;
    return {jy: date.jy, jm: date.jm};
  });

  // When opening, sync view to current selected date
  React.useEffect(() => {
    if (open && selectedDate) {
      setView({jy: selectedDate.jy, jm: selectedDate.jm});
    }
  }, [open, selectedDate]);

  // Handle click outside to close
  React.useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleSelectDay = React.useCallback((day) => {
    const [gy, gm, gd] = jalaliToGregorian(view.jy, view.jm, day);
    const iso = `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
    onChange?.(iso);
    setOpen(false);
    // Input value will be updated by the useEffect observing 'value' prop
  }, [view, jalaliToGregorian, onChange]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    
    // Regex to validate and parse YYYY/MM/DD or YYYY-MM-DD
    // Accepting / and - and digits
    const match = val.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
    
    if (match) {
      const jy = parseInt(match[1]);
      const jm = parseInt(match[2]);
      const jd = parseInt(match[3]);

      if (jm >= 1 && jm <= 12 && jd >= 1 && jd <= 31) {
        // Basic validation passed, convert to Gregorian ISO
        const [gy, gm, gd] = jalaliToGregorian(jy, jm, jd);
        const iso = `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
        
        // Update parent
        onChange?.(iso);
        
        // Also update calendar view so if user opens it, it's on the right month
        setView({jy, jm});
      }
    } else if (val === '') {
      onChange?.('');
    }
  };

  const prevMonth = React.useCallback(() => {
    setView(v => {
      let jm = v.jm - 1;
      let jy = v.jy;
      if (jm < 1) {
        jm = 12;
        jy--;
      }
      return {jy, jm};
    });
  }, []);

  const nextMonth = React.useCallback(() => {
    setView(v => {
      let jm = v.jm + 1;
      let jy = v.jy;
      if (jm > 12) {
        jm = 1;
        jy++;
      }
      return {jy, jm};
    });
  }, []);

  const getFirstDayOfWeek = React.useCallback((jy, jm) => {
    const [gy, gm, gd] = jalaliToGregorian(jy, jm, 1);
    const date = new Date(gy, gm - 1, gd);
    return date.getDay();
  }, [jalaliToGregorian]);

  const calendarData = React.useMemo(() => {
    const firstWeekDay = getFirstDayOfWeek(view.jy, view.jm);
    const monthLen = jalaliMonthLength(view.jy, view.jm);
    const blanks = Array.from({length: (firstWeekDay + 1) % 7}, (_, i) => i);
    const days = Array.from({length: monthLen}, (_, i) => i + 1);
    return {blanks, days};
  }, [view, getFirstDayOfWeek, jalaliMonthLength]);

  const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];

  const DayCell = React.memo(({day}) => {
    const isSelected = selectedDate && selectedDate.jy === view.jy && selectedDate.jm === view.jm && selectedDate.jd === day;
    const isToday = today.jy === view.jy && today.jm === view.jm && today.jd === day;
    return (
      <button
        type="button"
        onClick={() => handleSelectDay(day)}
        className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium transition-all ${
          isSelected
            ? 'bg-primary-600 text-white shadow-md'
            : isToday
            ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
            : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
        }`}
      >
        {day}
      </button>
    );
  });

  return (
    <div className="flex flex-col gap-1.5 text-sm relative" ref={pickerRef}>
      {label && (
        <label className="text-gray-700 dark:text-gray-300 font-medium">
          {label}
          {required && <span className="text-red-500 mr-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        <input
          type="text"
          name={name}
          value={inputValue}
          onChange={handleInputChange}
          placeholder={placeholder}
          dir="ltr"
          className="input w-full h-10 pl-10 pr-3 text-center font-mono border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-950 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all placeholder:text-gray-400"
        />
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="absolute left-1 top-1 bottom-1 w-8 flex items-center justify-center text-gray-400 hover:text-primary-500 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          tabIndex={-1}
        >
          <span className="material-symbols-outlined text-xl">calendar_month</span>
        </button>
      </div>

      {open && (
        <div
          className="absolute z-50 top-full mt-2 right-0 w-80 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-xl p-4"
          role="dialog"
          aria-modal="true"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={prevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="material-symbols-outlined text-xl">chevron_right</span>
            </button>
            <div className="text-base font-bold text-gray-800 dark:text-gray-200">
              {monthNames[view.jm - 1]} {view.jy}
            </div>
            <button
              type="button"
              onClick={nextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="material-symbols-outlined text-xl">chevron_left</span>
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Week Days */}
            {weekDays.map((day, i) => (
              <div key={i} className="w-9 h-9 flex items-center justify-center text-xs font-bold text-gray-500 dark:text-gray-400">
                {day}
              </div>
            ))}
            {/* Blanks */}
            {calendarData.blanks.map(i => (
              <div key={`blank-${i}`} className="w-9 h-9" />
            ))}
            {/* Days */}
            {calendarData.days.map(day => (
              <DayCell key={day} day={day} />
            ))}
          </div>

          {/* Footer */}
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => {
                const [gy, gm, gd] = jalaliToGregorian(today.jy, today.jm, today.jd);
                const iso = `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
                onChange?.(iso);
                setOpen(false);
              }}
              className="w-full py-2 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
            >
              امروز: {today.jy}/{String(today.jm).padStart(2, '0')}/{String(today.jd).padStart(2, '0')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}