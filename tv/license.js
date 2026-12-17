/* Seba IPTV Player - 7 day demo + activation codes (same codes as Android / iOS).
   Only the PUBLIC key is here; codes are made with Seba_Kodegenerator.html. */
var License = (function () {
  'use strict';
  var TRIAL_DAYS = 7;
  var CONTACT_LINK = 'https://www.sebasoftware.com/';
  var LICENSE_SERVER = 'https://seba-license.baturserdar83.workers.dev';   // tells the TV when a purchase is done          // optional text shown on the activation screen, e.g. a phone number
  var PUB_B64 = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEvWoi020ZPIjI1uMdaARcb/6EEQlv0Cco46RR1+aoaM8cBiKu53Z+OYeJ1HVK4raYkW3E8vGSsGh5yCyJa48eWg==';
  var DAY = 86400000, EPOCH_2020 = 1577836800000;
  var da = false;   // English only
  function tr(d, e) { return da ? d : e; }

  function get(k) { try { return localStorage.getItem('lic_' + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem('lic_' + k, v); } catch (e) {} }

  function utf8(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    var out = [], u = unescape(encodeURIComponent(s));
    for (var i = 0; i < u.length; i++) out.push(u.charCodeAt(i));
    return new Uint8Array(out);
  }
  function b64(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function concat(a, b) { var o = new Uint8Array(a.length + b.length); o.set(a, 0); o.set(b, a.length); return o; }

  // ---- SHA-256 (plain JS, works on every TV)
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,
    0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,
    0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,
    0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,
    0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function sha256(msg) {
    var l = msg.length, nb = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(nb);
    m.set(msg); m[l] = 0x80;
    var bits = l * 8;
    m[nb - 4] = (bits >>> 24) & 255; m[nb - 3] = (bits >>> 16) & 255; m[nb - 2] = (bits >>> 8) & 255; m[nb - 1] = bits & 255;
    m[nb - 5] = Math.floor(l / 0x20000000) & 255;
    var h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], w = new Array(64);
    for (var off = 0; off < nb; off += 64) {
      for (var i = 0; i < 16; i++) w[i] = (m[off+4*i] << 24) | (m[off+4*i+1] << 16) | (m[off+4*i+2] << 8) | m[off+4*i+3];
      for (i = 16; i < 64; i++) {
        var a0 = w[i-15], a1 = w[i-2];
        var s0 = ((a0 >>> 7) | (a0 << 25)) ^ ((a0 >>> 18) | (a0 << 14)) ^ (a0 >>> 3);
        var s1 = ((a1 >>> 17) | (a1 << 15)) ^ ((a1 >>> 19) | (a1 << 13)) ^ (a1 >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var t1 = (hh + S1 + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var t2 = (S0 + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
      h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
    }
    var out = new Uint8Array(32);
    for (i = 0; i < 8; i++) { out[4*i] = (h[i] >>> 24) & 255; out[4*i+1] = (h[i] >>> 16) & 255; out[4*i+2] = (h[i] >>> 8) & 255; out[4*i+3] = h[i] & 255; }
    return out;
  }

  // ---- ECDSA P-256 check with BigInt (newer TVs) - used when WebCrypto is missing
  function jsVerify(msg, sig, pub) {
    if (typeof BigInt === 'undefined') return false;
    var B = BigInt, Z = B(0), ONE = B(1), TWO = B(2), THREE = B(3);
    var p = B('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
    var n = B('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
    var G = [B('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
             B('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
    function big(bytes) { var hx = '0x'; for (var i = 0; i < bytes.length; i++) hx += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16); return B(hx); }
    function md(x, m) { var r = x % m; return r < Z ? r + m : r; }
    function pw(b, e, m) { var r = ONE; b = md(b, m); while (e > Z) { if (e & ONE) r = r * b % m; b = b * b % m; e = e >> ONE; } return r; }
    function inv(x, m) { return pw(x, m - TWO, m); }
    function add(P, Q) {
      if (!P) return Q; if (!Q) return P;
      var l;
      if (P[0] === Q[0]) {
        if (md(P[1] + Q[1], p) === Z) return null;
        l = md((THREE * P[0] * P[0] - THREE) * inv(TWO * P[1], p), p);
      } else {
        l = md((Q[1] - P[1]) * inv(md(Q[0] - P[0], p), p), p);
      }
      var x = md(l * l - P[0] - Q[0], p);
      return [x, md(l * (P[0] - x) - P[1], p)];
    }
    function mul(k, P) { var R = null; while (k > Z) { if (k & ONE) R = add(R, P); P = add(P, P); k = k >> ONE; } return R; }
    var Q = [big(pub.subarray(pub.length - 64, pub.length - 32)), big(pub.subarray(pub.length - 32))];
    var r = big(sig.subarray(0, 32)), s = big(sig.subarray(32, 64));
    if (r <= Z || r >= n || s <= Z || s >= n) return false;
    var e = big(sha256(msg)), w = inv(s, n);
    var X = add(mul(md(e * w, n), G), mul(md(r * w, n), Q));
    return !!X && md(X[0], n) === r;
  }

  function ecdsaVerify(msg, sig) {
    var pub = b64(PUB_B64);
    var c = window.crypto || window.msCrypto;
    var subtle = c && (c.subtle || c.webkitSubtle);
    if (subtle && subtle.importKey) {
      try {
        return subtle.importKey('spki', pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
          .then(function (k) { return subtle.verify({ name: 'ECDSA', hash: { name: 'SHA-256' } }, k, sig, msg); })
          .catch(function () { return jsVerify(msg, sig, pub); });
      } catch (e) { /* fall through */ }
    }
    return Promise.resolve(jsVerify(msg, sig, pub));
  }

  function base32(s) {
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567', out = [], buf = 0, bits = 0;
    s = s.toUpperCase();
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (' -=\n\r\t'.indexOf(ch) >= 0) continue;
      var v = A.indexOf(ch);
      if (v < 0) return null;
      buf = ((buf << 5) | v) & 0xFFFF; bits += 5;
      if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); }
    }
    return new Uint8Array(out);
  }

  // ---- device id: random seed kept on the TV
  function seed() {
    var s = get('seed');
    if (!s) {
      var r = new Uint8Array(16);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r);
      else for (var i = 0; i < 16; i++) r[i] = Math.floor(Math.random() * 256);
      s = '';
      for (i = 0; i < 16; i++) s += (r[i] < 16 ? '0' : '') + r[i].toString(16);
      set('seed', s);
    }
    return s;
  }
  // LG's own device id (stays the same after a re-install) – used for the seed on new installs
  function lgUdid() {
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      setTimeout(function () { finish(null); }, 2000);
      try {
        if (typeof PalmServiceBridge === 'undefined') { finish(null); return; }
        var bridge = new PalmServiceBridge();
        window.__sebaBridge = bridge;
        bridge.onservicecallback = function (msg) {
          try {
            var r = JSON.parse(msg), list = r.idList || [];
            for (var i = 0; i < list.length; i++) if (list[i].idType === 'LGUDID' && list[i].idValue) { finish(String(list[i].idValue)); return; }
          } catch (e) { /* ignore */ }
          finish(null);
        };
        bridge.call('luna://com.webos.service.sm/deviceid/getIDs', JSON.stringify({ idType: ['LGUDID'] }));
      } catch (e) { finish(null); }
    });
  }
  function titanId() {
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) { if (!done) { done = true; resolve(v); } }
      function read() {
        try { var d = window.DeviceInfo && window.DeviceInfo.Product && window.DeviceInfo.Product.deviceID; return d && d !== 'unknown' ? String(d) : null; } catch (e) { return null; }
      }
      if (read()) { finish(read()); return; }
      setTimeout(function () { finish(read()); }, 3000);
      try {
        var sc = document.createElement('script');
        sc.src = 'https://partners.titanos.tv/static/device-info-sdk.js';
        sc.onload = function () { setTimeout(function () { finish(read()); }, 300); };
        sc.onerror = function () { finish(null); };
        document.head.appendChild(sc);
      } catch (e) { finish(null); }
    });
  }
  /** Call once at start-up, before deviceId() */
  function init() {
    if (get('seed')) return Promise.resolve();
    // Titan OS (Philips / JVC): the TV's own device id via Titan's Device Info script
    if (/TitanOS\/|SmartTvA\//i.test(navigator.userAgent || '')) {
      return titanId().then(function (t) { if (t && !get('seed')) set('seed', 'titan:' + t); });
    }
    // Hisense VIDAA: the TV's own device id (stays the same after a re-install)
    try {
      if (typeof window.Hisense_GetDeviceID === 'function') {
        var hid = window.Hisense_GetDeviceID();
        if (hid) { set('seed', 'vidaa:' + hid); return Promise.resolve(); }
      }
    } catch (e) { /* fall back below */ }
    return lgUdid().then(function (u) { if (u && !get('seed')) set('seed', 'lg:' + u); });
  }

  /** Asks the licence server if this device has been paid for. Promise of a code or null. */
  function lookup() {
    return new Promise(function (resolve) {
      try {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', LICENSE_SERVER + '/lookup?device=' + encodeURIComponent(deviceId()), true);
        xhr.timeout = 10000;
        xhr.onload = function () {
          try { var j = JSON.parse(xhr.responseText); resolve(j && j.found && j.code ? j.code : null); } catch (e) { resolve(null); }
        };
        xhr.onerror = xhr.ontimeout = function () { resolve(null); };
        xhr.send();
      } catch (e) { resolve(null); }
    });
  }

  function devHash() { return sha256(utf8('seba:' + seed())).subarray(0, 4); }
  function deviceId() {
    var h = devHash(), s = '';
    for (var i = 0; i < 4; i++) s += (h[i] < 16 ? '0' : '') + h[i].toString(16);
    s = s.toUpperCase();
    return s.substr(0, 4) + '-' + s.substr(4, 4);
  }

  // ---- demo clock that does not go back when the date is changed
  function now() {
    var real = Date.now(), last = parseFloat(get('last_seen') || '0') || 0, eff = Math.max(real, last);
    if (eff !== last) set('last_seen', String(eff));
    return eff;
  }
  function firstRun(n) {
    var a = parseFloat(get('first_run') || '0') || 0, b = parseFloat(get('first_run2') || '0') || 0;
    var vals = [a, b].filter(function (x) { return x > 0; });
    var f = vals.length ? Math.min.apply(null, vals) : n;
    if (a !== f) set('first_run', String(f));
    if (b !== f) set('first_run2', String(f));
    return f;
  }

  function verify(code, t) {
    var bad = { ok: false, error: tr('Ugyldig kode. Tjek at hele koden er skrevet rigtigt.', 'Invalid code. Check that the whole code was typed correctly.') };
    var bytes = base32(code || '');
    if (!bytes || bytes.length < 71 || bytes[0] !== 1) return Promise.resolve(bad);
    var payload = bytes.subarray(0, 7), sig = bytes.subarray(7, 71);
    return ecdsaVerify(concat(utf8('SEBA-LIC-1'), payload), sig).then(function (ok) {
      if (!ok) return bad;
      var dev = payload.subarray(3, 7), mine = devHash(), any = true, same = true;
      for (var i = 0; i < 4; i++) { if (dev[i] !== 0) any = false; if (dev[i] !== mine[i]) same = false; }
      if (!any && !same) return { ok: false, error: tr('Koden hører til en anden enhed.', 'This code belongs to another device.') };
      var day = (payload[1] << 8) | payload[2];
      if (day === 0xFFFF) return { ok: true, lifetime: true };
      var end = EPOCH_2020 + (day + 1) * DAY;
      if (t >= end) return { ok: false, error: tr('Koden er udløbet.', 'This code has expired.') };
      return { ok: true, lifetime: false, expires: end };
    });
  }

  /** Promise of { state: 'trial'|'active'|'expired', daysLeft, lifetime, expires } */
  function status() {
    var t = now(), first = firstRun(t), code = get('code');
    function trial() {
      var left = TRIAL_DAYS * DAY - Math.max(0, t - first);
      if (left > 0) return { state: 'trial', daysLeft: Math.ceil(left / DAY), expires: first + TRIAL_DAYS * DAY };
      return { state: 'expired', daysLeft: 0 };
    }
    if (!code) return Promise.resolve(trial());
    return verify(code, t).then(function (r) {
      if (!r.ok) return trial();
      return { state: 'active', lifetime: !!r.lifetime, expires: r.expires,
               daysLeft: r.lifetime ? 99999 : Math.max(0, Math.ceil((r.expires - t) / DAY)) };
    });
  }

  function fmt(ms) {
    var d = new Date(ms - 1);
    function two(x) { return (x < 10 ? '0' : '') + x; }
    return two(d.getUTCDate()) + '-' + two(d.getUTCMonth() + 1) + '-' + d.getUTCFullYear();
  }

  function describe(st) {
    if (st.state === 'trial') return st.daysLeft === 1 ? tr('Demo: 1 dag tilbage', 'Demo: 1 day left')
      : tr('Demo: ' + st.daysLeft + ' dage tilbage', 'Demo: ' + st.daysLeft + ' days left');
    if (st.state === 'active') return st.lifetime ? tr('Aktiveret', 'Activated')
      : tr('Aktiveret til ' + fmt(st.expires), 'Activated until ' + fmt(st.expires));
    return tr('Demo udløbet', 'Demo ended');
  }

  /** Promise of null (accepted) or an error message */
  function activate(input) {
    var code = (input || '').replace(/\s+/g, '').toUpperCase();
    if (!code) return Promise.resolve(tr('Indtast din aktiveringskode.', 'Enter your activation code.'));
    return verify(code, now()).then(function (r) {
      if (!r.ok) return r.error;
      set('code', code);
      return null;
    });
  }

  return { status: status, describe: describe, activate: activate, deviceId: deviceId, tr: tr, init: init, lookup: lookup,
           TRIAL_DAYS: TRIAL_DAYS, CONTACT_LINK: CONTACT_LINK, _sha256: sha256, _jsVerify: jsVerify, _verify: verify };
})();
