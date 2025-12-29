(function(){
  // Replace buggy converter with a verified Jalaali (jalaali-js) implementation
  // Source adapted from jalaali-js (Public Domain): https://github.com/jalaali/jalaali-js
  // Exposes: JalaliAI.{gregorianToJalali, jalaliToGregorian, pad, toIso, fromIso, toJalaliIso, monthLengthJalali, isLeapJalaali}
  if (window.JalaliAI && window.JalaliAI.__ok) return;

  function div(a, b){ return Math.floor(a / b); }

  function jalCal(jy){
    var breaks = [-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178];
    var bl = breaks.length;
    var gy = jy + 621;
    var leapJ = -14;
    var jp = breaks[0];
    var jm, jump, leap, n, i;
    if (jy < jp || jy >= breaks[bl-1])
      throw new Error('Invalid Jalaali year ' + jy);
    for (i = 1; i < bl; i += 1) {
      jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(jump % 33, 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div((n % 33) + 3, 4);
    if ((jump % 33) === 4 && jump - n === 4) leapJ += 1;
    var leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = ((n + 1) % 33) - 1;
    if (leap === -1) leap = 32;
    return { leap: leap, gy: gy, march: march };
  }

  function j2d(jy, jm, jd){
    var r = jalCal(jy);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }

  function d2j(jdn){
    var gy = d2g(jdn).gy;
    var jy = gy - 621;
    var r = jalCal(jy);
    var jdn1f = g2d(gy, 3, r.march);
    var k = jdn - jdn1f;
    var jm, jd;
    if (k >= 0) {
      if (k <= 185) { jm = 1 + div(k, 31); jd = (k % 31) + 1; return { jy: jy, jm: jm, jd: jd }; }
      else { k -= 186; jm = 7 + div(k, 30); jd = (k % 30) + 1; return { jy: jy, jm: jm, jd: jd }; }
    } else {
      jy -= 1;
      r = jalCal(jy);
      jdn1f = g2d(r.gy, 3, r.march);
      k = jdn - jdn1f;
      if (k >= 0) {
        if (k <= 185) { jm = 1 + div(k, 31); jd = (k % 31) + 1; return { jy: jy, jm: jm, jd: jd }; }
        else { k -= 186; jm = 7 + div(k, 30); jd = (k % 30) + 1; return { jy: jy, jm: jm, jd: jd }; }
      } else {
        // Should not happen
        return { jy: jy, jm: 1, jd: 1 };
      }
    }
  }

  function g2d(gy, gm, gd){
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4)
      + div(153 * ((gm + 9) % 12) + 2, 5)
      + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }

  function d2g(jdn){
    var j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    var i = div((j % 1461), 4) * 5 + 308;
    var gd = div((i % 153), 5) + 1;
    var gm = div(i, 153) % 12 + 1;
    var gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }

  function toJalaali(gy, gm, gd){ var j = d2j(g2d(gy, gm, gd)); return [j.jy, j.jm, j.jd]; }
  function toGregorian(jy, jm, jd){ var g = d2g(j2d(jy, jm, jd)); return [g.gy, g.gm, g.gd]; }

  function isLeapJalaali(jy){ return jalCal(jy).leap === 0; }

  function pad(n){ n = Number(n); return (n < 10 ? '0' : '') + n; }
  function toIso(gy, gm, gd){ return gy + '-' + pad(gm) + '-' + pad(gd); }
  function fromIso(iso){ if(!iso) return null; var p = String(iso).split('-'); if(p.length!==3) return null; return {y:+p[0], m:+p[1], d:+p[2]}; }
  function toJalaliIso(jy, jm, jd){ return jy + '/' + pad(jm) + '/' + pad(jd); }
  function monthLengthJalali(jy, jm){ if(jm <= 6) return 31; if(jm <= 11) return 30; return isLeapJalaali(jy) ? 30 : 29; }

  window.JalaliAI = {
    gregorianToJalali: toJalaali,
    jalaliToGregorian: toGregorian,
    pad: pad,
    toIso: toIso,
    fromIso: fromIso,
    toJalaliIso: toJalaliIso,
    monthLengthJalali: monthLengthJalali,
    isLeapJalaali: isLeapJalaali,
    __ok: true
  };
})();
