window.Util = {
  cls: (...x)=> x.filter(Boolean).join(' '),
  money: (n)=> new Intl.NumberFormat('fa-IR').format(Number(n||0)),
  required: (v)=> (v===undefined||v===null||String(v).trim()==='')? 'این فیلد الزامی است' : '',
  sanitize: (s)=> String(s||'').replace(/[<>]/g,''),
  tRole: (key)=> ({
    registrar:'ثبت‌کننده',
    reviewer:'بازبین',
    approver:'تأییدکننده',
    treasury:'رابط خزانه',
    auditor:'ممیز',
    admin:'مدیر سیستم'
  })[key] || key,
  tStatus: (st)=> ({
    Draft:'پیش‌نویس',
    Registered:'ارسال‌شده برای بازبینی',
    Active:'فعال',
    Adjusted:'اصلاح‌شده',
    Frozen:'مسدود',
    'Pending-Refund':'در انتظار استرداد',
    Refunded:'استرداد شد',
    Closed:'مختومه'
  })[st] || st,
  tVoucherStatus: (st)=> ({ Draft:'پیش‌نویس', Posted:'ثبت قطعی' })[st] || st,
  tBandLabel: (b)=> ({
    all:'همه',
    '0-30':'۰–۳۰',
    '31-60':'۳۱–۶۰',
    '61-90':'۶۱–۹۰',
    '90+':'۹۰+'
  })[b] || b,
  tOpType: (t)=> ({
    Voucher:'سند',
    Status:'وضعیت',
    DepositOp:'عملیات سپرده'
  })[t] || t
};
