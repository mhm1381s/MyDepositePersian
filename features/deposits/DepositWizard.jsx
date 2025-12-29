export default function DepositWizard() {
  const [activeTab, setActiveTab] = React.useState('base');
  const [completedSteps, setCompletedSteps] = React.useState(['base']);
  const [form, setForm] = React.useState({
    depositNumber: '',
    depositDate: '',
    type: 'نقدی',
    status: 'Draft',
    orgLevel: 'ستاد',
    orgUnit: 'ستاد',
    classification: '',
    balance: '0',
    note: '',
    bankName: '',
    branchName: '',
    accountNumber: '',
    iban: '',
    cardNumber: '',
    paymentTool: 'چک',
    trackingCode: '',
    transactionDate: '',
    ownerName: '',
    ownerType: 'حقوقی',
    nationalId: '',
    economicCode: '',
    voucherNumber: '',
    voucherDate: '',
    accountingDesc: '',
    treasuryType: 'دریافت',
    checkNumber: '',
    checkDate: '',
    maturityDate: '',
    blockedAmount: '0',
    operationType: 'دریافت',
    operationFlowDesc: '',
    multiSig: false,
    lockAfterSave: true
  });
  const [rows, setRows] = React.useState([]);
  const [errors, setErrors] = React.useState({});
  const [sumOpen, setSumOpen] = React.useState(false);
  const [formulaOpen, setFormulaOpen] = React.useState(false);

  const steps = React.useMemo(
    () => [
      { id: 'base', label: 'ایجاد سپرده' },
      { id: 'bank', label: 'اطلاعات بانکی' },
      { id: 'operation', label: 'نوع عملیات' },
      { id: 'maturity', label: 'سررسید' },
      { id: 'files', label: 'پیوست‌ها' },
      { id: 'review', label: 'مرور و ثبت' }
    ],
    []
  );

  const detailColumns = React.useMemo(
    () => [
      { key: 'number', title: 'ردیف', dataIndex: 'number', width: '60px' },
      { key: 'organizationCode', title: 'کد تفصیلی', dataIndex: 'organizationCode' },
      {
        key: 'amount',
        title: 'مبلغ (ریال)',
        dataIndex: 'amount',
        render: (v) => (v || 0).toLocaleString('en-US')
      },
      { key: 'date', title: 'تاریخ', dataIndex: 'date' },
      { key: 'backScore', title: 'کد پیگیری', dataIndex: 'backScore' },
      { key: 'description', title: 'شرح / توضیحات', dataIndex: 'description', width: '30%' }
    ],
    []
  );

  const setField = React.useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const formatNumber = (num) => {
    const n = Number(num || 0);
    return isNaN(n) ? 0 : n.toLocaleString('en-US');
  };

  const parseNumber = (str) => {
    const cleaned = String(str == null ? '' : str).replace(/,/g, '');
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
  };

  const totalBalance = React.useMemo(() => parseNumber(form.balance), [form.balance]);

  const totalAmountRows = React.useMemo(
    () => rows.reduce((sum, r) => sum + (r.amount || 0), 0),
    [rows]
  );

  const handleAddRow = React.useCallback(() => {
    const amountNum = parseNumber(form.amount || form.balance || 0);
    if (!(amountNum > 0)) {
      if (window.Toast?.error) Toast.error('مبلغ ردیف نامعتبر است');
      return;
    }
    const newRow = {
      id: String(Date.now()) + '-' + String(Math.random()).slice(2, 8),
      number: rows.length + 1,
      backScore: 'BS-' + String(rows.length + 1).padStart(3, '0'),
      amount: amountNum,
      date: new Date().toLocaleDateString('fa-IR'),
      organizationCode: 'ORG-' + Math.floor(Math.random() * 1000),
      description: form.note || 'بدون توضیح'
    };
    setRows((prev) => prev.concat(newRow));
  }, [form.amount, form.balance, form.note, rows.length]);

  const handleDeleteLastRow = React.useCallback(() => {
    if (!rows.length) return;
    setRows((prev) => prev.slice(0, prev.length - 1));
  }, [rows.length]);

  const finish = React.useCallback(() => {
    if (!form.orgUnit) {
      Toast?.error?.('واحد سازمانی را وارد کنید');
      return;
    }
    const balanceValue = Number(form.balance || 0);
    if (!(balanceValue > 0)) {
      Toast?.error?.('مبلغ سپرده نامعتبر است');
      return;
    }
    if (!form.classification) {
      Toast?.error?.('طبقه‌بندی حساب را انتخاب کنید');
      return;
    }
    if (!form.operationType) {
      Toast?.error?.('نوع عملیات را مشخص کنید');
      return;
    }
    if (window.confirm('آیا از ثبت نهایی اطمینان دارید؟')) {
      let category = form.category || '';
      if (!category) {
        if (form.classification === 'expense') category = 'cost';
        else if (form.classification === 'capital') category = 'capital';
      }
      const input = {
        ...form,
        category,
        balance: balanceValue,
        status: form.status || 'Draft',
        details: rows
      };
      try {
        if (window.Store && typeof Store.createDeposit === 'function') {
          const created = Store.createDeposit(input);
          if (!created) {
            Toast?.error?.('خطا در ثبت سپرده');
            return;
          }
        } else {
          console.log('Submitting Form (no Store.createDeposit):', input);
        }
        Toast?.success?.('سپرده با موفقیت ثبت شد');
        Router.go('/deposits');
      } catch (e) {
        console.error(e);
        Toast?.error?.('خطا در ثبت سپرده');
      }
    }
  }, [form, rows]);

  const goToNextStep = React.useCallback(
    (currentId) => {
      setCompletedSteps((prev) => (prev.includes(currentId) ? prev : prev.concat(currentId)));
      const idx = steps.findIndex((s) => s.id === currentId);
      if (idx === -1) return;
      const next = steps[idx + 1];
      if (next) {
        setActiveTab(next.id);
      }
    },
    [steps]
  );

  const renderBaseTab = () => (
    <div className="space-y-4">
      {/* اطلاعات پایه و مالی */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">
          <span className="material-symbols-outlined text-blue-600 text-xl">assignment</span>
          <h2 className="font-bold text-sm text-gray-700 dark:text-gray-200">اطلاعات پایه و مالی</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
          <Input
            label="شماره سند/سپرده"
            value={form.depositNumber}
            onChange={(v) => setField('depositNumber', v)}
            placeholder="Auto-Gen"
            className="w-full"
          />
          <div className="mt-1">
            <JDatePicker_ai
              label="تاریخ افتتاح"
              value={form.depositDate}
              onChange={(iso) => setField('depositDate', iso)}
              name="depositDate"
              placeholder="1403/01/01"
            />
          </div>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-gray-600 dark:text-gray-400">نوع سپرده</span>
            <select
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
              value={form.type}
              onChange={(e) => setField('type', e.target.value)}
            >
              <option value="نقدی">نقدی</option>
              <option value="بانکی">بانکی</option>
              <option value="پیش پرداخت">پیش پرداخت</option>
              <option value="تضمینی">تضمینی</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-gray-600 dark:text-gray-400">سطح سازمانی</span>
            <select
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
              value={form.orgLevel}
              onChange={(e) => setField('orgLevel', e.target.value)}
            >
              <option value="ستاد">ستاد کل</option>
              <option value="استان">اداره کل استان</option>
              <option value="منطقه">منطقه/ناحیه</option>
              <option value="مدرسه">واحد آموزشی</option>
            </select>
          </label>
          <Input
            label="واحد سازمانی"
            value={form.orgUnit}
            onChange={(v) => setField('orgUnit', v)}
            placeholder="نام واحد..."
            required
          />
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-gray-600 dark:text-gray-400">طبقه بندی حساب</span>
            <select
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
              value={form.classification}
              onChange={(e) => setField('classification', e.target.value)}
            >
              <option value="">انتخاب کنید...</option>
              <option value="expense">هزینه ای</option>
              <option value="capital">سرمایه ای</option>
              <option value="insurance">بیمه و مالیات</option>
              <option value="blocked">وجوه مسدود شده</option>
              <option value="others">سایر منابع</option>
            </select>
          </label>
          <Input
            label="مبلغ کل (ریال)"
            value={formatNumber(form.balance)}
            onChange={(v) => setField('balance', parseNumber(v))}
            placeholder="0"
            className="font-mono text-left dir-ltr"
          />
          <div className="flex flex-col justify-end pb-1">
            <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-200">
              <span className="font-bold">جمع اقلام:</span>
              <span
                className={
                  totalAmountRows !== totalBalance
                    ? 'text-red-500 font-mono'
                    : 'text-green-600 font-mono'
                }
              >
                {totalAmountRows.toLocaleString('en-US')}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-gray-600 dark:text-gray-400">شرح سند / توضیحات</span>
            <textarea
              className="w-full min-h-[60px] rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
              placeholder="توضیحات تکمیلی سند..."
              value={form.note}
              onChange={(e) => setField('note', e.target.value)}
            />
          </label>
        </div>
      </div>

      {/* مشخصات صاحب سپرده / ذینفع */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center gap-2 mb-4 border-b pb-3 border-gray-100 dark:border-gray-700">
          <span className="material-symbols-outlined text-amber-600 text-xl">person_pin</span>
          <h2 className="font-bold text-sm text-gray-800 dark:text-white">مشخصات صاحب سپرده / ذینفع</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-gray-600">نوع شخص</span>
            <div className="flex gap-4 mt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="ownerType"
                  value="حقیقی"
                  checked={form.ownerType === 'حقیقی'}
                  onChange={() => setField('ownerType', 'حقیقی')}
                />
                <span>حقیقی</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="ownerType"
                  value="حقوقی"
                  checked={form.ownerType === 'حقوقی'}
                  onChange={() => setField('ownerType', 'حقوقی')}
                />
                <span>حقوقی</span>
              </label>
            </div>
          </label>
          <Input
            label="نام صاحب سپرده"
            value={form.ownerName}
            onChange={(v) => setField('ownerName', v)}
            placeholder="جستجو..."
          />
          <Input
            label="شناسه ملی / کد ملی"
            value={form.nationalId}
            onChange={(v) => setField('nationalId', v)}
            className="font-mono"
          />
          <Input
            label="کد اقتصادی"
            value={form.economicCode}
            onChange={(v) => setField('economicCode', v)}
            className="font-mono"
          />
          <Input
            label="مرجع صدور"
            value="سازمان ثبت شرکت‌ها"
            readOnly={true}
            className="bg-gray-50"
          />
        </div>
      </div>

      {/* اطلاعات حسابداری */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center gap-2 mb-4 border-b pb-3 border-gray-100 dark:border-gray-700">
          <span className="material-symbols-outlined text-indigo-600 text-xl">receipt_long</span>
          <h2 className="font-bold text-sm text-gray-800 dark:text-white">اطلاعات حسابداری</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Input
            label="شماره سند حسابداری"
            value={form.voucherNumber}
            onChange={(v) => setField('voucherNumber', v)}
            placeholder="Document No"
          />
          <div className="mt-1">
            <JDatePicker_ai
              label="تاریخ سند"
              value={form.voucherDate}
              onChange={(v) => setField('voucherDate', v)}
              name="voucherDate"
            />
          </div>
          <label className="flex flex-col gap-1.5 text-xs md:col-span-2 lg:col-span-3">
            <span className="font-medium text-gray-600 dark:text-gray-400">شرح سند حسابداری</span>
            <textarea
              className="w-full min-h-[60px] rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
              placeholder="شرح سند..."
              value={form.accountingDesc}
              onChange={(e) => setField('accountingDesc', e.target.value)}
            />
          </label>
        </div>
      </div>

      {/* اقلام و ردیف‌ها */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col h-[500px]">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-600">table_rows</span>
            <h3 className="font-bold text-sm text-gray-700 dark:text-gray-200">اقلام و ردیف ها</h3>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center px-2">
              <span className="text-xs text-gray-500 ml-2">مبلغ ردیف:</span>
              <input
                type="text"
                className="w-32 bg-white dark:bg-gray-800 border border-gray-300 rounded px-2 py-1 text-xs font-mono"
                value={formatNumber(form.amount)}
                onChange={(e) => setField('amount', parseNumber(e.target.value))}
                placeholder="ریال"
              />
            </div>
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <Button variant="ghost" size="sm" onClick={() => setSumOpen(true)}>
              <span className="material-symbols-outlined text-lg">functions</span>
              مجموع
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setFormulaOpen(true)}>
              <span className="material-symbols-outlined text-lg">calculate</span>
              فرمول
            </Button>
            <Button
              variant="danger-ghost"
              size="sm"
              onClick={handleDeleteLastRow}
              title="حذف ردیف آخر"
            >
              <span className="material-symbols-outlined text-lg">delete</span>
            </Button>
            <Button variant="primary" size="sm" onClick={handleAddRow} className="shadow-sm">
              <span className="material-symbols-outlined text-lg">add</span>
              افزودن
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-0 relative">
          <Table
            columns={detailColumns}
            rows={rows}
            keyField="id"
            empty={"ردیفی ثبت نشده است.\nاز نوار ابزار بالا جهت افزودن استفاده کنید."}
            className="w-full"
          />
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button variant="primary" onClick={() => goToNextStep('base')} className="min-w-[140px]">
          تایید و ادامه به اطلاعات بانکی
        </Button>
      </div>
    </div>
  );

  const renderBankTab = () => (
    <div className="space-y-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-2 mb-6 border-b pb-4">
          <span className="material-symbols-outlined text-green-600 text-2xl">account_balance</span>
          <h2 className="font-bold text-lg text-gray-800 dark:text-white">اطلاعات حساب و تراکنش بانکی</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-gray-600">نام بانک</span>
            <select
              className="input-std"
              value={form.bankName}
              onChange={(e) => setField('bankName', e.target.value)}
            >
              <option value="">انتخاب بانک...</option>
              <option value="mellat">بانک ملت</option>
              <option value="melli">بانک ملی</option>
              <option value="saderat">بانک صادرات</option>
            </select>
          </label>
          <Input
            label="شعبه"
            value={form.branchName}
            onChange={(v) => setField('branchName', v)}
            placeholder="کد یا نام شعبه"
          />
          <Input
            label="شماره حساب"
            value={form.accountNumber}
            onChange={(v) => setField('accountNumber', v)}
            className="font-mono"
          />
          <Input
            label="شماره شبا (IR)"
            value={form.iban}
            onChange={(v) => setField('iban', v)}
            className="font-mono dir-ltr"
            placeholder="IR..."
          />
          <Input
            label="شماره کارت"
            value={form.cardNumber}
            onChange={(v) => setField('cardNumber', v)}
            className="font-mono"
          />
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-medium text-gray-600">ابزار پرداخت</span>
            <select
              className="input-std"
              value={form.paymentTool}
              onChange={(e) => setField('paymentTool', e.target.value)}
            >
              <option value="check">چک</option>
              <option value="cash">نقد</option>
              <option value="transfer">حواله پایا/ساتنا</option>
            </select>
          </label>
          <Input
            label="کد رهگیری / ارجاع"
            value={form.trackingCode}
            onChange={(v) => setField('trackingCode', v)}
          />
          <div className="mt-1">
            <JDatePicker_ai
              label="تاریخ تراکنش"
              value={form.transactionDate}
              onChange={(v) => setField('transactionDate', v)}
              name="transactionDate"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button variant="ghost" onClick={() => setActiveTab('base')} className="min-w-[120px]">
          بازگشت به ایجاد سپرده
        </Button>
        <Button variant="primary" onClick={() => goToNextStep('bank')} className="min-w-[140px]">
          تایید و ادامه به نوع عملیات
        </Button>
      </div>
    </div>
  );

  const renderOperationTab = () => {
    const operationOptions = [
      'دریافت',
      'افزایش',
      'کاهش',
      'استرداد',
      'انتقال',
      'تمدید',
      'ظبط',
      'آزادسازی'
    ];
    return (
      <div className="space-y-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-2 mb-6 border-b pb-4">
            <span className="material-symbols-outlined text-purple-600 text-2xl">schema</span>
            <h2 className="font-bold text-lg text-gray-800 dark:text-white">نوع عملیات و روند آن</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-medium text-gray-600 dark:text-gray-300">نوع عملیات روی سپرده</span>
              <select
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                value={form.operationType}
                onChange={(e) => setField('operationType', e.target.value)}
              >
                {operationOptions.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </label>
            <div className="text-xs bg-gray-50 dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-primary-500 text-base">info</span>
                <span className="font-semibold text-gray-700 dark:text-gray-200">راهنمای نوع عملیات</span>
              </div>
              <ul className="list-disc pr-5 space-y-1 text-gray-600 dark:text-gray-300">
                <li>دریافت: ثبت اولیه وجوه و ایجاد مانده سپرده.</li>
                <li>افزایش / کاهش: اصلاح مانده بدون تغییر در ماهیت سپرده.</li>
                <li>استرداد / آزادسازی: بازگرداندن وجوه به ذینفع.</li>
                <li>انتقال: جابجایی مانده بین سپرده‌ها یا واحدها.</li>
                <li>تمدید: ادامه اعتبار سپرده در سررسید جدید.</li>
                <li>ظبط: انتقال وجوه به درآمد یا حساب‌های مرتبط طبق مقررات.</li>
              </ul>
            </div>
          </div>
          <div className="mt-6">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-medium text-gray-600 dark:text-gray-300">توضیح روند عملیات / مستندات تصمیم</span>
              <textarea
                className="w-full min-h-[80px] rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                placeholder="به طور خلاصه روند انجام این عملیات، مرجع مجوز، شماره ابلاغ/مصوبه و سایر توضیحات مرتبط را ثبت کنید..."
                value={form.operationFlowDesc}
                onChange={(e) => setField('operationFlowDesc', e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="flex justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button variant="ghost" onClick={() => setActiveTab('bank')} className="min-w-[120px]">
            بازگشت به اطلاعات بانکی
          </Button>
          <Button variant="primary" onClick={() => goToNextStep('operation')} className="min-w-[140px]">
            تایید و ادامه به سررسید
          </Button>
        </div>
      </div>
    );
  };

  const renderCommonTab = (title, icon, content, currentId, prevId, nextLabel, nextId) => (
    <div className="space-y-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col items-center justify-center min-h-[400px] text-gray-500">
        <span className="material-symbols-outlined text-6xl mb-4 opacity-50">{icon}</span>
        <h3 className="text-xl font-bold text-gray-700 mb-2">{title}</h3>
        <p className="text-sm mb-4">فرم‌های مربوط به {title} در این بخش نمایش داده می‌شوند.</p>
        {content}
      </div>
      <div className="flex justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        {prevId ? (
          <Button variant="ghost" onClick={() => setActiveTab(prevId)} className="min-w-[120px]">
            بازگشت
          </Button>
        ) : <span />}
        {nextId && (
          <Button variant="primary" onClick={() => goToNextStep(currentId)} className="min-w-[140px]">
            {nextLabel}
          </Button>
        )}
      </div>
    </div>
  );

  const handleTabClick = React.useCallback((id) => {
    setActiveTab(id);
  }, []);

  return (
    <section className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden dir-rtl">
      {/* هدر صفحه */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="page-title-icon bg-blue-50 text-blue-600 p-2 rounded-lg">
            <span className="material-symbols-outlined">add_card</span>
          </div>
          <h1 className="text-lg font-bold text-gray-800 dark:text-white">
            ثبت سپرده جدید{' '}
            <span className="text-xs font-normal text-gray-500 mr-2">(فرم جامع مدیر ارشد)</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <a href="#/deposits">
            <Button variant="ghost" className="text-gray-500">
              <span className="material-symbols-outlined">arrow_forward</span>
              بازگشت
            </Button>
          </a>
        </div>
      </header>

      {/* نوار گام‌ها (فقط نمایش، بدون سوییچ دستی) */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 overflow-x-auto">
        <div className="flex items-center min-w-max">
          {steps.map((step, idx) => {
            const isActive = activeTab === step.id;
            const isDone = completedSteps.includes(step.id) && !isActive;
            return (
              <div key={step.id} className="flex items-center">
                <div
                  className={
                    'flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors ' +
                    (isActive
                      ? 'bg-blue-50 text-blue-700 ring-2 ring-blue-500 ring-offset-2'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'text-gray-500')
                  }
                >
                  <div
                    className={
                      'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ' +
                      (isActive
                        ? 'bg-blue-600 text-white'
                        : isDone
                        ? 'bg-emerald-500 text-white'
                        : 'bg-gray-200 text-gray-600')
                    }
                  >
                    {idx + 1}
                  </div>
                  <span className="text-xs font-medium whitespace-nowrap">{step.label}</span>
                </div>
                {idx < steps.length - 1 && <div className="w-8 h-px bg-gray-300 mx-2" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* محتوای اصلی */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-[1600px] mx-auto">
          {activeTab === 'base' && renderBaseTab()}
          {activeTab === 'bank' && renderBankTab()}
          {activeTab === 'operation' && renderOperationTab()}
          {activeTab === 'maturity' &&
            renderCommonTab(
              'سررسید و تعهدات',
              'event_repeat',
              <div className="mt-4 w-full max-w-lg space-y-4">
                <JDatePicker_ai label="تاریخ سررسید" />
                <Input label="مبلغ مسدود شده" placeholder="0" className="font-mono" />
              </div>,
              'maturity',
              'operation',
              'تایید و ادامه به پیوست‌ها',
              'files'
            )}
          {activeTab === 'files' &&
            renderCommonTab(
              'پیوست‌ها',
              'attachment',
              <Button variant="outline">آپلود مدارک</Button>,
              'files',
              'maturity',
              'تایید و ادامه به مرور نهایی',
              'review'
            )}
          {activeTab === 'review' &&
            renderCommonTab(
              'مرور و ثبت نهایی',
              'verified',
              <p className="text-green-600 font-bold">همه اطلاعات آماده ثبت است</p>,
              'review',
              'files',
              null,
              null
            )}
        </div>
      </main>

      {/* فوتر اکشن‌ها */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 px-6 flex items-center justify-between shrink-0 z-10">
        <div className="text-xs text-gray-500">
          وضعیت: <span className="font-medium text-amber-600">پیش نویس</span>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => Router.go('/deposits')}
            className="min-w-[100px]"
          >
            انصراف
          </Button>
          <Button variant="outline" className="min-w-[100px] text-gray-600">
            ذخیره موقت
          </Button>
          {activeTab === 'review' && (
            <Button
              variant="primary"
              onClick={finish}
              className="min-w-[120px] shadow-lg shadow-primary-500/20"
            >
              <span className="material-symbols-outlined">save</span>
              ثبت قطعی
            </Button>
          )}
        </div>
      </footer>

      {/* مودال‌ها */}
      <Modal open={sumOpen} onClose={() => setSumOpen(false)} title="مجموع ستون مبلغ">
        <div className="p-6 text-center space-y-2">
          <p className="text-sm text-muted">مجموع مبالغ ردیف‌های وارد شده:</p>
          <p className="text-3xl font-bold text-primary-600 font-mono tracking-tight">
            {totalAmountRows.toLocaleString('en-US')}
            <span className="text-sm mr-2 font-normal text-gray-500">ریال</span>
          </p>
        </div>
      </Modal>
      <Modal open={formulaOpen} onClose={() => setFormulaOpen(false)} title="دستیار فرمول">
        <div className="p-4 space-y-2 text-xs">
          <div className="alert alert-info flex items-start gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg">
            <span className="material-symbols-outlined">info</span>
            در حال حاضر فقط توابع پایه فعال هستند.
          </div>
          <div className="grid gap-2 mt-2">
            <Button
              variant="ghost"
              className="w-full justify-start border border-gray-200"
              onClick={() => setSumOpen(true)}
            >
              SUM() - محاسبه مجموع
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start border border-gray-200 opacity-50"
              disabled
            >
              TAX() - محاسبه مالیات (به‌زودی)
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
