/* Seba IPTV Player - hosted TV web build for Hisense VIDAA and Titan OS (Philips, JVC), built from the LG webOS v1.7.0 - v1.7.0-tv
   Screens: Home (Live TV / Movies / Series) -> Live TV (groups + channels + preview)
                                            -> Movies / Series shelves -> Series (seasons + episodes)
   Plain ES5 so it runs on old webOS TVs too. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var tr = License.tr;
  var VERSION = '1.7.0';

  // remote keys (LG 461 / VIDAA 8 = Back) + PC keys for testing
  var UA = navigator.userAgent || '';
  var IS_VIDAA = typeof window.Hisense_GetDeviceID === 'function' || /VIDAA|Hisense/i.test(UA);
  var IS_TITAN = /TitanOS\/|SmartTvA\//i.test(UA) || typeof window.SmartTvA_API !== 'undefined';
  var BKSP_IS_BACK = IS_VIDAA || IS_TITAN;   // VIDAA and Philips (Titan OS) send keyCode 8 for Back; JVC (Titan OS) sends 461
  function exitApp() {
    try { if (typeof window.SmartTvA_API !== 'undefined' && window.SmartTvA_API.exit) { window.SmartTvA_API.exit(); return; } } catch (x) {}
    window.close();
  }
  var KEY = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, OK: 13, BACK: 461, ESC: 27, BKSP: 8,
    RED: 403, GREEN: 404, YELLOW: 405, BLUE: 406, CH_UP: 33, CH_DOWN: 34,
    PLAY: 415, PAUSE: 19, PLAYPAUSE: 10252, PLAYPAUSE2: 179, STOP: 413, FF: 417, RW: 412, INFO: 457 };

  var I = {
    star: '<svg class="i fill" viewBox="0 0 24 24"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>',
    edit: '<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
    lock: '<svg class="i lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    lockBig: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    home: '<svg class="i" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    back: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    search: '<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    list: '<svg class="i" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    user: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>',
    gear: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
    reload: '<svg class="i" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    tv: '<svg class="big" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="13" rx="2"/><path d="M8 21h8M8.5 1.8L12 5l3.5-3.2"/></svg>',
    film: '<svg class="big" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 12h4M3 16h4M17 8h4M17 12h4M17 16h4"/></svg>',
    series: '<svg class="big" viewBox="0 0 24 24"><rect x="2.5" y="7" width="15" height="12" rx="2"/><path d="M6 4h14.5a1 1 0 0 1 1 1v11"/><path d="M8.5 10.5l4 2.5-4 2.5z"/></svg>',
    rw: '<svg class="i" viewBox="0 0 24 24"><path d="M11 6L4 12l7 6zM20 6l-7 6 7 6z"/></svg>',
    ff: '<svg class="i" viewBox="0 0 24 24"><path d="M13 6l7 6-7 6zM4 6l7 6-7 6z"/></svg>',
    pause: '<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
    playI: '<svg class="i" viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>',
    prev: '<svg class="i" viewBox="0 0 24 24"><path d="M6 5v14M19 5L9 12l10 7z"/></svg>',
    next: '<svg class="i" viewBox="0 0 24 24"><path d="M18 5v14M5 5l10 7-10 7z"/></svg>',
    audio: '<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
    subs: '<svg class="i" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6 14h5M13 14h5M6 10.5h3M11 10.5h7"/></svg>',
    close: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  // ------------------------------------------------------------ helpers
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function two(x) { return (x < 10 ? '0' : '') + x; }
  function hm(ms) { var d = new Date(ms); return two(d.getHours()) + ':' + two(d.getMinutes()); }
  function dmy(ms) { var d = new Date(ms); return two(d.getDate()) + '-' + two(d.getMonth() + 1) + '-' + d.getFullYear(); }
  function mb(b) { return (b / 1048576).toFixed(1); }
  function mmss(s) {
    s = Math.max(0, Math.floor(s));
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return (h ? h + ':' + two(m) : m) + ':' + two(s % 60);
  }
  function up(e, test) { while (e && e.nodeType === 1) { if (test(e)) return e; e = e.parentNode; } return null; }
  function hasCls(c) { return function (e) { return e.classList && e.classList.contains(c); }; }
  function setBody(cls, on) { document.body.classList.toggle(cls, !!on); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.style.display = 'none'; }, 3500);
  }

  // Images (channel logos / posters): remember the ones that fail so they are not asked for again
  var badImg = {};
  function setImg(box, src) {
    var img = box.getElementsByTagName('img')[0];
    if (!src || badImg[src]) {
      if (img._src) { img._src = null; img.removeAttribute('src'); }
      box.classList.remove('has');
      return;
    }
    if (img._src === src) return;
    box.classList.remove('has');
    img._src = src;
    img.onload = function () { if (img._src === src) box.classList.add('has'); };
    img.onerror = function () { badImg[src] = true; if (img._src === src) box.classList.remove('has'); };
    img.src = src;
  }

  // ------------------------------------------------------------ storage (big data in IndexedDB)
  // Android: data is kept in files by the app (IndexedDB is not reliable for local pages there)
  // Android: lists are written as small chunk files - one huge JSON string through the bridge
  // can run a TV box out of memory (150 000 channels = 40+ MB of text)
  var CHUNK = 4000;
  var NDB = window.SebaAndroid ? (function () {
    var A = window.SebaAndroid;
    function rd(k) { var v = A.dbGet(k); return v ? JSON.parse(v) : undefined; }
    function chunksOf(key) { try { var m = rd(key); return m && m.__chunks ? m.__chunks : 0; } catch (e) { return 0; } }
    return {
      get: function (key) {
        return new Promise(function (res, rej) {
          try {
            var m = rd(key);
            if (!m || !m.__chunks) { res(m); return; }
            var out = [], i = 0;
            (function next() {
              try {
                for (var t = Date.now(); i < m.__chunks && Date.now() - t < 30; i++) {
                  var part = rd(key + '#' + i) || [];
                  for (var j = 0; j < part.length; j++) out.push(part[j]);
                }
                if (i < m.__chunks) setTimeout(next, 0); else res(out);
              } catch (e) { rej(e); }
            })();
          } catch (e) { rej(e); }
        });
      },
      put: function (key, val) {
        return new Promise(function (res, rej) {
          try {
            if (!(val && val.length > CHUNK && typeof val !== 'string')) { A.dbPut(key, JSON.stringify(val)); res(); return; }
            var old = chunksOf(key), n = Math.ceil(val.length / CHUNK), i = 0;
            (function next() {
              try {
                for (var t = Date.now(); i < n && Date.now() - t < 30; i++) A.dbPut(key + '#' + i, JSON.stringify(val.slice(i * CHUNK, (i + 1) * CHUNK)));
                if (i < n) { setTimeout(next, 0); return; }
                A.dbPut(key, JSON.stringify({ __chunks: n, len: val.length }));   // written last: the list is complete
                for (var k = n; k < old; k++) A.dbDel(key + '#' + k);
                res();
              } catch (e) { rej(e); }
            })();
          } catch (e) { rej(e); }
        });
      },
      del: function (key) {
        try { var n = chunksOf(key); for (var k = 0; k < n; k++) A.dbDel(key + '#' + k); A.dbDel(key); } catch (e) {}
        return Promise.resolve();
      }
    };
  })() : null;
  var DB = NDB || {
    db: null,
    open: function () {
      var self = this;
      if (self.db) return Promise.resolve(self.db);
      return new Promise(function (res, rej) {
        if (!window.indexedDB) { rej(new Error('No storage')); return; }
        var r = indexedDB.open('seba', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('files'); };
        r.onsuccess = function () { self.db = r.result; res(self.db); };
        r.onerror = function () { rej(r.error); };
      });
    },
    get: function (key) {
      return this.open().then(function (db) {
        return new Promise(function (res, rej) {
          var q = db.transaction('files', 'readonly').objectStore('files').get(key);
          q.onsuccess = function () { res(q.result); };
          q.onerror = function () { rej(q.error); };
        });
      });
    },
    put: function (key, val) {
      return this.open().then(function (db) {
        return new Promise(function (res, rej) {
          var tx = db.transaction('files', 'readwrite');
          tx.objectStore('files').put(val, key);
          tx.oncomplete = function () { res(); };
          tx.onerror = function () { rej(tx.error); };
        });
      });
    },
    del: function (key) {
      return this.open().then(function (db) {
        return new Promise(function (res) {
          var tx = db.transaction('files', 'readwrite');
          tx.objectStore('files').delete(key);
          tx.oncomplete = function () { res(); };
          tx.onerror = function () { res(); };
        });
      });
    }
  };

  // ------------------------------------------------------------ M3U
  var ADULT_RE = /(^|[^a-z0-9])(xxx|adults?|18\+|\+18|porno?|erotic\w*|erotik\w*|for adults)(?![a-z0-9])/i;
  var ADULT_NAME_RE = /(^|[^a-z0-9])(xxx|porno?)(?![a-z0-9])/i;
  var SE_RE = /^(.*?)[\s._\-|:]*\bS(?:eason)?\s*(\d{1,3})[\s._\-]*E(?:p(?:isode)?)?\.?\s*(\d{1,4})/i;
  var SEP_END = /[\s._\-|:(]+$/;

  var PARSE_V = 2;          // raise when the playlist reader changes so saved lists are read again
  var Parser = {
    attr: function (line, key) {
      // find key="..." without toLowerCase() on the whole line: lower-casing changes the length of some letters
      // (Turkish İ becomes 2 characters), which shifted the position and cut the first letters off group names
      var i = line.indexOf(key + '="');
      if (i < 0) {
        var m = new RegExp(key.replace(/-/g, '\\-') + '="', 'i').exec(line);
        if (!m) return null;
        i = m.index;
      }
      var start = i + key.length + 2, end = line.indexOf('"', start);
      return end < 0 ? null : line.substring(start, end);
    },
    classify: function (name, url, group) {
      var u = url.toLowerCase(), q = u.indexOf('?');
      if (q >= 0) u = u.substring(0, q);
      var g = (group || '').toLowerCase();
      if (u.indexOf('/live/') >= 0) return 'live';
      if (u.indexOf('/series/') >= 0 || /series|season|shows|serier/.test(g) || /\bS\d{1,2}\s?E\d{1,3}\b/i.test(name)) return 'series';
      if (u.indexOf('/movie/') >= 0 || u.indexOf('/movies/') >= 0 || /movie|film|vod|cinema/.test(g)) return 'movies';
      if (/\.(mp4|mkv|avi|mov)$/.test(u)) return 'movies';
      return 'live';
    },
    entry: function (i, name, url, group, tvg, logo) {
      var cat = this.classify(name, url, group);
      var e = { i: i, name: name, url: url, group: group, cat: cat, tvg: tvg, logo: logo,
                adult: !!((group && ADULT_RE.test(group)) || ADULT_NAME_RE.test(name)) };
      if (cat === 'series') {
        var m = SE_RE.exec(name), sn = m ? m[1].replace(SEP_END, '').trim() : '';
        if (m) { e.se = +m[2]; e.ep = +m[3]; e.et = name.substring(m[0].length).replace(/^[\s._\-|:]+/, ''); }
        else { e.se = 1; e.ep = 0; e.et = ''; }
        e.sn = sn || (m ? (group || name) : name);
      }
      return e;
    },
    // reads the playlist in small steps so the TV stays responsive and the progress bar moves
    parseAsync: function (text, onProgress) {
      var self = this;
      return new Promise(function (resolve) {
        var out = [], pos = 0, L = text.length, first = true, name = null, group = null, tvg = null, logo = null;
        function step() {
          var t0 = Date.now(), n = 0;
          while (pos < L) {
            var nl = text.indexOf('\n', pos);
            if (nl < 0) nl = L;
            var line = text.substring(pos, nl).trim();
            pos = nl + 1;
            if (first) { first = false; if (line.charCodeAt(0) === 0xFEFF) line = line.substring(1).trim(); }
            if (!line) continue;
            if (line.charAt(0) === '#') {
              if (line.substring(0, 7).toUpperCase() === '#EXTINF') {
                var c = line.lastIndexOf(','), title = c >= 0 ? line.substring(c + 1).trim() : '';
                if (!title) title = self.attr(line, 'tvg-name') || '';
                name = title;
                group = self.attr(line, 'group-title') || null;
                tvg = self.attr(line, 'tvg-id') || null;
                if (tvg) tvg = tvg.toLowerCase();
                var lg = (self.attr(line, 'tvg-logo') || '').trim();
                logo = /^https?:/i.test(lg) ? lg : null;
              } else if (line.substring(0, 8).toUpperCase() === '#EXTGRP:' && !group) {
                group = line.substring(8).trim() || null;
              }
              continue;
            }
            out.push(self.entry(out.length, name || line, line, group, tvg, logo));
            name = group = tvg = logo = null;
            if (++n % 400 === 0 && Date.now() - t0 > 40) {
              if (onProgress) onProgress(pos, L);
              setTimeout(step, 0);
              return;
            }
          }
          resolve(out);
        }
        step();
      });
    },
    epgUrl: function (text) {
      var head = text.substring(0, 3000).split(/\r?\n/);
      for (var i = 0; i < Math.min(head.length, 5); i++) {
        if (head[i].toUpperCase().indexOf('#EXTM3U') >= 0) {
          var v = this.attr(head[i], 'url-tvg') || this.attr(head[i], 'x-tvg-url');
          if (v) return v.split(',')[0].trim() || null;
        }
      }
      return null;
    }
  };

  // ------------------------------------------------------------ download with progress
  // Android: downloads go through the app itself (see WebAppActivity.startHttp)
  var HTTP = {}, httpSeq = 0;
  window.__http = function (id, type, data) {
    var h = HTTP[id]; if (!h) return;
    if (type === 'progress') { var a = String(data).split(','); if (h.onProgress) h.onProgress(+a[0], +a[1] > 0 ? +a[1] : -1); return; }
    delete HTTP[id];
    if (type === 'done') { var b = null; try { b = window.SebaAndroid.httpBody(id); } catch (e) {} h.res(b || ''); }
    else if (type === 'abort') h.rej(new Error('Cancelled'));
    else h.rej(new Error(tr('Kunne ikke hente', 'Could not download') + ' (' + data + ')'));
  };
  function download(url, binary, onProgress, timeout) {
    if (window.SebaAndroid && window.SebaAndroid.httpStart) {
      var id = 'h' + (++httpSeq) + '_' + Date.now();
      var pr = new Promise(function (res, rej) { HTTP[id] = { res: res, rej: rej, onProgress: onProgress }; });
      try { window.SebaAndroid.httpStart(id, url, timeout || 600000); } catch (e) { delete HTTP[id]; return { promise: Promise.reject(e), abort: function () {} }; }
      return { promise: pr, abort: function () { try { window.SebaAndroid.httpAbort(id); } catch (e) {} } };
    }
    var xhr = new XMLHttpRequest();
    var p = new Promise(function (res, rej) {
      xhr.open('GET', url, true);
      xhr.responseType = binary ? 'arraybuffer' : 'text';
      xhr.timeout = timeout || 600000;
      xhr.onprogress = function (e) { if (onProgress) onProgress(e.loaded, e.lengthComputable ? e.total : -1); };
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300 || (xhr.status === 0 && xhr.response)) res(xhr.response);
        else rej(new Error(tr('Serveren svarede HTTP ', 'Server returned HTTP ') + xhr.status));
      };
      xhr.onerror = function () { rej(new Error(tr('Kunne ikke hente (netværksfejl)', 'Could not download (network error)'))); };
      xhr.ontimeout = function () { rej(new Error(tr('Tidsgrænse overskredet', 'Timed out'))); };
      xhr.onabort = function () { rej(new Error('Cancelled')); };
      xhr.send();
    });
    return { promise: p, abort: function () { xhr.abort(); } };
  }

  // ------------------------------------------------------------ TV guide (XMLTV)
  var Epg = {
    map: {},
    now: function (id) {
      var l = id && this.map[id]; if (!l) return null;
      var t = Date.now();
      for (var i = 0; i < l.length; i++) if (l[i][0] <= t && t < l[i][1]) return l[i];
      return null;
    },
    upcoming: function (id, n) {
      var l = id && this.map[id]; if (!l) return [];
      var t = Date.now(), out = [];
      for (var i = 0; i < l.length && out.length < n; i++) if (l[i][1] > t) out.push(l[i]);
      return out;
    },
    time: function (s) {
      var m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)\s*([+-]\d{4})?/.exec(s || '');
      if (!m) return NaN;
      var t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
      if (m[7]) { var sg = m[7].charAt(0) === '-' ? -1 : 1; t -= sg * (parseInt(m[7].substr(1, 2), 10) * 60 + parseInt(m[7].substr(3, 2), 10)) * 60000; }
      return t;
    },
    unescape: function (s) {
      return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (a, n) { return String.fromCharCode(+n); })
        .replace(/&amp;/g, '&').trim();
    },
    // parses in small steps (big guides no longer freeze the TV)
    parseAsync: function (xml, wanted) {
      var self = this;
      return new Promise(function (resolve) {
        var map = {}, from = Date.now() - 2 * 3600000, to = Date.now() + 48 * 3600000;
        var re = /<programme\b([^>]*)>([\s\S]*?)<\/programme>/g;
        function step() {
          var t0 = Date.now(), m, n = 0;
          while ((m = re.exec(xml)) !== null) {
            var at = m[1], ch = /channel="([^"]*)"/.exec(at);
            if (ch) {
              var id = ch[1].toLowerCase();
              if (wanted[id]) {
                var s = self.time((/start="([^"]*)"/.exec(at) || [])[1]), e = self.time((/stop="([^"]*)"/.exec(at) || [])[1]);
                if (!isNaN(s) && !isNaN(e) && e >= from && s <= to) {
                  var ti = /<title[^>]*>([\s\S]*?)<\/title>/.exec(m[2]);
                  if (ti) (map[id] || (map[id] = [])).push([s, e, self.unescape(ti[1])]);
                }
              }
            }
            if (++n % 500 === 0 && Date.now() - t0 > 40) { setTimeout(step, 0); return; }
          }
          for (var k in map) if (map.hasOwnProperty(k)) map[k].sort(function (a, b) { return a[0] - b[0]; });
          resolve(map);
        }
        step();
      });
    },
    toText: function (buf) {
      if (typeof buf === 'string') return Promise.resolve(buf);      // Android: already unpacked text
      var u = new Uint8Array(buf);
      if (u.length > 2 && u[0] === 0x1f && u[1] === 0x8b) {
        if (typeof DecompressionStream === 'undefined' || typeof Response === 'undefined')
          return Promise.reject(new Error(tr('Guiden er pakket (.gz). Brug et .xml-link.', 'The guide is compressed (.gz). Use a plain .xml link.')));
        var stream = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).text();
      }
      return Promise.resolve(new TextDecoder('utf-8').decode(u));
    }
  };

  // ------------------------------------------------------------ state
  var S = {
    playlists: lsGet('playlists', []),
    activeId: lsGet('activeId', null),
    all: [], live: [], movies: [], series: [], nEps: 0,
    liveGroups: [], movieGroups: [], seriesGroups: [],
    view: 'home', lg: '__all', query: '', mq: '',
    current: null, ctx: null, fs: false, license: null,
    unlocked: false, loading: false
  };
  var favSet = {};
  lsGet('favorites', []).forEach(function (u) { favSet[u] = true; });
  function favKey(e) { return e.isSeries ? e.key : e.url; }
  function isFav(e) { return !!favSet[favKey(e)]; }
  function locked(e) { return !!(e && e.adult && !S.unlocked); }
  function pin() { return lsGet('pin', '0000'); }

  function active() {
    for (var i = 0; i < S.playlists.length; i++) if (S.playlists[i].id === S.activeId) return S.playlists[i];
    return null;
  }
  function indexOfPlaylist(id) {
    for (var i = 0; i < S.playlists.length; i++) if (S.playlists[i].id === id) return i;
    return -1;
  }
  function savePlaylists() { lsSet('playlists', S.playlists); }

  // ------------------------------------------------------------ data model
  function groupsOf(items) {
    var map = {}, out = [], other = tr('Andet', 'Other');
    for (var i = 0; i < items.length; i++) {
      var e = items[i], g = e.group || other, o = map[g];
      if (!o) { o = map[g] = { name: g, items: [], adult: ADULT_RE.test(g) }; out.push(o); }
      o.items.push(e);
      if (e.adult) o.adult = true;
    }
    return out;
  }
  function buildSeries(eps) {
    var map = {}, out = [];
    eps.forEach(function (e) {
      if (e.xs != null) {                 // Xtream API: series without episodes yet
        var ks = (e.group || '') + '|' + e.sn.toLowerCase(), so = { isSeries: true, key: 's:' + ks, name: e.sn, lc: e.sn.toLowerCase(), group: e.group, logo: e.logo,
                   adult: !!e.adult, seasons: {}, sl: [], n: 0, xs: e.xs, loaded: false };
        S.serByKey['s:' + ks] = so; out.push(so);
        return;
      }
      var k = (e.group || '') + '|' + e.sn.toLowerCase(), s = map[k];
      if (!s) {
        s = map[k] = S.serByKey['s:' + k] = { isSeries: true, key: 's:' + k, name: e.sn, lc: e.sn.toLowerCase(), group: e.group, logo: e.logo,
                       adult: false, seasons: {}, sl: [], n: 0 };
        out.push(s);
      }
      if (!s.logo && e.logo) s.logo = e.logo;
      if (e.adult) s.adult = true;
      (s.seasons[e.se] || (s.seasons[e.se] = [])).push(e);
      s.n++;
    });
    out.forEach(function (s) {
      s.sl = Object.keys(s.seasons).map(Number).sort(function (a, b) { return a - b; });
      s.sl.forEach(function (n) {
        var arr = s.seasons[n];
        arr.sort(function (a, b) { return (a.ep - b.ep) || (a.i - b.i); });
        for (var j = 0; j < arr.length; j++) { if (!arr[j].ep) arr[j].ep = j + 1; arr[j].ser = s; S.epByUrl[arr[j].url] = arr[j]; }
      });
    });
    return out;
  }
  function lcOf(e) { return e.lc || (e.lc = (e.name || '').toLowerCase()); }   // made when first searched (saves memory)
  function build(list) {
    var live = [], movies = [], eps = [];
    S.serByKey = {}; S.epByUrl = {}; S.movByUrl = {};
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.cat === 'live') live.push(e); else if (e.cat === 'movies') { movies.push(e); S.movByUrl[e.url] = e; } else eps.push(e);
    }
    S.all = list; S.live = live; S.movies = movies; S.nEps = eps.length;
    S.series = buildSeries(eps);
    S.liveGroups = groupsOf(live);
    S.movieGroups = groupsOf(movies);
    S.seriesGroups = groupsOf(S.series);
    S.lg = '__all'; S.query = ''; S.mq = '';
  }

  // loads a saved playlist (the already-read channel list is kept, so start-up is fast)
  function openPlaylist(id) {
    S.loading = true; renderHome();
    return DB.get('list2_' + id).then(function (list) {
      if (list) return list;
      return DB.get('pl_' + id).then(function (text) {     // saved by v1.5 - convert once
        if (!text) return [];
        return Parser.parseAsync(text).then(function (l) {
          return DB.put('list2_' + id, l).then(function () { DB.del('pl_' + id); return l; }, function () { return l; });
        });
      });
    }).then(function (list) {
      S.activeId = id; lsSet('activeId', id);
      build(list || []);
      var p = active();
      // playlist taken over from an earlier app version without its channels: download it once
      if (p && p.url && !(list && list.length) && S.noAutoFetch !== p.id) { S.needsFetch = p; if (lsGet('terms', 0) >= TERMS_VERSION) fetchPending(); }
      // read with an older version of the playlist reader (cut-off group names / logos): download it again once
      else if (p && p.url && list && list.length && (p.pv || 1) < PARSE_V && S.noAutoFetch !== p.id) { S.needsFetch = p; if (lsGet('terms', 0) >= TERMS_VERSION) setTimeout(fetchPending, 1500); }
      if (p && p.count !== S.all.length) { p.count = S.all.length; savePlaylists(); }
      S.loading = false; renderHome();
      return DB.get('epg_' + id).then(function (g) {
        Epg.map = (g && g.map) || {};
        if (p && p.epg && (!g || Date.now() - g.time > 6 * 3600000)) refreshGuide(false).catch(function () {});
        if (p && (!p.acct || Date.now() - p.acct.t > 6 * 3600000)) fetchAccount(p);
      });
    }, function (e) { S.loading = false; renderHome(); throw e; });
  }

  // ------------------------------------------------------------ provider account (expiry date)
  function creds(p) {
    var m = /^(https?:\/\/[^\/?#]+)[^?]*\?(.*)$/i.exec(p && p.url || '');
    if (!m) return null;
    var us = /(?:^|&)username=([^&]*)/i.exec(m[2]), pw = /(?:^|&)password=([^&]*)/i.exec(m[2]);
    if (!us || !pw) return null;
    return { server: m[1], user: us[1], pass: pw[1] };
  }
  function fetchAccount(p) {
    var c = creds(p);
    if (!c) return Promise.resolve(null);
    var url = c.server + '/player_api.php?username=' + c.user + '&password=' + c.pass;
    return download(url, false, null, 15000).promise.then(function (txt) {
      var j = JSON.parse(txt), u = j && j.user_info;
      if (!u) throw new Error('no info');
      var exp = parseInt(u.exp_date, 10);
      p.acct = { t: Date.now(), exp: exp > 0 ? exp * 1000 : null, status: u.status || '', max: u.max_connections || '',
                 act: u.active_cons || '', trial: String(u.is_trial) === '1' };
      savePlaylists(); renderHome();
      return p.acct;
    }).catch(function () {
      p.acct = { t: Date.now(), failed: true }; savePlaylists(); renderHome();
      return null;
    });
  }

  // ------------------------------------------------------------ importing
  var job = null, busyTick = null;
  function busy(title) {
    $('busyTitle').textContent = title;
    $('busy').style.display = 'block';
    job = { started: Date.now(), abort: null, phase: tr('Starter', 'Starting'), loaded: 0, total: -1 };
    pushScope($('busy'));
    updateBusy();
    clearInterval(busyTick);
    busyTick = setInterval(updateBusy, 500);
  }
  function busyPhase(phase, loaded, total, pct) {
    if (!job) return;
    job.phase = phase; job.loaded = loaded || 0; job.total = total == null ? -1 : total; job.pct = pct;
    updateBusy();
  }
  function updateBusy() {
    if (!job) return;
    var fill = $('busyFill'), txt = job.phase + '...';
    if (job.pct != null) {
      fill.className = ''; fill.style.width = job.pct + '%';
      txt += ' ' + job.pct + '%';
    } else if (job.total > 0) {
      var pct = Math.min(100, Math.floor(job.loaded * 100 / job.total));
      fill.className = ''; fill.style.width = pct + '%';
      txt += ' ' + mb(job.loaded) + tr(' af ', ' of ') + mb(job.total) + ' MB (' + pct + '%)';
    } else {
      fill.className = 'indet'; fill.style.width = '';
      if (job.loaded > 0) txt += ' ' + mb(job.loaded) + ' MB';
    }
    $('busyText').textContent = txt;
    var el2 = (Date.now() - job.started) / 1000, t = tr('Tid ', 'Elapsed ') + mmss(el2);
    if (job.pct == null && job.total > 0 && job.loaded > 0 && el2 >= 2) t += '  ·  ' + tr('ca. ', 'about ') + mmss((job.total - job.loaded) / (job.loaded / el2)) + tr(' tilbage', ' left');
    $('busyTime').textContent = t;
  }
  function busyEnd() {
    job = null;
    clearInterval(busyTick); busyTick = null;
    $('busy').style.display = 'none';
    popScope($('busy'));
  }
  function cancelImport() { if (job && job.abort) job.abort(); }

  // ---------------- Xtream API
  function xtBase(c) { return c.server + '/player_api.php?username=' + c.user + '&password=' + c.pass; }
  function xtJson(c, action, label) {
    var d = download(xtBase(c) + '&action=' + action, false, function (l, t) { busyPhase(label, l, t); }, 600000);
    if (job) job.abort = d.abort;
    return d.promise.then(function (txt) {
      var j = JSON.parse(txt || 'null');
      if (j && !Array.isArray(j) && typeof j === 'object') j = Object.keys(j).map(function (k) { return j[k]; });   // some servers send an object
      if (!Array.isArray(j)) throw new Error('bad API answer');
      return j;
    });
  }
  function catMap(arr) { var m = {}; (arr || []).forEach(function (x) { if (x) m[String(x.category_id)] = x.category_name || ''; }); return m; }
  function xtOrder(arr, cats) {        // keep the provider's category order
    var pos = {}; Object.keys(cats).forEach(function (k, i) { pos[k] = i; });
    return arr.map(function (x, i) { return [x, i]; }).sort(function (a, b) {
      var pa = pos[String(a[0].category_id)], pb = pos[String(b[0].category_id)];
      pa = pa == null ? 1e9 : pa; pb = pb == null ? 1e9 : pb;
      return (pa - pb) || (a[1] - b[1]);
    }).map(function (a) { return a[0]; });
  }
  function loadXtream(c, url) {
    var out = [], base = c.server, up = c.user + '/' + c.pass, liveExt = /output=ts\b/i.test(url) ? 'ts' : 'm3u8';
    var lc, mc, sc;
    function add(e) { e.i = out.length; e.adult = !!((e.group && ADULT_RE.test(e.group)) || ADULT_NAME_RE.test(e.name)); out.push(e); }
    function img(u) { u = (u || '').trim(); return /^https?:/i.test(u) ? u : null; }
    return xtJson(c, 'get_live_categories', tr('Henter kategorier', 'Loading categories')).then(function (a) { lc = catMap(a);
      return xtJson(c, 'get_live_streams', tr('Henter Live TV', 'Loading Live TV')); }).then(function (a) {
      xtOrder(a, lc).forEach(function (x) {
        if (!x || x.stream_id == null) return;
        add({ name: String(x.name || ''), url: base + '/live/' + up + '/' + x.stream_id + '.' + liveExt, group: lc[String(x.category_id)] || null, cat: 'live',
              tvg: x.epg_channel_id ? String(x.epg_channel_id).toLowerCase() : null, logo: img(x.stream_icon) });
      });
      return xtJson(c, 'get_vod_categories', tr('Henter kategorier', 'Loading categories'));
    }).then(function (a) { mc = catMap(a);
      return xtJson(c, 'get_vod_streams', tr('Henter film', 'Loading movies')); }).then(function (a) {
      xtOrder(a, mc).forEach(function (x) {
        if (!x || x.stream_id == null) return;
        add({ name: String(x.name || ''), url: base + '/movie/' + up + '/' + x.stream_id + '.' + (x.container_extension || 'mp4'), group: mc[String(x.category_id)] || null,
              cat: 'movies', tvg: null, logo: img(x.stream_icon) });
      });
      return xtJson(c, 'get_series_categories', tr('Henter kategorier', 'Loading categories'));
    }).then(function (a) { sc = catMap(a);
      return xtJson(c, 'get_series', tr('Henter serier', 'Loading series')); }).then(function (a) {
      xtOrder(a, sc).forEach(function (x) {
        if (!x || x.series_id == null) return;
        var nm = String(x.name || '');
        add({ name: nm, sn: nm, url: 'xs:' + x.series_id, xs: x.series_id, group: sc[String(x.category_id)] || null, cat: 'series', tvg: null, logo: img(x.cover), se: 0, ep: 0 });
      });
      if (!out.length) throw new Error('empty');
      return out;
    });
  }
  // episodes of one series (Xtream API) - fetched when the series is opened
  function loadSeriesEps(s) {
    var p = active(), c = p && creds(p);
    if (!c) return Promise.reject(new Error(tr('Ingen login', 'No login')));
    return download(xtBase(c) + '&action=get_series_info&series_id=' + encodeURIComponent(s.xs), false, null, 60000).promise.then(function (txt) {
      var j = JSON.parse(txt || 'null') || {}, eps = j.episodes || {}, up = c.user + '/' + c.pass;
      if (Array.isArray(eps)) { var o = {}; eps.forEach(function (arr, i) { o[i + 1] = arr; }); eps = o; }
      s.seasons = {}; s.n = 0;
      Object.keys(eps).forEach(function (k) {
        (eps[k] || []).forEach(function (x) {
          if (!x || x.id == null) return;
          var se = parseInt(x.season, 10) || parseInt(k, 10) || 1, info = x.info || {};
          var e = { name: s.name + ' S' + two(se) + 'E' + two(parseInt(x.episode_num, 10) || 0), url: c.server + '/series/' + up + '/' + x.id + '.' + (x.container_extension || 'mp4'),
                    group: s.group, cat: 'series', sn: s.name, se: se, ep: parseInt(x.episode_num, 10) || 0, et: String(x.title || '').replace(/^.*?S\d+\s*E\d+\s*[-–:.]?\s*/i, ''),
                    logo: (info.movie_image && /^https?:/i.test(info.movie_image)) ? info.movie_image : s.logo, adult: s.adult, i: s.n };
          (s.seasons[se] || (s.seasons[se] = [])).push(e); s.n++;
        });
      });
      s.sl = Object.keys(s.seasons).map(Number).sort(function (a, b) { return a - b; });
      s.sl.forEach(function (n) {
        var arr = s.seasons[n];
        arr.sort(function (a, b) { return (a.ep - b.ep) || (a.i - b.i); });
        for (var q = 0; q < arr.length; q++) { if (!arr[q].ep) arr[q].ep = q + 1; arr[q].ser = s; S.epByUrl[arr[q].url] = arr[q]; }
      });
      s.loaded = true;
      if (!s.n) throw new Error(tr('Ingen afsnit fundet', 'No episodes found'));
      return s;
    });
  }

  function addPlaylist(info, url, opts) {
    opts = opts || {};
    stop();
    lsSet('fetching', { id: info.id, name: info.name, at: Date.now() });   // still set after a crash -> see startApp
    busy(opts.startup ? tr('Opdaterer dine kanaler', 'Updating your channels') : (info.count ? tr('Genindlæser ', 'Reloading ') : tr('Tilføjer ', 'Adding ')) + info.name);
    if (opts.startup) $('busyCancel').textContent = S.all.length ? tr('Spring over – brug gemte kanaler', 'Skip – use saved channels') : tr('Annuller', 'Cancel');
    if (opts.startup) busyPhase(tr('Forbinder til din udbyder', 'Connecting to your provider'));
    var text = '', list;
    // Xtream logins: read channels, movies and the series LIST through the Xtream API - episodes are only fetched
    // when a series is opened. Much lighter than the full M3U (which can hold 100 000+ episodes).
    var c = /get\.php/i.test(url) ? creds({ url: url }) : null;
    function m3u() {
      var d = download(url, false, function (l, t) { busyPhase(tr('Henter playliste', 'Downloading playlist'), l, t); });
      job.abort = d.abort;
      return d.promise.then(function (txt) {
        text = txt || '';
        busyPhase(tr('Læser kanaler', 'Reading channels'), 0, -1, 0);
        return wait(30);
      }).then(function () {
        return Parser.parseAsync(text, function (p, L) { busyPhase(tr('Læser kanaler', 'Reading channels'), 0, -1, Math.floor(p * 100 / L)); });
      });
    }
    (c ? loadXtream(c, url).then(function (l) { info.api = true; return l; }, function (e) {
      if (e && e.message === 'Cancelled') throw e;
      info.api = false; return m3u();                // the provider has no (working) API: use the M3U list
    }) : m3u()).then(function (l) {
      list = l;
      if (!list.length) throw new Error(tr('Ingen kanaler fundet i listen', 'No channels found in this playlist'));
      info.count = list.length;
      info.updated = Date.now();
      info.pv = PARSE_V;
      if (!info.epg && text) info.epg = Parser.epgUrl(text);
      text = null;
      busyPhase(tr('Gemmer ', 'Saving ') + list.length + tr(' kanaler', ' channels'));
      return DB.put('list2_' + info.id, list);
    }).then(function () {
      DB.del('pl_' + info.id);
      var i = indexOfPlaylist(info.id);
      if (i >= 0) S.playlists[i] = info; else S.playlists.push(info);
      savePlaylists();
      S.activeId = info.id; lsSet('activeId', info.id);
      Epg.map = {};
      build(list);
      busyPhase(tr('Henter kontoinfo', 'Checking account'));
      return fetchAccount(info);
    }).then(function () {
      // at start-up the guide loads in the background, so the viewer is not kept waiting
      if (info.epg && opts.startup) { refreshGuide(false).catch(function () {}); return; }
      if (info.epg) return refreshGuide(true).catch(function (e) { toast(tr('TV-guide: ', 'TV guide: ') + e.message); });
    }).then(function () {
      lsSet('fetching', null);
      busyEnd();
      goHome();
      if (opts.done) opts.done(true);
      toast(opts.startup ? tr('Kanalerne er opdateret', 'Channels are up to date') + '  ·  ' + S.live.length + ' Live TV · ' + S.movies.length + tr(' film · ', ' movies · ') + S.series.length + tr(' serier', ' series')
        : S.live.length + ' Live TV · ' + S.movies.length + tr(' film · ', ' movies · ') + S.series.length + tr(' serier', ' series'));
      setTimeout(remoteNext, 1500);
    }).catch(function (e) {
      lsSet('fetching', null);
      busyEnd();
      if (opts.startup) {
        // keep the channels saved last time - the viewer can still watch
        goHome();
        if (opts.done) opts.done(false);
        var when = info.updated ? dmy(info.updated) + ' ' + hm(info.updated) : '';
        if (e.message === 'Cancelled') toast(tr('Bruger de gemte kanaler', 'Using the saved channels') + (when ? ' (' + when + ')' : ''));
        else if (S.all.length) toast(tr('Kunne ikke opdatere kanalerne – viser listen fra ', "Couldn't update the channels – showing the list from ") + when + '\n' + friendlyError(e));
        else infoBox(tr('Playlisten kunne ikke indlæses', 'The playlist could not be loaded'), info.name + ': ' + friendlyError(e));
        setTimeout(remoteNext, 2500);
        return;
      }
      if (e.message === 'Cancelled') toast(tr('Annulleret', 'Cancelled'));
      else infoBox(tr('Playlisten kunne ikke indlæses', 'The playlist could not be loaded'),
        info.name + ': ' + friendlyError(e) + '\n\n' + tr('Playlisten er gemt under "Mine playlister". Tjek linket / login med "Rediger playliste" og prøv "Genindlæs".',
        'The playlist is kept in "My playlists". Check the link / login with "Edit playlist" and try "Reload playlist".'));
      setTimeout(remoteNext, 2500);
    });
  }

  // ---------------- start screen: the app opens on a branded screen while the channels are fetched fresh
  // from the provider, so the list is never an old copy. If that fails, the channels saved last time are used.
  var splashAt = 0;
  function splashShow() {
    splashAt = Date.now();
    $('spStatus').textContent = tr('Starter...', 'Starting...');
    $('splash').style.display = 'block';
    setBody('splash', true);
  }
  function splashHide() {
    if (!$('splash') || $('splash').style.display !== 'block') return;
    var wait = Math.max(0, 1200 - (Date.now() - splashAt));        // never just a flash
    setTimeout(function () {
      $('splash').style.display = 'none'; setBody('splash', false);
      $('busyCancel').textContent = tr('Annuller', 'Cancel');
      focusMain();
    }, wait);
  }
  function startupRefresh() {
    var p = active();
    if (!p || $('splash').style.display !== 'block') { splashHide(); return; }
    (S.openP || Promise.resolve()).then(function () {
      p = active();
      // a download is already running (e.g. first start after an update): keep the start screen until it ends
      if (job) { var t = setInterval(function () { if (!job) { clearInterval(t); splashHide(); } }, 300); return; }
      if (!p || !p.url || !lsGet('startRefresh', true) || S.noAutoFetch === p.id) { splashHide(); return; }
      addPlaylist(p, p.url, { startup: true, done: splashHide });
    });
  }
  function clearCache() {
    // removes downloaded channel lists and guides (not favorites, positions, PIN or license)
    S.playlists.forEach(function (p) { DB.del('list2_' + p.id); DB.del('epg_' + p.id); DB.del('pl_' + p.id); });
    Epg.map = {};
  }

  // turns technical download errors into something a viewer can act on
  function friendlyError(e) {
    var m = (e && e.message) || '', code = /HTTP\s*(\d{3})/.exec(m);
    code = code ? +code[1] : 0;
    if (code === 401 || code === 403) return tr('Udbyderen afviste login. Tjek brugernavn/adgangskode, og om dit abonnement er aktivt.', 'The provider refused the login. Check your username/password and that your subscription is active.') + ' (HTTP ' + code + ')';
    if (code === 404) return tr('Linket findes ikke (længere). Tjek at det er skrevet rigtigt, eller bed din udbyder om et nyt.', 'The link was not found. Check that it is typed correctly, or ask your provider for a new one.') + ' (HTTP 404)';
    if (code === 429 || code === 503 || code === 502 || code === 500) return tr('Udbyderens server har problemer lige nu. Prøv igen om lidt.', 'The provider\'s server has a problem right now. Try again in a few minutes.') + ' (HTTP ' + code + ')';
    if (/netværk|network|timed out|tidsgrænse/i.test(m)) return tr('Ingen forbindelse til serveren. Tjek TV\'ets internetforbindelse og linket.', 'Could not reach the server. Check the TV\'s internet connection and the link.');
    return m;
  }

  // ---------------- playlists uploaded on the website (www.sebasoftware.com/upload.html) for this device ID
  var UPLOAD_SERVER = 'https://seba-license.baturserdar83.workers.dev';
  var UPLOAD_PAGE = 'https://www.sebasoftware.com/upload.html';
  var remoteBusy = false;
  function remoteCheck(cb) {
    if (remoteBusy) return;
    remoteBusy = true;
    var xhr = new XMLHttpRequest();
    try {
      xhr.open('GET', UPLOAD_SERVER + '/pl/get?device=' + encodeURIComponent(License.deviceId()), true);
      xhr.timeout = 10000;
      xhr.onload = function () {
        remoteBusy = false;
        var items = [];
        try { items = JSON.parse(xhr.responseText).items || []; } catch (e) {}
        if (items.length) {
          var q = lsGet('plQueue', []) || [];
          lsSet('plQueue', q.concat(items));          // kept until each one is added, even if the app is closed
          if (cb) cb(items.length);
          remoteNext();
        } else if (cb) cb(0);
      };
      xhr.onerror = xhr.ontimeout = function () { remoteBusy = false; if (cb) cb(-1); };
      xhr.send();
    } catch (e) { remoteBusy = false; if (cb) cb(-1); }
  }
  function remoteNext() {
    var q = lsGet('plQueue', []) || [];
    if (!q.length || lsGet('terms', 0) < TERMS_VERSION) return;
    if (job || S.loading) { setTimeout(remoteNext, 2000); return; }
    if ($('modal').style.display === 'block' && !S.remoteModal) { setTimeout(remoteNext, 3000); return; }
    var it = q.shift(); lsSet('plQueue', q);
    var link, epg = it.epg || null, type = it.type === 'xtream' ? 'xtream' : 'url', name = it.name;
    if (type === 'xtream') {
      var cred = 'username=' + encodeURIComponent(it.username) + '&password=' + encodeURIComponent(it.password);
      link = it.server + '/get.php?' + cred + '&type=m3u_plus&output=m3u8';
      if (!epg) epg = it.server + '/xmltv.php?' + cred;
    } else link = it.url;
    if (!link) { remoteNext(); return; }
    if (!name) name = link.replace(/^https?:\/\//i, '').split(/[\/:?]/)[0];
    // same link uploaded again -> reload that playlist instead of adding a copy
    var same = null;
    S.playlists.forEach(function (p) { if (p.url === link) same = p; });
    if (S.remoteModal) { S.remoteModal = false; closeModal(); }
    toast(tr('Playliste modtaget: ', 'Playlist received: ') + name);
    if (same) { same.name = it.name || same.name; savePlaylists(); addPlaylist(same, link); return; }
    var info = { id: newId(), name: name, type: type, url: link, epg: epg, count: 0 };
    S.playlists.push(info); savePlaylists();
    if (!active()) { S.activeId = info.id; lsSet('activeId', info.id); }
    addPlaylist(info, link);
  }
  function openUpload() {
    var url = UPLOAD_PAGE + '?device=' + License.deviceId();
    S.remoteModal = true;
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Upload fra telefon eller PC', 'Upload from phone or PC')));
      var top = el('div', 'actTop'), left = el('div', 'actLeft');
      left.appendChild(el('p', null, tr('Gå til', 'Go to') + ' ' + UPLOAD_PAGE.replace(/^https?:\/\//, '') +
        tr(' og skriv dit enheds-ID. Tilføj M3U-link eller Xtream login - playlisten kommer automatisk her.',
           ', enter your device ID and add your M3U link or Xtream login. The playlist appears here automatically.')));
      left.appendChild(el('div', 'fl', tr('DIT ENHEDS-ID', 'YOUR DEVICE ID')));
      left.appendChild(el('div', 'devid', License.deviceId()));
      var st = el('div', 'waiting', tr('Venter på playliste...', 'Waiting for playlist...'));
      left.appendChild(st);
      top.appendChild(left);
      if (typeof QR !== 'undefined') {
        var qr = el('div', 'qr');
        try { qr.innerHTML = QR.svg(url, 230); } catch (e) { qr = null; }
        if (qr) {
          var box = el('div', 'qrBox'); box.appendChild(qr);
          box.appendChild(el('div', 'qrCap', tr('Scan med telefonen', 'Scan with your phone')));
          top.appendChild(box);
        }
      }
      c.appendChild(top);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Luk', 'Close'), '', function () { S.remoteModal = false; closeModal(); focusMain(); }));
      c.appendChild(row);
      // look for the upload every 4 seconds while this window is open
      var tick = setInterval(function () {
        if (!S.remoteModal || $('modal').style.display !== 'block') { clearInterval(tick); S.remoteModal = false; return; }
        remoteCheck(function (n) { if (n < 0) st.textContent = tr('Ingen forbindelse - prøver igen...', 'No connection - trying again...'); });
      }, 4000);
    });
  }

  function fetchPending() {
    var p = S.needsFetch;
    if (!p || job || $('modal').style.display === 'block') return;
    S.needsFetch = null;
    addPlaylist(p, p.url);
  }
  function reloadActive() {
    var p = active();
    if (!p) { toast(tr('Tilføj først en playliste', 'Add a playlist first')); openAdd(); return; }
    if (!p.url) { toast(tr('Denne playliste har intet link', 'This playlist has no link')); return; }
    addPlaylist(p, p.url);
  }

  function refreshGuide(withProgress) {
    var p = active();
    if (!p || !p.epg) return Promise.resolve();
    var wanted = {}, any = false;
    S.live.forEach(function (e) { if (e.tvg) { wanted[e.tvg] = true; any = true; } });
    if (!any) return Promise.resolve();
    var d = download(p.epg, true, function (l, t) { if (withProgress) busyPhase(tr('Henter TV-guide', 'Loading TV guide'), l, t); });
    if (withProgress && job) job.abort = d.abort;
    var id = p.id;
    return d.promise.then(Epg.toText).then(function (xml) {
      if (withProgress) busyPhase(tr('Læser TV-guide', 'Reading TV guide'));
      return Epg.parseAsync(xml, wanted);
    }).then(function (map) {
      if (S.activeId === id) { Epg.map = map; if (S.view === 'live') { liveList.render(); renderPlayerInfo(); } }
      return DB.put('epg_' + id, { time: Date.now(), map: map });
    });
  }

  function deletePlaylist(p) {
    S.playlists.splice(indexOfPlaylist(p.id), 1);
    savePlaylists();
    DB.del('pl_' + p.id); DB.del('list2_' + p.id); DB.del('epg_' + p.id);
    if (S.activeId === p.id) {
      stop();
      if (S.playlists.length) openPlaylist(S.playlists[0].id);
      else { S.activeId = null; lsSet('activeId', null); Epg.map = {}; build([]); renderHome(); }
    } else renderHome();
  }

  // ------------------------------------------------------------ virtual list (only the visible rows exist)
  function VList(box, rowH, rows, fill, onOk) {
    this.box = box; box._vl = this;
    this.rowH = rowH; this.rows = rows; this.fill = fill; this.onOk = onOk;
    this.items = []; this.sel = 0; this.top = 0; this.els = [];
    for (var i = 0; i < rows; i++) {
      var r = el('div', 'row');
      r.style.top = (i * rowH) + 'px';
      r._slot = i;
      box.appendChild(r);
      this.els.push(r);
    }
  }
  VList.prototype.set = function (items, sel) {
    this.items = items;
    this.sel = Math.max(0, Math.min(sel || 0, items.length - 1));
    this.top = 0;
    this.ensure(); this.render();
  };
  VList.prototype.ensure = function () {
    if (this.sel < this.top) this.top = this.sel;
    if (this.sel >= this.top + this.rows) this.top = this.sel - this.rows + 1;
    this.top = Math.max(0, Math.min(this.top, Math.max(0, this.items.length - this.rows)));
  };
  VList.prototype.render = function () {
    for (var i = 0; i < this.rows; i++) {
      var r = this.els[i], idx = this.top + i, e = this.items[idx];
      if (!e) { r.style.display = 'none'; continue; }
      r.style.display = 'flex';
      this.fill(r, e, idx, idx === this.sel);
    }
  };
  VList.prototype.step = function (d) {
    var n = Math.max(0, Math.min(this.items.length - 1, this.sel + d));
    if (n === this.sel) return false;
    this.sel = n; this.ensure(); this.render();
    return true;
  };
  VList.prototype.cur = function () { return this.items[this.sel]; };
  VList.prototype.selRect = function () {
    var r = this.box.getBoundingClientRect(), y = r.top + (this.sel - this.top) * this.rowH * scale;
    return { left: r.left, right: r.right, top: y, bottom: y + this.rowH * scale };
  };

  // ------------------------------------------------------------ shelves (Netflix-like rows of posters)
  var VIS = 8, CARD_W = 256, ROW_H = 456;
  function Shelf(box) {
    this.box = box; box._shelf = this;
    this.rows = []; this.r = 0; this.c = []; this.st = []; this.slots = [];
    for (var s = 0; s < 2; s++) {
      var row = el('div', 'srow'), cards = [];
      row.style.top = (s * ROW_H) + 'px';
      var t = el('div', 'st'); row.appendChild(t);
      for (var j = 0; j < VIS; j++) {
        var c = el('div', 'card');
        c.style.left = (60 + j * CARD_W) + 'px';
        c.innerHTML = '<div class="pst"><div class="ph"></div><img alt=""><div class="lk">' + I.lockBig + 'PIN</div>' +
          '<div class="fv">' + I.star + '</div><div class="ep"></div></div><div class="cap"></div>';
        c._slot = s; c._j = j;
        row.appendChild(c); cards.push(c);
      }
      box.appendChild(row);
      this.slots.push({ row: row, title: t, cards: cards });
    }
  }
  Shelf.prototype.set = function (rows) {
    this.rows = rows; this.r = 0; this.c = []; this.st = [];
    this.render();
  };
  Shelf.prototype.item = function () { var row = this.rows[this.r]; return row ? row.items[this.c[this.r] || 0] : null; };
  Shelf.prototype.render = function () {
    for (var s = 0; s < this.slots.length; s++) {
      var sl = this.slots[s], ri = this.r + s, row = this.rows[ri];
      if (!row) { sl.row.style.display = 'none'; continue; }
      sl.row.style.display = 'block';
      sl.title.innerHTML = '';
      sl.title.appendChild(document.createTextNode(cleanGroup(row.title)));
      if (row.adult && !S.unlocked) sl.title.insertAdjacentHTML('beforeend', I.lock);
      sl.title.appendChild(el('span', 'cnt', row.items.length + ''));
      var c = this.c[ri] || 0, st = this.st[ri] || 0;
      for (var j = 0; j < VIS; j++) {
        var card = sl.cards[j], idx = st + j, e = row.items[idx];
        if (!e) { card.style.display = 'none'; continue; }
        card.style.display = 'block';
        card._idx = idx;
        var lk = locked(e), pst = card.firstChild;
        card.className = 'card' + (s === 0 && idx === c ? ' cur' : '') + (lk ? ' locked' : '') + (isFav(e) ? ' fav' : '') + (noArt(e) ? ' noart' : '');
        pst.firstChild.textContent = e.name;
        pst.firstChild.style.background = posterBg(e.name);
        setImg(pst, lk ? null : e.logo);
        pst.lastChild.textContent = e.isSeries ? (!e.n ? '' : e.sl.length > 1 ? e.sl.length + ' ' + tr('sæsoner', 'seasons') : e.n + ' ' + tr('afsnit', 'ep.')) : '';
        pst.lastChild.style.display = e.isSeries ? 'block' : 'none';
        card.lastChild.textContent = e.name;
      }
    }
    renderHero();
  };
  Shelf.prototype.step = function (dr, dc) {
    if (dr) {
      var n = this.r + dr;
      if (n < 0 || n >= this.rows.length) return false;
      this.r = n; this.render(); return true;
    }
    var row = this.rows[this.r]; if (!row) return false;
    var c = (this.c[this.r] || 0) + dc;
    if (c < 0) return false;
    if (c >= row.items.length) return true;
    this.select(this.r, c);
    return true;
  };
  Shelf.prototype.select = function (r, c) {
    this.r = r; this.c[r] = c;
    var st = this.st[r] || 0;
    if (c < st) st = c;
    if (c > st + VIS - 3) st = c - (VIS - 3);
    this.st[r] = Math.max(0, st);
    this.render();
  };
  Shelf.prototype.ok = function () { shelfOk(); };
  Shelf.prototype.selRect = function () {
    var sl = this.slots[0], c = this.c[this.r] || 0;
    for (var j = 0; j < VIS; j++) if (sl.cards[j]._idx === c && sl.cards[j].style.display !== 'none') return sl.cards[j].firstChild.getBoundingClientRect();
    return this.box.getBoundingClientRect();
  };

  // ------------------------------------------------------------ poster grid (movies): only the visible cells exist
  var G_COLS = 7, G_ROWS = 3, G_W = 198, G_H = 330;
  var PHONE = /\bphone\b/.test(document.documentElement.className);
  var XH = (window.SEBA_H || 1080) - 1080;            // extra height on screens taller than 16:9
  if (PHONE) { G_COLS = 6; G_ROWS = 2; G_W = 232; G_H = 386; }
  G_COLS = Math.floor((1392 + (window.SEBA_W || 1920) - 1920 - (window.SEBA_SB || 0)) / G_W);
  var G_VIS = Math.max(2, Math.floor(((PHONE ? 772 : 750) + XH) / G_H));   // rows fully visible
  G_ROWS = G_VIS + (PHONE ? 0 : 1);
  function Grid(box) {
    this.box = box; box._shelf = this; this.gc = G_COLS; this.gh = G_H; this.gv = G_VIS;
    this.items = []; this.sel = 0; this.top = 0; this.cells = [];
    for (var i = 0; i < G_COLS * G_ROWS; i++) {
      var c = el('div', 'cell');
      c.style.left = (i % G_COLS) * G_W + 'px';
      c.style.top = Math.floor(i / G_COLS) * G_H + 'px';
      c.innerHTML = '<div class="pst"><div class="ph"></div><img alt=""><div class="fv">' + I.star + '</div><div class="pr"><div></div></div><div class="ep"></div></div><div class="cap"></div>';
      c._slot = i;
      box.appendChild(c); this.cells.push(c);
    }
  }
  Grid.prototype.set = function (items, sel) {
    this.items = items;
    this.sel = Math.max(0, Math.min(sel || 0, items.length - 1));
    this.top = 0; this.ensure(); this.render();
  };
  Grid.prototype.ensure = function () {
    var r = Math.floor(this.sel / G_COLS);
    if (r < this.top) this.top = r;
    if (r > this.top + G_VIS - 1) this.top = r - G_VIS + 1;
    this.top = Math.max(0, this.top);
  };
  Grid.prototype.render = function () {
    for (var i = 0; i < this.cells.length; i++) {
      var c = this.cells[i], idx = this.top * G_COLS + i, e = this.items[idx];
      if (!e) { c.style.display = 'none'; c._idx = null; continue; }
      c.style.display = 'block'; c._idx = idx;
      c.className = 'cell' + (idx === this.sel ? ' cur' : '') + (isFav(e) ? ' fav' : '') + (noArt(e) ? ' noart' : '');
      var pst = c.firstChild;
      pst.firstChild.textContent = e.name;
      pst.firstChild.style.background = posterBg(e.name);
      setImg(pst, e.logo);
      pst.lastChild.style.display = e.isSeries ? 'block' : 'none';
      pst.lastChild.textContent = e.isSeries ? (!e.n ? '' : e.sl.length > 1 ? e.sl.length + ' ' + tr('sæsoner', 'seasons') : e.n + ' ' + tr('afsnit', 'ep.')) : '';
      var fr = e.isSeries ? 0 : resFrac(e), pr = pst.children[3];
      pr.style.display = fr > 0 ? 'block' : 'none'; pr.firstChild.style.width = Math.round(fr * 100) + '%';
      c.lastChild.textContent = e.name;
    }
    renderMovieInfo();
  };
  Grid.prototype.step = function (dr, dc) {
    var n = this.sel, L = this.items.length;
    if (!L) return false;
    if (dc) {
      var col = this.sel % G_COLS;
      if (dc < 0 && col === 0) return false;
      if (dc > 0 && (col === G_COLS - 1 || this.sel + 1 >= L)) return true;
      n = this.sel + dc;
    } else {
      n = this.sel + dr * G_COLS;
      if (n < 0) return false;
      if (n >= L) {
        if (Math.floor((L - 1) / G_COLS) > Math.floor(this.sel / G_COLS)) n = L - 1; else return true;
      }
    }
    this.sel = n; this.ensure(); this.render();
    return true;
  };
  Grid.prototype.item = Grid.prototype.cur = function () { return this.items[this.sel]; };
  Grid.prototype.ok = function () { var e = this.cur(); if (!e) return; if (e.isSeries) openSeries(e); else startVod(e, null); };
  Grid.prototype.selRect = function () {
    for (var i = 0; i < this.cells.length; i++) if (this.cells[i]._idx === this.sel) return this.cells[i].firstChild.getBoundingClientRect();
    return this.box.getBoundingClientRect();
  };

  // ------------------------------------------------------------ screens
  var VIEWS = { home: 'vHome', live: 'vLive', movies: 'vMovies', shelf: 'vShelf', series: 'vSeries' };
  function showView(v) {
    // adult content locks itself again when you leave Live TV / Movies / Series
    if (v === 'home' && S.view !== 'home' && S.unlocked) { S.unlocked = false; toast(tr('Voksenindhold er låst igen', 'Adult content locked again')); }
    S.view = v;
    for (var k in VIEWS) if (VIEWS.hasOwnProperty(k)) { $(VIEWS[k]).style.display = k === v ? 'block' : 'none'; setBody('v-' + k, k === v); }
    renderTop();
  }

  function pill(parent, icon, text, onOk, id) {
    var p = el('div', 'pill f');
    if (id) p.id = id;
    p.innerHTML = icon;
    if (text) p.appendChild(el('span', null, text)); else p.firstChild.classList.add('solo');
    p._onOk = onOk;
    parent.appendChild(p);
    return p;
  }
  function renderTop() {
    var r = $('topRight'), v = S.view;
    r.innerHTML = '';
    if (v === 'live') {
      pill(r, I.home, tr('Hjem', 'Home'), goHome);
      pill(r, I.search, S.query ? '"' + S.query + '"' : tr('Søg', 'Search'), openSearch);
      pill(r, I.list, tr('Playlister', 'Playlists'), openPlaylists);
    } else if (v === 'movies') {
      pill(r, I.home, tr('Hjem', 'Home'), goHome);
      pill(r, I.search, S.mq ? '"' + S.mq + '"' : tr('Søg', 'Search'), openSearch);
    } else if (v === 'shelf') {
      pill(r, I.home, tr('Hjem', 'Home'), goHome);
      pill(r, I.search, S.mq ? '"' + S.mq + '"' : tr('Søg', 'Search'), openSearch);
    } else if (v === 'series') {
      pill(r, I.back, tr('Tilbage', 'Back'), backToShelf);
      pill(r, I.home, tr('Hjem', 'Home'), goHome);
    } else {
      var L = S.license, act = L && L.state !== 'active';
      var ap = pill(r, I.user, act ? tr('Aktivér', 'Activate') : '', function () { openActivation(false); });
      if (act && (L.state === 'expired' || L.daysLeft <= 2)) ap.classList.add('urgent');
    }
    var c = el('div'); c.id = 'clock'; r.appendChild(c);
    tickClock();
  }
  function tickClock() { var c = $('clock'); if (c) c.textContent = hm(Date.now()); }
  setInterval(tickClock, 15000);

  // ---------------- home
  function buildHome() {
    var t = $('tiles');
    var defs = [['live', I.tv, 'Live TV'], ['movies', I.film, tr('Film', 'Movies')], ['series', I.series, tr('Serier', 'Series')]];
    defs.forEach(function (d, i) {
      var x = el('div', 'tile f t' + i);
      x.innerHTML = d[1];
      x.appendChild(el('div', 'tt', d[2]));
      var c = el('div', 'tc'); c.id = 'cnt_' + d[0]; x.appendChild(c);
      x._onOk = function () { if (d[0] === 'live') openLive(); else openMovies(d[0]); };
      t.appendChild(x);
    });
    var a = $('hActs');
    pill(a, I.reload, tr('Genindlæs playliste', 'Reload playlist'), reloadActive, 'hReload');
    pill(a, I.plus, tr('Tilføj playliste', 'Add playlist'), openAdd, 'hAdd');
    pill(a, I.edit, tr('Rediger playliste', 'Edit playlist'), function () {
      var p = active();
      if (!p) { toast(tr('Tilføj først en playliste', 'Add a playlist first')); openAdd(); return; }
      openEditPlaylist(p, true);
    }, 'hEdit');
    pill(a, I.list, tr('Mine playlister', 'My playlists'), openPlaylists);
    pill(a, I.gear, tr('Indstillinger', 'Settings'), openSettings);
    $('hiLabel').textContent = tr('AKTIV PLAYLISTE', 'ACTIVE PLAYLIST');
  }
  function renderHome() {
    var p = active(), ld = S.loading;
    function cnt(id, n, word) { $(id).textContent = ld ? tr('Indlæser...', 'Loading...') : (p ? n + ' ' + word : ''); }
    cnt('cnt_live', S.live.length, tr('kanaler', 'channels'));
    cnt('cnt_movies', S.movies.length, tr('film', 'movies'));
    cnt('cnt_series', S.series.length, tr('serier', 'series'));
    renderCont();
    var ex = $('hiExp');
    ex.className = ''; ex.innerHTML = '';
    $('hReload').style.display = $('hEdit').style.display = p ? '' : 'none';
    $('hAdd').classList.toggle('cta', !p);
    if (!p) {
      $('hiName').textContent = tr('Tilføj din første playliste', 'Add your first playlist');
      $('hiCounts').textContent = tr('Vælg "Tilføj playliste" og indtast dit M3U-link eller Xtream Codes-login – eller upload den fra din telefon.', 'Choose "Add playlist" and enter your M3U link or Xtream Codes login – or upload it from your phone.');
      $('hiUpd').textContent = '';
      return;
    }
    $('hiName').textContent = p.name;
    $('hiCounts').textContent = ld ? tr('Indlæser playliste...', 'Loading playlist...')
      : S.live.length + ' Live TV  ·  ' + S.movies.length + tr(' film  ·  ', ' movies  ·  ') + S.series.length + tr(' serier (', ' series (') + S.nEps + tr(' afsnit)', ' episodes)');
    var a = p.acct, txt, sub = '';
    if (!creds(p)) { txt = tr('Udløbsdato: ikke tilgængelig', 'Expiry date: not available'); sub = tr('Udbyderen giver kun udløbsinfo for Xtream Codes-playlister.', 'Only Xtream Codes playlists report their expiry date.'); ex.className = ''; }
    else if (!a) { txt = tr('Henter abonnementsinfo...', 'Checking subscription...'); }
    else if (a.failed) { txt = tr('Abonnementsinfo kunne ikke hentes', 'Could not get subscription info'); ex.className = 'warn'; }
    else {
      var st = (a.status || '').toLowerCase();
      if (!a.exp) { txt = tr('Abonnement: ', 'Subscription: ') + (a.status || 'Active') + tr(' · ingen udløbsdato', ' · no expiry date'); ex.className = 'ok'; }
      else {
        var days = Math.ceil((a.exp - Date.now()) / 86400000);
        if (days <= 0 || st === 'expired') { txt = tr('Abonnementet er udløbet ', 'Subscription expired ') + dmy(a.exp); ex.className = 'bad'; }
        else {
          txt = tr('Abonnement udløber ', 'Subscription expires ') + dmy(a.exp) + '  (' + days + (days === 1 ? tr(' dag', ' day') : tr(' dage', ' days')) + tr(' tilbage)', ' left)');
          ex.className = days <= 7 ? 'bad' : days <= 30 ? 'warn' : 'ok';
        }
      }
      var bits = [];
      if (a.status) bits.push('Status: ' + a.status);
      if (a.max) bits.push(tr('Forbindelser: ', 'Connections: ') + (a.act || 0) + ' / ' + a.max);
      if (a.trial) bits.push(tr('Prøveabonnement', 'Trial account'));
      sub = bits.join('   ·   ');
    }
    ex.appendChild(document.createTextNode(txt));
    if (sub) ex.appendChild(el('span', 'sub', sub));
    $('hiUpd').textContent = p.updated ? tr('Sidst opdateret ', 'Last updated ') + dmy(p.updated) + ' ' + hm(p.updated) : '';
  }
  var lastHomeTile = null, lastHomeCard = null;
  function homeFocus() {
    if (!active() && !S.loading) return $('hAdd');
    if (lastHomeCard) {
      var cs = $('hcRow').children;
      for (var i = 0; i < cs.length; i++) if (cs[i]._key === lastHomeCard) return cs[i];
    }
    return lastHomeTile && lastHomeTile.parentNode ? lastHomeTile : $('tiles').children[0];
  }

  // ---------------- home: "continue watching" + favorite channels
  function homeItems() {
    var out = [], seen = {}, nCont = 0;
    Object.keys(RES).sort(function (a, b) { return RES[b].at - RES[a].at; }).forEach(function (u) {
      if (out.length >= 10) return;
      var r = RES[u], m = (S.movByUrl || {})[u];
      if (m) { if (!r.done && !locked(m)) { out.push({ k: 'm', e: m, r: r }); nCont++; } return; }
      var ep = (S.epByUrl || {})[u], sr = (ep && ep.ser) || (r.s && S.serByKey && S.serByKey[r.s]);
      if (sr && !seen[sr.key] && !locked(sr)) { seen[sr.key] = 1; out.push({ k: 's', e: sr, ep: ep, r: r }); nCont++; }
    });
    S.live.forEach(function (e) { if (out.length < 16 && favSet[e.url] && !locked(e)) out.push({ k: 'l', e: e }); });
    out.nCont = nCont;
    return out;
  }
  function nextAfter(ep) {
    var s = ep.ser, list = s.seasons[ep.se], i = list.indexOf(ep);
    if (i + 1 < list.length) return list[i + 1];
    var si = s.sl.indexOf(ep.se);
    return si + 1 < s.sl.length ? s.seasons[s.sl[si + 1]][0] : null;
  }
  function homeCard(it) {
    var c = el('div', 'hc f' + (it.k === 'l' ? ' live' : '')), e = it.e, sub = '', frac = 0;
    c.innerHTML = '<div class="pst"><div class="ph"></div><img alt=""></div><div class="ht"><div class="hn"></div><div class="hs"></div></div><div class="hb"><div></div></div>';
    var pst = c.firstChild;
    paintPh(pst.firstChild, e.name);
    setImg(pst, e.logo);
    if (it.k === 'm') {
      frac = it.r.d ? it.r.t / it.r.d : 0;
      sub = Math.max(1, Math.round((it.r.d - it.r.t) / 60)) + tr(' min tilbage', ' min left');
    } else if (it.k === 's') {
      var ep = it.ep;
      if (ep && it.r.done) { var nx = nextAfter(ep); sub = nx ? tr('Næste: ', 'Next: ') + 'S' + two(nx.se) + 'E' + two(nx.ep) : '✓ ' + tr('Set', 'Watched'); }
      else if (ep) { frac = it.r.d ? it.r.t / it.r.d : 0; sub = 'S' + two(ep.se) + 'E' + two(ep.ep) + '  ·  ' + Math.max(1, Math.round((it.r.d - it.r.t) / 60)) + tr(' min tilbage', ' min left'); }
      else sub = tr('Fortsæt serien', 'Continue the series');
    } else {
      var now = Epg.now(e.tvg);
      sub = now ? tr('Nu: ', 'Now: ') + now[2] : (e.group || 'Live TV');
    }
    c.children[1].children[0].textContent = e.name;
    c.children[1].children[1].textContent = sub;
    var bar = c.children[2];
    bar.style.display = frac > 0 ? 'block' : 'none';
    bar.firstChild.style.width = Math.round(Math.min(1, frac) * 100) + '%';
    c._key = it.k + ':' + (e.key || e.url);
    c._onOk = function () { lastHomeCard = c._key; homeOpen(it); };
    return c;
  }
  function homeOpen(it) {
    var e = it.e;
    if (it.k === 'm') startVod(e, null);
    else if (it.k === 's') { openMovies('series'); openSeries(e); }
    else {
      S.lg = '__fav'; S.query = '';
      openLive();
      play(e);
      recomputeLive(true);
    }
  }
  function renderCont() {
    var p = active(), box = $('hCont'), row = $('hcRow');
    var show = !!p && !S.loading;
    box.style.display = show ? 'block' : 'none';
    $('vHome').classList.toggle('withCont', show);
    if (!show) { row.innerHTML = ''; return; }
    var items = homeItems(), had = focused && row.contains(focused) ? focused._key : null;
    var sig = items.map(function (it) { return it.k + (it.e.key || it.e.url) + (it.r ? it.r.at : ''); }).join('|');
    if (sig === row._sig && row.children.length) return;          // nothing changed: keep focus and scroll
    row._sig = sig;
    row.innerHTML = '';
    var nFav = items.length - items.nCont;
    $('hcLabel').textContent = items.nCont && nFav ? tr('FORTSÆT MED AT SE  ·  FAVORITTER', 'CONTINUE WATCHING  ·  FAVORITES')
      : nFav ? tr('DINE FAVORITKANALER', 'YOUR FAVORITE CHANNELS') : tr('FORTSÆT MED AT SE', 'CONTINUE WATCHING');
    $('hcEmpty').style.display = items.length ? 'none' : 'block';
    row.style.display = items.length ? '' : 'none';                 // empty: the hint sits right under the title
    $('hcEmpty').textContent = tr('Film og afsnit du begynder på, vises her – sammen med dine favoritkanaler (tryk RØD på en kanal).',
      'Movies and episodes you start will show up here – together with your favorite channels (press RED on a channel).');
    items.forEach(function (it) { row.appendChild(homeCard(it)); });
    row.scrollLeft = 0;
    if (had) for (var i = 0; i < row.children.length; i++) if (row.children[i]._key === had) { setFocus(row.children[i]); break; }
  }
  function goHome() {
    stop();
    if (S.fs) exitFs();
    showView('home');
    renderHome();
    setFocus(homeFocus());
  }
  function needList() {
    if (S.loading) { toast(tr('Playlisten indlæses - et øjeblik...', 'Loading the playlist - one moment...')); return false; }
    if (!active()) { toast(tr('Tilføj først en playliste', 'Add a playlist first')); openAdd(); return false; }
    return true;
  }

  // ---------------- channel placeholders (no logo): "TV2", "DR1", "CNN" on a colour of its own
  var PH_COL = ['#3949AB', '#00897B', '#C2185B', '#6D4C41', '#5E35B1', '#2E7D32', '#AD1457', '#00838F', '#EF6C00', '#D84315', '#7B1FA2', '#1565C0'];
  var PH_JUNK = /^(hd|fhd|uhd|sd|4k|8k|hevc|h\.?265|h\.?264|raw|backup|vip|\+1|\d{3,4}p|50fps|60fps)$/i;
  function shortName(name) {
    var n = (name || '').replace(/^\s*[\[(|]?\s*[A-Za-z]{2,3}\s*[\])|:]+\s*/, '')      // "DK: ", "|TR| ", "[UK] "
      .replace(/[\[(].*?[\])]/g, ' ').replace(/[|:_\-–·]+/g, ' ');
    var t = n.split(/\s+/).filter(function (w) { return w && !PH_JUNK.test(w); });
    if (!t.length) return (name || '?').trim().charAt(0).toUpperCase() || '?';
    var a = t[0];
    if ((/^[A-Z0-9+]{2,4}$/.test(a) || /\d/.test(a)) && a.length <= 4) {
      if (t[1] && /^\d{1,2}$/.test(t[1]) && (a + t[1]).length <= 4) a += t[1];
      return a.toUpperCase();
    }
    if (t.length === 1) return a.substring(0, 3).toUpperCase();
    var ini = '';
    for (var i = 0; i < t.length && ini.length < 3; i++) ini += t[i].charAt(0);
    return ini.toUpperCase();
  }
  function colOf(name) {
    var h = 0;
    for (var i = 0; i < (name || '').length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
    return PH_COL[Math.abs(h) % PH_COL.length];
  }
  function paintPh(ph, name) {
    var s = shortName(name);
    ph.textContent = s;
    ph.className = 'ph n' + Math.min(4, s.length);
    ph.style.backgroundColor = colOf(name);
  }
  // posters without artwork: a colour of their own instead of a grey box
  function posterBg(name) { return 'linear-gradient(160deg, ' + colOf(name) + ', #141a2e)'; }
  function noArt(e) { return !e.logo || !!badImg[e.logo]; }
  // "Movies | Action" -> "Action" (the screen already says it is movies)
  function cleanGroup(g) {
    var c = (g || '').replace(/^\s*(movies?|films?|vod|series|tv series|tv shows|shows|serier)\s*[|:\-–]+\s*/i, '');
    return c || g || '';
  }

  // ---------------- live TV
  var liveList;
  function liveBase() {
    var g = S.lg;
    if (g === '__fav') return S.live.filter(function (e) { return favSet[e.url] && !locked(e); });
    if (g === '__all') return S.unlocked ? S.live : S.live.filter(function (e) { return !e.adult; });
    for (var i = 0; i < S.liveGroups.length; i++) if (S.liveGroups[i].name === g) return S.liveGroups[i].items;
    return [];
  }
  function openLive() {
    if (!needList()) return;
    if (focused && focused.classList.contains('tile')) { lastHomeTile = focused; lastHomeCard = null; }
    showView('live');
    renderGroups();
    recomputeLive(true);
    renderPlayerInfo();
    setFocus($('list'));
  }
  function renderGroups() {
    var box = $('groupList');
    box.innerHTML = '';
    var favN = 0;
    S.live.forEach(function (e) { if (favSet[e.url]) favN++; });
    var allN = S.unlocked ? S.live.length : S.live.filter(function (e) { return !e.adult; }).length;
    var items = [{ key: '__all', name: tr('Alle kanaler', 'All channels'), n: allN },
                 { key: '__fav', name: tr('Favoritter', 'Favorites'), n: favN }];
    S.liveGroups.forEach(function (g) { items.push({ key: g.name, name: g.name, n: g.items.length, adult: g.adult }); });
    items.forEach(function (it) {
      var d = el('div', 'side f' + (it.key === S.lg ? ' sel' : ''));
      d.appendChild(document.createTextNode(it.name));
      if (it.adult && !S.unlocked) d.insertAdjacentHTML('beforeend', I.lock);
      d.appendChild(el('span', 'cnt', it.n ? it.n + '' : ''));
      d._onOk = function () {
        function go() { S.lg = it.key; S.query = ''; renderGroups(); renderTop(); recomputeLive(true); setFocus($('list')); }
        if (it.adult) requirePin(go); else go();
      };
      box.appendChild(d);
    });
  }
  function recomputeLive(resetSel) {
    var q = S.query.trim().toLowerCase();
    var shown = q ? liveBase().filter(function (e) { return lcOf(e).indexOf(q) >= 0 && !locked(e); }) : liveBase();
    var sel = resetSel ? 0 : liveList.sel;
    if (S.current && resetSel) for (var i = 0; i < shown.length; i++) if (shown[i].url === S.current.url) { sel = i; break; }
    liveList.set(shown, sel);
    var g = S.lg === '__all' ? tr('ALLE KANALER', 'ALL CHANNELS') : S.lg === '__fav' ? tr('FAVORITTER', 'FAVORITES') : S.lg.toUpperCase();
    $('chTitle').textContent = g + (q ? '  ·  "' + S.query + '"' : '');
    $('chCount').textContent = shown.length ? shown.length + '' : '';
    var empty = $('chEmpty');
    if (!shown.length) {
      empty.style.display = 'block';
      empty.textContent = S.lg === '__fav' && !q ? tr('Ingen favoritter endnu\nTryk RØD på en kanal', 'No favorites yet\nPress RED on a channel') : tr('Intet fundet', 'Nothing found');
    } else empty.style.display = 'none';
  }
  function liveSub(e) {
    var now = Epg.now(e.tvg);
    if (now) return tr('Nu: ', 'Now: ') + now[2];
    return e.group || 'Live TV';
  }
  function fillLiveRow(r, e, idx, sel) {
    if (!r._init) {
      r._init = true;
      r.innerHTML = '<div class="num"></div><div class="logo"><div class="ph"></div><img alt=""></div><div class="txt"><div class="nm"></div><div class="sb"></div></div><div class="star"></div>';
    }
    r.className = 'row' + (sel ? ' sel' : '') + (S.current && S.current.url === e.url ? ' playing' : '');
    r.children[0].textContent = idx + 1;
    var logo = r.children[1];
    paintPh(logo.firstChild, e.name);
    setImg(logo, e.logo);
    r.children[2].children[0].textContent = e.name;
    r.children[2].children[1].textContent = liveSub(e);
    r.children[3].innerHTML = favSet[e.url] ? I.star : '';
  }
  function liveOk(e) {
    if (!e) return;
    if (S.current && S.current.url === e.url) enterFs(); else play(e);
  }

  function renderPlayerInfo() {
    var e = S.current && S.current.cat === 'live' ? S.current : null, g = $('guide');
    $('pvTitle').textContent = e ? e.name : tr('Intet afspilles', 'Nothing playing');
    $('pvSub').textContent = e ? liveSub(e) : '';
    $('pvHint').textContent = tr('Vælg en kanal', 'Select a channel to start');
    $('pvErr').innerHTML = '<div class="t">' + tr('Kanalen kan ikke afspilles', "This channel can't be played") + '</div><div class="d">' +
      tr('Den er måske offline eller ikke med i dit abonnement. Prøv en anden kanal.', 'It may be offline or not part of your subscription. Try another channel.') + '</div>';
    $('pvHint').style.display = e ? 'none' : 'block';
    $('pvRes').innerHTML = e ? badges(false) : '';
    g.innerHTML = '';
    var list = e ? Epg.upcoming(e.tvg, 6) : [], t = Date.now();
    $('guideLabel').textContent = tr('TV-GUIDE', 'PROGRAM GUIDE');
    if (!list.length && e && liveList && liveList.items.length > 1) {
      // no guide: show the next channels instead of an empty panel
      $('guideLabel').textContent = tr('NÆSTE KANALER  ·  CH ▲▼', 'UP NEXT  ·  CH ▲▼');
      g.appendChild(el('div', 'gnote', tr('Ingen TV-guide for denne kanal – tilføj et XMLTV-link under "Rediger playliste".', 'No program guide for this channel – add an XMLTV link in "Edit playlist".')));
      var its = liveList.items, at = its.indexOf(e);
      for (var k = 1; k <= 3 && k < its.length; k++) {
        var nx = its[(at + k) % its.length], d = el('div', 'nx'), lg = el('div', 'lg');
        paintPh(lg, nx.name); lg.className = 'lg';
        d.appendChild(lg); d.appendChild(el('div', 't', nx.name)); d.appendChild(el('div', 'n', ((at + k) % its.length + 1) + ''));
        g.appendChild(d);
      }
      return;
    }
    if (!list.length) g.appendChild(el('div', 'none', tr('Ingen guide for denne kanal', 'No guide data for this channel')));
    list.forEach(function (p) {
      g.appendChild(el('div', 'g' + (p[0] <= t && t < p[1] ? ' now' : ''), hm(p[0]) + ' – ' + hm(p[1]) + '   ' + p[2]));
    });
  }

  // ---------------- movies: groups on the left, poster grid on the right
  var grid;
  function kItems() { return S.kind === 'series' ? S.series : S.movies; }
  function kGroups() { return S.kind === 'series' ? S.seriesGroups : S.movieGroups; }
  function openMovies(kind) {
    S.kind = kind || 'movies';
    if (!needList()) return;
    if (focused && focused.classList.contains('tile')) { lastHomeTile = focused; lastHomeCard = null; }
    S.mg = continueItems(S.kind).length ? '__cont' : '__all'; S.mq = '';
    showView('movies');
    renderMovieGroups();
    recomputeMovies(true);
    setFocus($('grid'));
  }
  function movieBase() {
    var g = S.mg;
    var items = kItems(), groups = kGroups();
    if (g === '__fav') return items.filter(function (e) { return isFav(e) && !locked(e); });
    if (g === '__cont') return continueItems(S.kind);
    if (g === '__all') return S.unlocked ? items : items.filter(function (e) { return !e.adult; });
    for (var i = 0; i < groups.length; i++) if (groups[i].name === g) return groups[i].items;
    return [];
  }
  function renderMovieGroups() {
    var box = $('mGroups'), favN = 0, allN = 0;
    box.innerHTML = '';
    kItems().forEach(function (e) { if (isFav(e)) favN++; if (S.unlocked || !e.adult) allN++; });
    var ser = S.kind === 'series';
    var items = [{ key: '__all', name: ser ? tr('Alle serier', 'All series') : tr('Alle film', 'All movies'), n: allN },
                 { key: '__fav', name: tr('Favoritter', 'Favorites'), n: favN }];
    var contN = continueItems(S.kind).length;
    if (contN) items.unshift({ key: '__cont', name: tr('Fortsæt med at se', 'Continue watching'), n: contN });
    kGroups().forEach(function (g) { items.push({ key: g.name, name: cleanGroup(g.name), n: g.items.length, adult: g.adult }); });
    items.forEach(function (it) {
      var d = el('div', 'side f' + (it.key === S.mg ? ' sel' : ''));
      d.appendChild(document.createTextNode(it.name));
      if (it.adult && !S.unlocked) d.insertAdjacentHTML('beforeend', I.lock);
      d.appendChild(el('span', 'cnt', it.n ? it.n + '' : ''));
      d._onOk = function () {
        function go() { S.mg = it.key; S.mq = ''; renderMovieGroups(); renderTop(); recomputeMovies(true); setFocus($('grid')); }
        if (it.adult) requirePin(go); else go();
      };
      box.appendChild(d);
    });
  }
  function recomputeMovies(reset) {
    var q = S.mq.trim().toLowerCase();
    var list = q ? movieBase().filter(function (e) { return lcOf(e).indexOf(q) >= 0 && !locked(e); }) : movieBase();
    grid.set(list, reset ? 0 : grid.sel);
    var ser = S.kind === 'series';
    var g = S.mg === '__all' ? (ser ? tr('ALLE SERIER', 'ALL SERIES') : tr('ALLE FILM', 'ALL MOVIES')) : S.mg === '__fav' ? tr('FAVORITTER', 'FAVORITES')
      : S.mg === '__cont' ? tr('FORTSÆT MED AT SE', 'CONTINUE WATCHING') : cleanGroup(S.mg).toUpperCase();
    $('mTitle').textContent = g + (q ? '  ·  "' + S.mq + '"' : '');
    $('mCount').textContent = list.length ? list.length + '' : '';
    var em = $('mEmpty');
    em.style.display = list.length ? 'none' : 'block';
    em.textContent = S.mg === '__fav' && !q ? (ser ? tr('Ingen favoritter endnu\nTryk RØD på en serie', 'No favorites yet\nPress RED on a series') : tr('Ingen favoritter endnu\nTryk RØD på en film', 'No favorites yet\nPress RED on a movie'))
      : q ? tr('Intet fundet', 'Nothing found') : ser ? tr('Ingen serier i denne gruppe', 'No series in this group') : tr('Ingen film i denne gruppe', 'No movies in this group');
  }
  function renderMovieInfo() {
    var e = grid && grid.cur();
    $('mName').textContent = e ? e.name : '';
    var t = e && !e.isSeries ? streamType(e.url) : null;
    var rm = e && !e.isSeries ? resGet(e) : null;
    var info = e && e.isSeries && !e.n ? tr('Serie', 'Series') : e && e.isSeries ? e.sl.length + ' ' + (e.sl.length === 1 ? tr('sæson', 'season') : tr('sæsoner', 'seasons')) + ', ' + e.n + ' ' + tr('afsnit', 'episodes') : t;
    $('mMeta').textContent = e ? [cleanGroup(e.group), info || '', rm && rm.t && !rm.done ? tr('Stoppet ved ', 'Stopped at ') + mmss(rm.t) : '', isFav(e) ? tr('★ Favorit', '★ Favorite') : ''].filter(function (x) { return x; }).join('   ·   ') +
      '   ·   OK = ' + (e.isSeries ? tr('vis sæsoner', 'show seasons') : tr('afspil', 'play')) + '   ·   ' + tr('RØD = favorit', 'RED = favorite') : '';
  }

  // ---------------- series shelves
  var shelf;
  function openShelf(kind) {
    if (!needList()) return;
    if (focused && focused.classList.contains('tile')) lastHomeTile = focused;
    S.kind = kind; S.mq = '';
    showView('shelf');
    buildShelf();
    setFocus($('shelf'));
  }
  function buildShelf() {
    var movies = S.kind === 'movies', items = movies ? S.movies : S.series, groups = movies ? S.movieGroups : S.seriesGroups, rows = [];
    if (S.mq) {
      var q = S.mq.toLowerCase();
      var hit = items.filter(function (e) { return lcOf(e).indexOf(q) >= 0 && !locked(e); });
      rows.push({ title: tr('Søgning: ', 'Search: ') + '"' + S.mq + '"', items: hit });
    } else {
      var fav = items.filter(function (e) { return isFav(e) && !locked(e); });
      if (fav.length) rows.push({ title: tr('Mine favoritter', 'My favorites'), items: fav });
      groups.forEach(function (g) { rows.push({ title: g.name, items: g.items, adult: g.adult }); });
    }
    rows = rows.filter(function (r) { return r.items.length; });
    shelf.set(rows);
    var em = $('shelfEmpty');
    em.style.display = rows.length ? 'none' : 'block';
    em.textContent = S.mq ? tr('Intet fundet', 'Nothing found') : movies ? tr('Ingen film i denne playliste', 'No movies in this playlist') : tr('Ingen serier i denne playliste', 'No series in this playlist');
    renderTop();
  }
  function renderHero() {
    var e = shelf.item(), movies = S.kind === 'movies';
    $('heroKind').textContent = movies ? tr('FILM', 'MOVIES') : tr('SERIER', 'SERIES');
    if (!e) { $('heroTitle').textContent = ''; $('heroMeta').textContent = ''; $('heroImg').style.backgroundImage = ''; $('heroHint').innerHTML = ''; return; }
    var lk = locked(e);
    $('heroTitle').textContent = e.name;
    var meta = [];
    if (e.isSeries && e.n) { meta.push(e.sl.length + ' ' + (e.sl.length === 1 ? tr('sæson', 'season') : tr('sæsoner', 'seasons'))); meta.push(e.n + ' ' + tr('afsnit', 'episodes')); }
    if (e.group) meta.push(e.group);
    $('heroMeta').textContent = meta.join('   ·   ');
    var src = !lk && e.logo && !badImg[e.logo] ? e.logo : '';
    $('heroImg').style.backgroundImage = src ? 'url("' + src.replace(/"/g, '%22') + '")' : '';
    $('heroHint').innerHTML = '<span>OK = ' + (lk ? tr('indtast PIN', 'enter PIN') : e.isSeries ? tr('vis sæsoner og afsnit', 'show seasons & episodes') : tr('afspil', 'play')) + '</span>' +
      '<span><i class="k red"></i>' + (isFav(e) ? tr('Fjern favorit', 'Remove favorite') : tr('Favorit', 'Favorite')) + '</span>' +
      '<span><i class="k yellow"></i>' + tr('Søg', 'Search') + '</span>';
  }
  function shelfOk() {
    var e = shelf.item(); if (!e) return;
    function go() {
      shelf.render();
      if (e.isSeries) openSeries(e); else playVod(e, null);
    }
    if (e.adult) requirePin(go); else go();
  }
  function backToShelf() {
    showView('movies');
    grid.render();
    setFocus($('grid'));
  }

  // ---------------- one series
  var epList;
  function openSeries(s) {
    if (s.xs != null && !s.loaded) {
      busy(tr('Henter afsnit: ', 'Loading episodes: ') + s.name);
      loadSeriesEps(s).then(function () { busyEnd(); openSeries(s); }, function (e) { busyEnd(); toast(tr('Kunne ikke hente afsnit: ', 'Could not load episodes: ') + e.message); });
      return;
    }
    S.ser = s; S.season = s.sl[0];
    showView('series');
    var src = s.logo && !badImg[s.logo] ? s.logo : '';
    $('sdBack').style.backgroundImage = src ? 'url("' + src.replace(/"/g, '%22') + '")' : 'radial-gradient(900px 600px at 70% 20%, ' + colOf(s.name) + ', rgba(0,0,0,0))';
    $('sdBack').style.opacity = src ? '' : '.45';
    var pst = $('sdPoster'); pst.firstChild.textContent = s.name; pst.firstChild.style.background = posterBg(s.name); setImg(pst, s.logo);
    pst.classList.toggle('noart', !src);
    $('sdTitle').textContent = s.name;
    $('sdMeta').textContent = s.sl.length + ' ' + (s.sl.length === 1 ? tr('sæson', 'season') : tr('sæsoner', 'seasons')) + '   ·   ' + s.n + ' ' + tr('afsnit', 'episodes') + (s.group ? '   ·   ' + cleanGroup(s.group) : '');
    $('sdHints').innerHTML = '<span>OK = ' + tr('afspil afsnit', 'play episode') + '</span><br><span>' + tr('OP = vælg sæson', 'UP = choose season') + '</span><br><span><i class="k red"></i>' + tr('Favorit', 'Favorite') + '</span><br><span>BACK = ' + tr('tilbage', 'back') + '</span>';
    var last = lastEpisode(s), sel = 0;
    if (last) {
      var lr = RES[last.url], list = s.seasons[last.se], li = list.indexOf(last);
      S.season = last.se; sel = li;
      if (lr && lr.done) {            // finished: go to the next episode
        if (li + 1 < list.length) sel = li + 1;
        else { var si = s.sl.indexOf(last.se); if (si + 1 < s.sl.length) { S.season = s.sl[si + 1]; sel = 0; } }
      }
    }
    renderSeasons();
    epList.set(s.seasons[S.season], sel);
    setFocus($('epList'));
  }
  function renderSeasons() {
    var box = $('sdSeasons'), s = S.ser;
    box.innerHTML = '';
    s.sl.forEach(function (n) {
      var b = el('div', 'season f' + (n === S.season ? ' sel' : ''), tr('Sæson ', 'Season ') + n);
      b._onOk = function () { S.season = n; renderSeasons(); epList.set(s.seasons[n], 0); setFocus($('epList')); };
      box.appendChild(b);
    });
  }
  function fillEpRow(r, e, idx, sel) {
    if (!r._init) {
      r._init = true;
      r.innerHTML = '<div class="num"></div><div class="txt"><div class="nm"></div><div class="sb"></div></div><div class="epr"><div></div></div>';
    }
    r.className = 'row' + (sel ? ' sel' : '') + (S.current && S.current.url === e.url ? ' playing' : '');
    r.children[0].textContent = 'E' + two(e.ep);
    r.children[1].children[0].textContent = e.et || (tr('Afsnit ', 'Episode ') + e.ep);
    var rr = resGet(e), info = tr('Sæson ', 'Season ') + e.se + (e.et ? '  ·  ' + tr('Afsnit ', 'Episode ') + e.ep : '');
    if (rr && rr.done) info += '  ·  ✓ ' + tr('Set', 'Watched');
    else if (rr && rr.t) info += '  ·  ' + tr('Stoppet ved ', 'Stopped at ') + mmss(rr.t) + ' / ' + mmss(rr.d);
    r.children[1].children[1].textContent = info;
    var bar = r.children[2], fr = rr && rr.done ? 1 : resFrac(e);
    bar.style.display = fr > 0 ? 'block' : 'none'; bar.firstChild.style.width = Math.round(fr * 100) + '%';
  }

  // ------------------------------------------------------------ continue watching (positions saved automatically)
  var RES = lsGet('resume', {});
  function resGet(e) { return e ? RES[e.url] : null; }
  function resFrac(e) { var r = resGet(e); return r && !r.done && r.d ? Math.min(1, r.t / r.d) : 0; }
  function resSave(force) {
    var e = S.current;
    if (!e || e.cat === 'live') return;
    var t = vid.currentTime, d = vid.duration;
    if (!isFinite(d) || d < 120 || !(t >= 0)) return;
    var r = RES[e.url];
    if (t > d - 90 || t / d > 0.95) RES[e.url] = { done: 1, at: Date.now(), s: e.ser ? e.ser.key : null };
    else if (t >= 30) RES[e.url] = { t: Math.floor(t), d: Math.floor(d), at: Date.now(), s: e.ser ? e.ser.key : null };
    else if (!r || !force) return;
    var keys = Object.keys(RES);
    if (keys.length > 400) {           // keep the newest 400
      keys.sort(function (a, b) { return RES[b].at - RES[a].at; });
      for (var i = 400; i < keys.length; i++) delete RES[keys[i]];
    }
    lsSet('resume', RES);
  }
  setInterval(function () { if (S.current && !vid.paused) resSave(false); }, 10000);
  function continueItems(kind) {
    var keys = Object.keys(RES).sort(function (a, b) { return RES[b].at - RES[a].at; }), out = [], seen = {};
    keys.forEach(function (u) {
      var r = RES[u];
      if (kind === 'movies') { var m = (S.movByUrl || {})[u]; if (m && !r.done && !locked(m)) out.push(m); }
      else { var ep = (S.epByUrl || {})[u], sr = (ep && ep.ser) || (r.s && S.serByKey && S.serByKey[r.s]); if (sr && !seen[sr.key] && !locked(sr)) { seen[sr.key] = 1; out.push(sr); } }
    });
    return out;
  }
  // last episode watched in a series (for the series page)
  function lastEpisode(s) {
    var best = null, bt = 0;
    s.sl.forEach(function (n) { s.seasons[n].forEach(function (e) { var r = RES[e.url]; if (r && r.at > bt) { bt = r.at; best = e; } }); });
    return best;
  }
  // start a movie / episode: ask to continue when it was stopped half-way
  function startVod(e, ctx) {
    var r = resGet(e);
    if (!r || r.done || !r.t || r.t < 60) { playVod(e, ctx, 0); return; }
    modal(function (c) {
      c.appendChild(el('h1', null, e.cat === 'series' ? e.sn + '  –  S' + two(e.se) + 'E' + two(e.ep) : e.name));
      c.appendChild(el('p', null, tr('Du stoppede ved ', 'You stopped at ') + mmss(r.t) + tr(' af ', ' of ') + mmss(r.d) + '.'));
      var bar = el('div', 'resBar'), fill = el('div'); fill.style.width = Math.round(r.t * 100 / r.d) + '%'; bar.appendChild(fill); c.appendChild(bar);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Start forfra', 'Start from the beginning'), '', function () { closeModal(); playVod(e, ctx, 0); }));
      row.appendChild(button(tr('Fortsæt fra ', 'Continue from ') + mmss(r.t), 'primary', function () { closeModal(); playVod(e, ctx, r.t); }));
      c.appendChild(row);
    });
    setFocus($('modalCard').querySelector('.btn.primary'));
  }

  // ------------------------------------------------------------ player
  var vid = window.SebaVideo || $('vid');     // Android: native player with the same interface
  function isVod() { return !!(S.current && S.current.cat !== 'live'); }

  function play(e, startAt) {
    if (S.current && S.current !== e) resSave(true);
    S.current = e;
    lsSet('lastUrl', e.url);
    setBody('pverr', false);
    setBody('playing', true);
    setBody('live', e.cat === 'live');
    setBody('buffering', true);
    vid.src = e.url;
    vid.load();
    lunaWatch();
    if (startAt > 0) vid.addEventListener('loadedmetadata', function once() {
      vid.removeEventListener('loadedmetadata', once);
      try { vid.currentTime = startAt; } catch (x) {}
    });
    var pr = vid.play();
    if (pr && pr.catch) pr.catch(function () {});
    if (S.view === 'live') { liveList.render(); renderPlayerInfo(); }
    if (S.view === 'series') epList.render();
    if (S.fs) { showInfo(); if (isVod()) showBar(false); }
  }
  function playVod(e, ctx, startAt) {
    S.ctx = ctx;
    play(e, startAt);
    enterFs();
  }
  function stop() {
    resSave(true);
    if (S.current) S.lastMedia = S.current.name + ' – ' + mediaDebug();
    vid.pause(); vid.removeAttribute('src'); try { vid.load(); } catch (x) {}
    S.current = null; S.ctx = null;
    setBody('playing', false); setBody('buffering', false); setBody('pverr', false);
    if (S.fs) exitFs();
    if (S.view === 'live') { liveList.render(); renderPlayerInfo(); }
  }
  vid.addEventListener('waiting', function () { setBody('buffering', true); });
  vid.addEventListener('playing', function () { setBody('buffering', false); });
  vid.addEventListener('canplay', function () { setBody('buffering', false); });
  function resUpdate() {
    if (S.view === 'live' && !S.fs) $('pvRes').innerHTML = S.current ? badges(false) : '';
    if (S.fs && $('osd').style.display === 'block') showInfo(true);
  }
  vid.addEventListener('loadedmetadata', resUpdate);
  vid.addEventListener('resize', resUpdate);
  vid.addEventListener('error', function () {
    if (!S.current) return;
    setBody('buffering', false);
    if (S.view === 'live' && !S.fs) setBody('pverr', true);
    else toast(tr('Kan ikke afspille denne stream', "Can't play this stream"));
  });
  vid.addEventListener('ended', function () {
    if (!S.current || !isVod()) return;
    RES[S.current.url] = { done: 1, at: Date.now(), s: S.current.ser ? S.current.ser.key : null }; lsSet('resume', RES);
    if (S.ctx && S.ctx.series) nextEpisode(true); else if (S.fs) exitFs();
  });

  function resLabel() {
    var w = vid.videoWidth, h = vid.videoHeight;
    if (!w || !h) return null;
    var q = h >= 2000 || w >= 3800 ? '4K UHD' : h >= 1000 || w >= 1900 ? 'Full HD' : h >= 700 || w >= 1270 ? 'HD' : 'SD';
    return { size: w + '×' + h, q: q };
  }
  function streamType(url) {
    var u = (url || '').toLowerCase().split('?')[0];
    if (/\.m3u8$/.test(u)) return 'HLS';
    if (/\.ts$/.test(u)) return 'MPEG-TS';
    var m = /\.(mp4|mkv|avi|mov|webm)$/.exec(u);
    return m ? m[1].toUpperCase() : null;
  }
  function trackCount(list) { try { return list ? list.length : 0; } catch (x) { return 0; } }
  function badges(withClock) {
    var e = S.current; if (!e) return '';
    var h = '';
    if (e.cat === 'live') h += '<span class="badge live">LIVE</span>';
    var r = resLabel();
    if (r) h += '<span class="badge hd">' + r.q + '</span><span class="badge">' + r.size + '</span>';
    else h += '<span class="badge">' + tr('Opløsning ...', 'Resolution ...') + '</span>';
    var t = streamType(e.url); if (t) h += '<span class="badge">' + t + '</span>';
    var a = audioCount(); if (a > 1) h += '<span class="badge">' + a + ' ' + tr('lydspor', 'audio tracks') + '</span>';
    var sb = subCount(); if (sb) h += '<span class="badge">' + sb + ' ' + tr('undertekster', 'subtitles') + '</span>';
    if (withClock) h += '<span class="badge">' + hm(Date.now()) + '</span>';
    return h;
  }

  function zap(d) {
    var items = liveList.items;
    if (!items.length || isVod()) return;
    var i = -1;
    if (S.current) for (var k = 0; k < items.length; k++) if (items[k].url === S.current.url) { i = k; break; }
    var n = i < 0 ? 0 : (i + d + items.length) % items.length;
    liveList.sel = n; liveList.ensure();
    play(items[n]);
  }
  function togglePause() {
    if (!S.current) return;
    if (vid.paused) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause();
    if (S.fs) showBar(S.barFocus);
  }
  function seekBy(sec) {
    if (!isVod() || !isFinite(vid.duration)) { if (S.fs) showInfo(); return; }
    vid.currentTime = Math.max(0, Math.min(vid.duration - 1, vid.currentTime + sec));
    if (S.fs) showBar(S.barFocus);
  }
  function nextEpisode(auto) {
    var c = S.ctx && S.ctx.series, e = S.current;
    if (!c || !e) return;
    var list = c.seasons[e.se], i = list ? list.indexOf(e) : -1, nx = null;
    if (i >= 0 && i + 1 < list.length) nx = list[i + 1];
    else {
      var si = c.sl.indexOf(e.se);
      if (si >= 0 && si + 1 < c.sl.length) nx = c.seasons[c.sl[si + 1]][0];
    }
    if (!nx) { toast(tr('Det var sidste afsnit', 'That was the last episode')); if (auto) exitFs(); return; }
    if (nx.se !== S.season) { S.season = nx.se; renderSeasons(); epList.set(c.seasons[nx.se], 0); }
    epList.sel = epList.items.indexOf(nx); epList.ensure();
    toast(tr('Næste: Sæson ', 'Next: Season ') + nx.se + tr(', afsnit ', ', episode ') + nx.ep);
    var rn = resGet(nx);
    play(nx, rn && !rn.done && rn.t > 60 ? rn.t : 0);
  }

  // ---------------- full screen
  var osdTimer, barTimer;
  function enterFs() {
    if (!S.current) return;
    S.fs = true; setBody('fs', true);
    buildFsButtons();
    showInfo();
    if (isVod()) showBar(false);
  }
  function exitFs() {
    if (!S.fs) return;
    S.fs = false; setBody('fs', false);
    S.barFocus = false;
    $('osd').style.display = 'none'; $('fsBar').style.display = 'none';
    if (isVod()) stop();            // movies / episodes only play in full screen
    if (S.view === 'home') renderHome();
    focusMain();
  }
  function showInfo(keepTimer) {
    var e = S.current; if (!e) return;
    var o = $('osd'), num = '';
    if (e.cat === 'live') { var idx = liveList.items.indexOf(e); if (idx >= 0) num = (idx + 1) + '   '; }
    o.innerHTML = '';
    var name = e.cat === 'series' ? e.sn + '  –  S' + two(e.se) + 'E' + two(e.ep) : e.name;
    o.appendChild(el('div', 'on', num + name));
    if (e.cat === 'series' && e.et) o.appendChild(el('div', 'og', e.et));
    else if (e.group) o.appendChild(el('div', 'og', e.group));
    if (e.cat === 'live') {
      var nw = Epg.now(e.tvg), nx = Epg.upcoming(e.tvg, 2)[nw ? 1 : 0];
      if (nw) o.appendChild(el('div', 'oe', hm(nw[0]) + ' – ' + hm(nw[1]) + '   ' + nw[2]));
      if (nx) o.appendChild(el('div', 'oe nx', tr('Næste: ', 'Next: ') + hm(nx[0]) + '   ' + nx[2]));
    }
    var b = el('div', 'ob'); b.innerHTML = badges(true); o.appendChild(b);
    o.style.display = 'block';
    if (keepTimer) return;
    clearTimeout(osdTimer);
    osdTimer = setTimeout(function () { o.style.display = 'none'; }, 5000);
  }
  function buildFsButtons() {
    var box = $('fsCtl'), defs = [];
    box.innerHTML = '';
    if (isVod()) {
      defs.push(['rw', I.rw, '']); defs.push(['pp', I.pause, '']); defs.push(['ff', I.ff, '']);
      if (S.ctx && S.ctx.series) defs.push(['nextEp', I.next, tr('Næste afsnit', 'Next episode')]);
    } else { defs.push(['prev', I.prev, '']); defs.push(['next', I.next, '']); }
    defs.push(['audio', I.audio, tr('Lyd', 'Audio')]);
    defs.push(['subs', I.subs, tr('Undertekster', 'Subtitles')]);
    defs.push(['close', I.close, '']);
    defs.forEach(function (d) {
      var b = el('div', 'fsBtn');
      b.setAttribute('data-fs', d[0]);
      b.innerHTML = d[1] + (d[2] ? '<span>' + d[2] + '</span>' : '');
      box.appendChild(b);
    });
    S.fsIdx = isVod() ? 1 : 0;
    $('fsHints').textContent = isVod()
      ? tr('VENSTRE/HØJRE spol 10 s  ·  OK knapper  ·  GUL lyd  ·  BLÅ undertekster  ·  BACK luk', 'LEFT/RIGHT jump 10 s  ·  OK buttons  ·  YELLOW audio  ·  BLUE subtitles  ·  BACK close')
      : tr('OP/NED skift kanal  ·  OK tilbage til listen  ·  GUL lyd  ·  BLÅ undertekster  ·  INFO detaljer', 'UP/DOWN change channel  ·  OK back to the list  ·  YELLOW audio  ·  BLUE subtitles  ·  INFO details');
  }
  function fsFocus() {
    var b = $('fsCtl').children;
    for (var i = 0; i < b.length; i++) b[i].classList.toggle('focus', !!S.barFocus && i === S.fsIdx);
  }
  function showBar(focusMode, refreshOnly) {
    var e = S.current; if (!e) return;
    S.barFocus = !!focusMode;
    var name = e.cat === 'series' ? e.sn + '  –  S' + two(e.se) + 'E' + two(e.ep) + (e.et ? '  ' + e.et : '') : e.name;
    $('fsName').textContent = (vid.paused && isVod() ? tr('Pause – ', 'Paused – ') : '') + name;
    var now = e.cat === 'live' ? Epg.now(e.tvg) : null, next = e.cat === 'live' ? Epg.upcoming(e.tvg, 2)[now ? 1 : 0] : null;
    var line = now ? hm(now[0]) + '–' + hm(now[1]) + '  ' + now[2] : (e.group || '');
    if (next) line += '     ' + tr('Næste: ', 'Next: ') + hm(next[0]) + '  ' + next[2];
    var ct = scrub ? scrub.t : vid.currentTime;
    if (isVod() && isFinite(vid.duration)) line = mmss(ct) + ' / ' + mmss(vid.duration) + '   ·   -' + mmss(vid.duration - ct);
    $('fsNow').textContent = line;
    var frac = 0;
    if (isVod() && isFinite(vid.duration) && vid.duration > 0) frac = ct / vid.duration;
    else if (now) frac = (Date.now() - now[0]) / (now[1] - now[0]);
    $('fsProgFill').style.width = Math.max(0, Math.min(100, frac * 100)) + '%';
    var pp = $('fsCtl').querySelector('[data-fs="pp"]');
    if (pp) pp.innerHTML = vid.paused ? I.playI : I.pause;
    fsFocus();
    if (refreshOnly) return;          // just update time / progress, keep the hide timer running
    $('fsBar').style.display = 'block';
    clearTimeout(barTimer);
    barTimer = setTimeout(function () {
      if (vid.paused && isVod()) return;
      $('fsBar').style.display = 'none'; S.barFocus = false;
    }, S.barFocus ? 8000 : 4000);
  }
  // drag or tap the progress bar (touch screen, mouse or Magic Remote pointer) to jump in movies and episodes
  var scrub = null;
  function scrubAt(x) {
    var r = $('fsProg').getBoundingClientRect(), f = Math.max(0, Math.min(1, (x - r.left) / (r.width || 1)));
    scrub.t = f * vid.duration;
    showBar(S.barFocus);
  }
  function scrubStart(x, ev) {
    if (!S.fs || !isVod() || !isFinite(vid.duration) || !(vid.duration > 0)) return;
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    scrub = { t: vid.currentTime };
    $('fsProg').className = 'drag';
    scrubAt(x);
  }
  function scrubMove(x, ev) { if (!scrub) return; if (ev) ev.preventDefault(); scrubAt(x); }
  function scrubEnd() {
    if (!scrub) return;
    var t = scrub.t; scrub = null;
    $('fsProg').className = '';
    vid.currentTime = Math.max(0, Math.min(vid.duration - 1, t));
    showBar(S.barFocus);
  }
  (function () {
    var bar = $('fsProg');
    function px(ev) { var t = ev.touches && ev.touches[0] || ev.changedTouches && ev.changedTouches[0]; return t ? t.clientX : ev.clientX; }
    bar.addEventListener('touchstart', function (ev) { scrubStart(px(ev), ev); }, { passive: false });
    document.addEventListener('touchmove', function (ev) { if (scrub) scrubMove(px(ev), ev); }, { passive: false });
    document.addEventListener('touchend', function () { scrubEnd(); });
    bar.addEventListener('mousedown', function (ev) { scrubStart(ev.clientX, ev); });
    document.addEventListener('mousemove', function (ev) { if (scrub) scrubMove(ev.clientX, ev); });
    document.addEventListener('mouseup', function () { scrubEnd(); });
    bar.addEventListener('click', function (ev) { ev.stopPropagation(); });
  })();
  function hideBar() { clearTimeout(barTimer); $('fsBar').style.display = 'none'; S.barFocus = false; }
  function fsAct(a) {
    if (a === 'prev') zap(-1); else if (a === 'next') zap(1);
    else if (a === 'rw') seekBy(-10); else if (a === 'ff') seekBy(10);
    else if (a === 'pp') togglePause();
    else if (a === 'nextEp') nextEpisode(false);
    else if (a === 'audio') openAudio();
    else if (a === 'subs') openSubs();
    else if (a === 'close') { exitFs(); return; }
    if (S.fs && $('modal').style.display !== 'block') showBar(S.barFocus);
  }

  // ---------------- audio tracks / subtitles
  // 1) HTML5 tracks (if the browser exposes them)
  // 2) webOS media pipeline (luna://com.webos.media) - embedded tracks in MKV / TS / HLS on LG TVs
  function subTracks() {
    var t = vid.textTracks, out = [];
    try { for (var i = 0; t && i < t.length; i++) if (t[i].kind === 'subtitles' || t[i].kind === 'captions') out.push(t[i]); } catch (x) {}
    return out;
  }
  var LANG = { eng: 'English', en: 'English', dan: 'Danish', da: 'Danish', tur: 'Turkish', tr: 'Turkish', ger: 'German', deu: 'German', de: 'German',
    swe: 'Swedish', sv: 'Swedish', nor: 'Norwegian', nob: 'Norwegian', no: 'Norwegian', fin: 'Finnish', fi: 'Finnish', fre: 'French', fra: 'French', fr: 'French',
    spa: 'Spanish', es: 'Spanish', ita: 'Italian', it: 'Italian', dut: 'Dutch', nld: 'Dutch', nl: 'Dutch', pol: 'Polish', pl: 'Polish', ara: 'Arabic', ar: 'Arabic',
    por: 'Portuguese', pt: 'Portuguese', rus: 'Russian', ru: 'Russian', kur: 'Kurdish', ku: 'Kurdish', per: 'Persian', fas: 'Persian', fa: 'Persian',
    gre: 'Greek', ell: 'Greek', hin: 'Hindi', jpn: 'Japanese', kor: 'Korean', chi: 'Chinese', zho: 'Chinese', und: '' };
  function langName(l) { l = (l || '').trim(); var k = l.toLowerCase(); return LANG.hasOwnProperty(k) ? LANG[k] : l; }
  function trackName(t, i) {
    var n = (t.label || '').trim(), l = langName(t.language);
    if (n && l && n.toLowerCase().indexOf(l.toLowerCase()) < 0) n += ' (' + l + ')';
    return n || l || (tr('Spor ', 'Track ') + (i + 1));
  }

  // webOS media service
  var MT = { id: null, bridge: null, audio: [], text: [], aIdx: -1, tIdx: -1, info: false };
  function hasLuna() { return typeof PalmServiceBridge !== 'undefined'; }
  function luna(uri, params, cb, keep) {
    try {
      var b = new PalmServiceBridge();
      b.onservicecallback = function (m) { try { if (cb) cb(JSON.parse(m)); } catch (x) {} };
      b.call(uri, JSON.stringify(params));
      return keep ? b : null;
    } catch (x) { return null; }
  }
  function lunaReset() {
    if (MT.bridge && MT.bridge.cancel) { try { MT.bridge.cancel(); } catch (x) {} }
    MT = { id: null, bridge: null, audio: [], text: [], aIdx: -1, tIdx: -1, info: false };
  }
  // find track lists anywhere in a media-service message (the layout differs between webOS versions)
  function findArr(o, names, depth) {
    if (!o || typeof o !== 'object' || depth > 5) return null;
    for (var i = 0; i < names.length; i++) if (o[names[i]] && o[names[i]].length != null && typeof o[names[i]] !== 'string') return o[names[i]];
    for (var k in o) if (o.hasOwnProperty(k) && o[k] && typeof o[k] === 'object') { var r = findArr(o[k], names, depth + 1); if (r) return r; }
    return null;
  }
  function lunaWatch(force) {
    var id = vid.mediaId;
    if (!id || !hasLuna() || (id === MT.id && force !== true)) return;
    var keep = id === MT.id ? { a: MT.aIdx, t: MT.tIdx, n: (MT.tries || 0) + 1 } : { a: -1, t: -1, n: 0 };
    var rl = MT.reloaded;
    lunaReset();
    MT.reloaded = rl;
    MT.id = id; MT.msgs = 0; MT.keys = {}; MT.err = ''; MT.aIdx = keep.a; MT.tIdx = keep.t; MT.tries = keep.n;
    MT.bridge = luna('luna://com.webos.media/subscribe', { mediaId: id, subscribe: true }, function (r) {
      if (!r || MT.id !== id) return;
      MT.msgs++;
      for (var k in r) if (r.hasOwnProperty(k)) MT.keys[k] = 1;
      if (r.returnValue === false) MT.err = (r.errorCode != null ? r.errorCode + ' ' : '') + (r.errorText || '');
      var au = findArr(r, ['audioTrackInfo', 'audioTracks'], 0), tx = findArr(r, ['subtitleTrackInfo', 'subtitleTracks', 'textTrackInfo'], 0);
      if (au || tx) {
        MT.info = true;
        if (au) MT.audio = au;
        if (tx) MT.text = tx;
        lunaPrefs();
        resUpdate();
      }
    }, true);
  }
  var callRes = {};
  function lres(name) { return function (r) { callRes[name] = !r ? '?' : r.returnValue === false ? 'err' + (r.errorCode != null ? r.errorCode : '') : 'ok'; }; }
  function lunaSelect(type, index) { if (MT.id) luna('luna://com.webos.media/selectTrack', { mediaId: MT.id, type: type, index: index }, lres('sel-' + type)); }
  function lunaSubs(on) { if (MT.id) luna('luna://com.webos.media/setSubtitleEnable', { mediaId: MT.id, enable: !!on }, lres('enable')); }
  var lunaPrefsDone = null;
  function lunaPrefs() {
    if (lunaPrefsDone === MT.id) return;
    lunaPrefsDone = MT.id;
    var al = lsGet('audioLang', ''), sl = lsGet('subLang', ''), i;
    if (al && MT.audio.length > 1) for (i = 0; i < MT.audio.length; i++) if ((MT.audio[i].language || '') === al) { lunaSelect('audio', i); MT.aIdx = i; break; }
    if (sl && sl !== 'off') for (i = 0; i < MT.text.length; i++) if ((MT.text[i].language || '') === sl) { lunaSubs(true); lunaSelect('text', i); MT.tIdx = i; setTimeout(subStyleApply, 300); break; }
  }
  // subscribe as early as possible: the TV sends the track list only once, right after loading
  ['loadstart', 'durationchange', 'loadedmetadata', 'playing', 'canplay'].forEach(function (ev) { vid.addEventListener(ev, function () { lunaWatch(); }); });
  // the TV sometimes sends the track list before the app listens: ask again a few times
  var retryTimer = null;
  vid.addEventListener('playing', function () {
    clearTimeout(retryTimer);
    (function again(n) {
      retryTimer = setTimeout(function () {
        if (!vid.mediaId || MT.info || n > 3) return;
        lunaWatch(true); again(n + 1);
      }, 2500);
    })(1);
  });
  vid.addEventListener('emptied', lunaReset);

  function audioCount() { return Math.max(trackCount(vid.audioTracks), MT.audio.length); }
  function subCount() { return subTracks().length || MT.text.length; }

  function openAudio(waited) {
    if (!waited && trackCount(vid.audioTracks) < 2 && !MT.audio.length) { waitTracks(function () { openAudio(true); }); return; }
    var a = vid.audioTracks, n = trackCount(a);
    if (n < 2 && MT.audio.length > 1) { openLunaAudio(); return; }
    if (n < 2) { toast(n === 1 || MT.audio.length === 1 ? tr('Denne stream har kun ét lydspor', 'This stream has only one audio track') : tr('TV\'et melder ingen ekstra lydspor for denne stream', 'The TV reports no extra audio tracks for this stream')); return; }
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Lyd', 'Audio')));
      var items = [];
      for (var i = 0; i < n; i++) items.push({ i: i, text: trackName(a[i], i), cur: a[i].enabled });
      optionList(c, items, function (it) {
        for (var j = 0; j < n; j++) a[j].enabled = j === it.i;
        lsSet('audioLang', a[it.i].language || '');
        closeModal(); toast(tr('Lyd: ', 'Audio: ') + it.text);
      });
    });
    focusCurOpt();
  }
  function openLunaAudio() {
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Lyd', 'Audio')));
      var items = MT.audio.map(function (t, i) {
        var nm = langName(t.language) || (tr('Spor ', 'Track ') + (i + 1));
        if (t.codec) nm += '  ·  ' + String(t.codec).toUpperCase();
        if (t.channels) nm += '  ·  ' + t.channels + 'ch';
        return { i: i, text: nm, cur: i === (MT.aIdx < 0 ? 0 : MT.aIdx) };
      });
      optionList(c, items, function (it) {
        lunaSelect('audio', it.i); MT.aIdx = it.i;
        lsSet('audioLang', MT.audio[it.i].language || '');
        closeModal(); toast(tr('Lyd: ', 'Audio: ') + it.text);
      });
    });
    focusCurOpt();
  }
  // Ask the TV for the track list. If it does not answer, restart the stream at the same position
  // while listening from the very first moment (the TV only sends the list right after loading).
  function waitTracks(then) {
    if (MT.info || !vid.mediaId || !hasLuna()) { then(); return; }
    toast(tr('Søger efter spor...', 'Looking for tracks...'));
    lunaWatch(true);
    var t0 = Date.now();
    (function poll() {
      if (MT.info) { then(); return; }
      if (Date.now() - t0 > 2500) { reloadForTracks(then); return; }
      setTimeout(poll, 200);
    })();
  }
  function reloadForTracks(then) {
    if (!S.current || MT.reloaded === S.current.url) { then(); return; }
    MT.reloaded = S.current.url;
    var url = S.current.url, pos = vid.currentTime || 0, oldId = vid.mediaId, t0 = Date.now(), done = false;
    toast(tr('Henter lyd og undertekster...', 'Loading audio and subtitles...'));
    setBody('buffering', true);
    vid.src = url; vid.load();
    var reloadedFor = url;
    if (vid.mediaId) lunaWatch(true);       // same id kept after reload on some TVs
    (function grab() {                      // a new media id: subscribe the moment it exists
      var id = vid.mediaId;
      if (id && id !== oldId && id !== MT.id) { lunaWatch(true); }
      else if (Date.now() - t0 < 4000) setTimeout(grab, 25);
    })();
    vid.addEventListener('loadedmetadata', function once() {
      vid.removeEventListener('loadedmetadata', once);
      try { if (pos > 1 && isFinite(vid.duration)) vid.currentTime = pos; } catch (x) {}
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
    });
    (function poll() {
      if (done) return;
      if (MT.info || Date.now() - t0 > 6000) { done = true; MT.reloaded = reloadedFor; then(); return; }
      setTimeout(poll, 200);
    })();
  }
  function openSubs(waited) {
    if (!waited && !subTracks().length && !MT.text.length) { waitTracks(function () { openSubs(true); }); return; }
    var list = subTracks();
    if (!list.length && MT.text.length) { openLunaSubs(); return; }
    if (!list.length) { toast(tr('Ingen undertekster fundet i denne stream', 'No subtitles found in this stream')); return; }
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Undertekster', 'Subtitles')));
      var anyOn = false, items = [];
      list.forEach(function (t, i) { if (t.mode === 'showing') anyOn = true; items.push({ t: t, text: trackName(t, i), cur: t.mode === 'showing' }); });
      items.unshift({ t: null, text: tr('Fra', 'Off'), cur: !anyOn });
      items.push({ style: true, text: tr('Undertekst-stil...', 'Subtitle style...') });
      optionList(c, items, function (it) {
        if (it.style) { openSubStyle(); return; }
        list.forEach(function (t) { t.mode = t === it.t ? 'showing' : 'disabled'; });
        lsSet('subLang', it.t ? (it.t.language || '') : 'off');
        closeModal(); toast(tr('Undertekster: ', 'Subtitles: ') + it.text);
      });
    });
    focusCurOpt();
  }
  function openLunaSubs() {
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Undertekster', 'Subtitles')));
      var items = [{ i: -1, text: tr('Fra', 'Off'), cur: MT.tIdx < 0 }];
      MT.text.forEach(function (t, i) {
        var nm = langName(t.language) || (tr('Undertekst ', 'Subtitle ') + (i + 1));
        if (t.type) nm += '  ·  ' + String(t.type).toUpperCase();
        items.push({ i: i, text: nm, cur: i === MT.tIdx });
      });
      items.push({ i: -2, text: tr('Undertekst-stil...', 'Subtitle style...') });
      optionList(c, items, function (it) {
        if (it.i === -2) { openSubStyle(); return; }
        if (it.i < 0) { lunaSubs(false); MT.tIdx = -1; lsSet('subLang', 'off'); }
        else { lunaSubs(true); lunaSelect('text', it.i); MT.tIdx = it.i; lsSet('subLang', MT.text[it.i].language || ''); setTimeout(subStyleApply, 300); }
        closeModal(); toast(tr('Undertekster: ', 'Subtitles: ') + it.text);
      });
    });
    focusCurOpt();
  }
  // ---------------- subtitle style (size, colour, background, position)
  var SUB_SIZES = [['small', tr('Lille', 'Small'), 0.75], ['normal', tr('Normal', 'Normal'), 1], ['large', tr('Stor', 'Large'), 1.3], ['xl', tr('Ekstra stor', 'Extra large'), 1.6]];
  // colour codes as used by the LG webOS media pipeline (tested on a real TV)
  var SUB_COLORS = [['white', tr('Hvid', 'White'), '#ffffff', 2], ['yellow', tr('Gul', 'Yellow'), '#ffe23d', 0], ['green', tr('Grøn', 'Green'), '#5ee08a', 3],
    ['cyan', tr('Cyan', 'Cyan'), '#4fe0ff', 7], ['blue', tr('Blå', 'Blue'), '#5b8cff', 4], ['red', tr('Rød', 'Red'), '#ff5a5a', 1], ['purple', tr('Lilla', 'Purple'), '#c77dff', 6]];
  var SUB_BGS = [['none', tr('Ingen', 'None'), 'transparent', 0], ['semi', tr('Halvgennemsigtig', 'Semi-transparent'), 'rgba(0,0,0,.55)', 140], ['black', tr('Sort', 'Black'), '#000', 255]];
  var SUB_POS = [['bottom', tr('Nederst', 'Bottom'), 0], ['higher', tr('Højere', 'Higher'), 2], ['highest', tr('Højest', 'Highest'), 4]];
  function subStyle() {
    var d = { size: 'normal', color: 'white', bg: 'semi', pos: 'bottom' }, v = lsGet('subStyle', null) || {};
    for (var k in d) if (d.hasOwnProperty(k) && v[k]) d[k] = v[k];
    return d;
  }
  function pick(list, key) { for (var i = 0; i < list.length; i++) if (list[i][0] === key) return { i: i, v: list[i] }; return { i: 0, v: list[0] }; }
  var styleRes = {};
  function lunaStyle(name, params) {
    if (!MT.id) return;
    params.mediaId = MT.id;
    luna('luna://com.webos.media/' + name, params, function (r) { styleRes[name] = r && r.returnValue === false ? 'err' : 'ok'; });
  }
  function subStyleApply() {
    if (window.SebaAndroid) {               // Android: the native player draws the subtitles
      var a = subStyle();
      try { window.SebaAndroid.subStyle(JSON.stringify({ scale: pick(SUB_SIZES, a.size).v[2], color: pick(SUB_COLORS, a.color).v[2], bg: a.bg, pos: a.pos })); } catch (x) {}
    }
    var st = subStyle(), sz = pick(SUB_SIZES, st.size), co = pick(SUB_COLORS, st.color), bg = pick(SUB_BGS, st.bg), po = pick(SUB_POS, st.pos);
    // HTML5 text tracks
    var css = 'video::cue{font-size:' + Math.round(sz.v[2] * 100) + '%;color:' + co.v[2] + ';background:' + bg.v[2] + ';' +
      (st.bg === 'none' ? 'text-shadow:0 0 4px #000,0 2px 3px #000;' : '') + '}';
    var tag = $('cueStyle');
    if (!tag) { tag = el('style'); tag.id = 'cueStyle'; document.head.appendChild(tag); }
    tag.textContent = css;
    // Subtitles drawn by the TV itself (webOS media pipeline): send only what differs from the default.
    // webOS versions name these commands differently, so both known names are tried; the TV ignores the other.
    if (MT.id && MT.tIdx >= 0 && lsGet('subStyle', null)) {
      if (st.size !== 'normal') {
        lunaStyle('setSubtitleFontSize', { fontSize: sz.i });
        lunaStyle('setSubtitleCharacterFontSize', { charFontSize: sz.i });
      }
      lunaStyle('setSubtitleColor', { color: co.v[3] });
      lunaStyle('setSubtitleCharacterColor', { charColor: co.v[3] });
      if (st.bg !== 'semi') lunaStyle('setSubtitleBackgroundOpacity', { bgOpacity: bg.v[3] });
      if (st.pos !== 'bottom') lunaStyle('setSubtitlePosition', { position: po.v[2] });
      var t = MT.tIdx;     // switch the subtitle on again in case the TV hid it while restyling
      setTimeout(function () { if (MT.tIdx === t) { lunaSubs(true); lunaSelect('text', t); } }, 500);
    }
  }
  function openSubStyle(back) {
    var st = subStyle(), rows = [
      ['size', tr('Størrelse', 'Size'), SUB_SIZES], ['color', tr('Tekstfarve', 'Text colour'), SUB_COLORS],
      ['bg', tr('Baggrund', 'Background'), SUB_BGS], ['pos', tr('Placering', 'Position'), SUB_POS]];
    var keep = focused && focused._key;
    modal(function (c) {
      c.className = 'wide';
      c.appendChild(el('h1', null, tr('Undertekst-stil', 'Subtitle style')));
      rows.forEach(function (r) {
        var line = el('div', 'stRow');
        line.appendChild(el('div', 'stLbl', r[1]));
        r[2].forEach(function (o) {
          var b = el('div', 'btn f stOpt' + (st[r[0]] === o[0] ? ' sel' : ''), o[1]);
          b._key = r[0] + ':' + o[0];
          b._onOk = function () {
            st[r[0]] = o[0]; lsSet('subStyle', st); subStyleApply(); openSubStyle(back);
          };
          line.appendChild(b);
        });
        c.appendChild(line);
      });
      var co = pick(SUB_COLORS, st.color).v, bg = pick(SUB_BGS, st.bg).v, sz = pick(SUB_SIZES, st.size).v;
      var pv = el('div', 'stPrev');
      var tx = el('span', null, tr('Sådan ser underteksterne ud', 'This is how subtitles will look'));
      tx.style.fontSize = Math.round(34 * sz[2]) + 'px'; tx.style.color = co[2]; tx.style.background = bg[2];
      if (st.bg === 'none') tx.style.textShadow = '0 0 4px #000,0 2px 3px #000';
      pv.appendChild(tx);
      c.appendChild(pv);
      c.appendChild(el('p', 'small dim', tr('Gælder for alle film og serier. Undertekster, der er indbygget i filen, tegnes af TV\'et - ikke alle TV-modeller understøtter alle valg.',
        'Applies to all movies and series. Subtitles built into the file are drawn by the TV - not every TV model supports every option.')));
      var row = el('div', 'row right');
      row.appendChild(button(tr('Nulstil', 'Reset'), '', function () { lsSet('subStyle', null); subStyleApply(); openSubStyle(back); }));
      row.appendChild(button('OK', 'primary', function () { closeModal(); if (back) back(); else focusMain(); }));
      c.appendChild(row);
    });
    var all = $('modalCard').querySelectorAll('.f'), target = null;
    for (var i = 0; i < all.length; i++) if (keep && all[i]._key === keep) target = all[i];
    if (!target) target = $('modalCard').querySelector('.stOpt.sel');
    if (target) setFocus(target);
  }

  // use the language picked last time when a new stream has it (HTML5 tracks)
  function applyTrackPrefs() {
    var al = lsGet('audioLang', ''), a = vid.audioTracks, n = trackCount(a);
    if (al && n > 1) for (var i = 0; i < n; i++) if (a[i].language === al) { for (var j = 0; j < n; j++) a[j].enabled = j === i; break; }
    var sl = lsGet('subLang', ''), list = subTracks();
    if (sl && sl !== 'off') list.forEach(function (t) { t.mode = t.language === sl ? 'showing' : 'disabled'; });
  }
  vid.addEventListener('loadedmetadata', applyTrackPrefs);
  // short technical line for support (About screen)
  function mediaDebug() {
    var lk = []; for (var k in (MT.keys || {})) lk.push(k);
    return 'Media: ' + (vid.mediaId ? 'webOS' : 'html') + ' · luna ' + (hasLuna() ? (MT.info ? 'ok' : 'no info') + ' (' + (MT.msgs || 0) + ' msg' + (lk.length ? ': ' + lk.slice(0, 6).join(',') : '') + (MT.err ? ' err ' + MT.err : '') + ')' : 'n/a') +
      ' · audio ' + trackCount(vid.audioTracks) + '/' + MT.audio.length + ' · subs ' + subTracks().length + '/' + MT.text.length +
      ' · tIdx ' + MT.tIdx + ' · tries ' + (MT.tries || 0) + (function () { var o = []; for (var k in callRes) if (callRes.hasOwnProperty(k)) o.push(k + ' ' + callRes[k]); return o.length ? ' · ' + o.join(', ') : ''; })() +
      (function () { var o = []; for (var k in styleRes) if (styleRes.hasOwnProperty(k)) o.push(k.replace('setSubtitle', '') + ' ' + styleRes[k]); return o.length ? ' · style: ' + o.join(', ') : ''; })();
  }

  // number keys: type a channel number (Live TV)
  var numBuf = '', numTimer;
  function numberKey(d) {
    numBuf = (numBuf + d).substr(-5);
    $('numBox').textContent = numBuf;
    $('numBox').style.display = 'block';
    clearTimeout(numTimer);
    numTimer = setTimeout(function () {
      var n = parseInt(numBuf, 10) - 1;
      numBuf = ''; $('numBox').style.display = 'none';
      if (n >= 0 && n < liveList.items.length) { liveList.sel = n; liveList.ensure(); play(liveList.items[n]); }
    }, 1500);
  }

  // ------------------------------------------------------------ focus / remote navigation
  var focused = null, scopes = [$('stage')];
  function scope() { return scopes[scopes.length - 1]; }
  function pushScope(s) { if (scopes.indexOf(s) < 0) scopes.push(s); var f = firstIn(s); if (f) setFocus(f); }
  function popScope(s) {
    var i = scopes.indexOf(s);
    if (i > 0) scopes.splice(i, 1);
    if (!focused || !scope().contains(focused) || !visible(focused)) focusMain();
  }
  function visible(e) { return e && e.offsetParent !== null; }
  function focusables() {
    var all = scope().querySelectorAll('.f'), out = [];
    for (var i = 0; i < all.length; i++) {
      if (!visible(all[i])) continue;
      if (scope() === scopes[0] && ($('modal').contains(all[i]) || $('busy').contains(all[i]))) continue;
      out.push(all[i]);
    }
    return out;
  }
  function firstIn(s) { var a = s.querySelectorAll('.f'); for (var i = 0; i < a.length; i++) if (visible(a[i])) return a[i]; return null; }
  function setFocus(e) {
    if (focused) focused.classList.remove('focus');
    focused = e;
    if (!e) return;
    e.classList.add('focus');
    if (e._onFocus) e._onFocus();
    if (e._shelf) e._shelf.render();
    var sc = up(e.parentNode, function (x) { return x.classList && (x.classList.contains('scroll') || x.classList.contains('hscroll')); });
    if (sc && sc.classList.contains('scroll')) {
      if (e.offsetTop < sc.scrollTop) sc.scrollTop = e.offsetTop;
      else if (e.offsetTop + e.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = e.offsetTop + e.offsetHeight - sc.clientHeight;
    } else if (sc) {
      if (e.offsetLeft < sc.scrollLeft) sc.scrollLeft = e.offsetLeft;
      else if (e.offsetLeft + e.offsetWidth > sc.scrollLeft + sc.clientWidth) sc.scrollLeft = e.offsetLeft + e.offsetWidth - sc.clientWidth + 12;
    }
  }
  function focusMain() {
    if (scope() !== scopes[0]) return;
    if (S.view === 'live') setFocus($('list'));
    else if (S.view === 'movies') setFocus($('grid'));
    else if (S.view === 'shelf') setFocus($('shelf'));
    else if (S.view === 'series') setFocus($('epList'));
    else setFocus(homeFocus());
  }
  function rect(e) {
    if (e._vl) return e._vl.selRect();
    if (e._shelf) return e._shelf.selRect();
    return e.getBoundingClientRect();
  }
  function move(dir) {
    var cands = focusables();
    if (!focused || !visible(focused) || cands.indexOf(focused) < 0) { setFocus(cands[0] || null); return; }
    var r = rect(focused), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, best = null, bestScore = Infinity;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i]; if (c === focused) continue;
      var q = rect(c), qx = (q.left + q.right) / 2, qy = (q.top + q.bottom) / 2, prim, sec;
      if (dir === 'left') { prim = r.left - q.right; sec = Math.abs(qy - cy); }
      else if (dir === 'right') { prim = q.left - r.right; sec = Math.abs(qy - cy); }
      else if (dir === 'up') { prim = r.top - q.bottom; sec = Math.abs(qx - cx); }
      else { prim = q.top - r.bottom; sec = Math.abs(qx - cx); }
      if (prim < -8) continue;
      // in dialogs, Left/Right stay on the same row
      if (scope() !== scopes[0] && (dir === 'left' || dir === 'right') && (q.bottom < r.top + 4 || q.top > r.bottom - 4)) continue;
      var score = Math.max(0, prim) + sec * 2.2;
      if (score < bestScore) { bestScore = score; best = c; }
    }
    if (best) setFocus(best);
  }

  // ------------------------------------------------------------ actions
  function activate(e) {
    if (!e) return;
    if (e._vl) { if (e._vl.onOk) e._vl.onOk(e._vl.cur()); return; }
    if (e._shelf) { e._shelf.ok(); return; }
    if (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA') { e.focus(); return; }
    if (e._onOk) e._onOk();
  }
  function toggleFav() {
    var e = null;
    if (S.fs) e = S.current && S.current.cat === 'series' ? S.current.ser : S.current;
    else if (S.view === 'live') e = liveList.cur();
    else if (S.view === 'movies') e = grid.cur();
    else if (S.view === 'shelf') e = shelf.item();
    else if (S.view === 'series') e = S.ser;
    if (!e || locked(e)) return;
    var k = favKey(e);
    if (favSet[k]) delete favSet[k]; else favSet[k] = true;
    lsSet('favorites', Object.keys(favSet));
    toast(favSet[k] ? tr('Favorit: ', 'Favorite: ') + e.name : tr('Fjernet fra favoritter', 'Removed from favorites'));
    if (S.view === 'live') { if (S.lg === '__fav') recomputeLive(false); else liveList.render(); renderGroups(); }
    else if (S.view === 'movies') { if (S.mg === '__fav') recomputeMovies(false); else grid.render(); renderMovieGroups(); }
    else if (S.view === 'shelf') shelf.render();
  }
  function goBack() {
    var v = S.view;
    if (v === 'home') {
      confirmBox(tr('Luk Seba IPTV Player?', 'Exit Seba IPTV Player?'), function () { closeModal(); vid.pause(); exitApp(); }, tr('Luk', 'Exit'), tr('Bliv', 'Stay'));
    } else if (v === 'live') {
      if (focused !== $('list')) setFocus($('list'));
      else if (S.query) { S.query = ''; renderTop(); recomputeLive(true); }
      else goHome();
    } else if (v === 'movies') {
      if (focused !== $('grid')) setFocus($('grid'));
      else if (S.mq) { S.mq = ''; renderTop(); recomputeMovies(true); }
      else goHome();
    } else if (v === 'shelf') {
      if (S.mq) { S.mq = ''; buildShelf(); setFocus($('shelf')); }
      else if (focused !== $('shelf')) setFocus($('shelf'));
      else goHome();
    } else if (v === 'series') backToShelf();
  }

  // ------------------------------------------------------------ dialogs
  function modal(build) {
    var card = $('modalCard');
    card.innerHTML = ''; card.className = ''; card._pin = null;
    build(card);
    $('modal').style.display = 'block';
    if (scope() !== $('modal')) pushScope($('modal')); else setFocus(firstIn($('modal')));
  }
  function closeModal() {
    stopPurchaseWatch();
    bgRestore();
    if ($('modal').style.display !== 'block') return;
    $('modal').style.display = 'none';
    $('modalCard').innerHTML = '';
    $('modalCard')._pin = null;
    S.forced = false;
    popScope($('modal'));
  }
  function button(text, cls, onOk) {
    var b = el('div', 'btn f ' + (cls || ''), text);
    b._onOk = onOk;
    return b;
  }
  function input(placeholder, value, type) {
    var i = el('input', 'field f');
    i.type = type || 'text';
    i.placeholder = placeholder;
    i.value = value || '';
    i.setAttribute('autocomplete', 'off');
    i.setAttribute('spellcheck', 'false');
    return i;
  }
  function optionList(c, items, onPick) {
    var box = el('div', 'scroll');
    box.id = 'optList';
    items.forEach(function (it) {
      var o = el('div', 'opt f' + (it.cur ? ' cur' : ''), it.text);
      o._onOk = function () { onPick(it); };
      box.appendChild(o);
    });
    c.appendChild(box);
  }
  function focusCurOpt() { var cur = document.querySelector('#optList .opt.cur'); if (cur) setFocus(cur); }
  function confirmBox(text, onYes, yesText, noText) {
    modal(function (c) {
      c.appendChild(el('h1', null, text));
      var row = el('div', 'row right');
      row.appendChild(button(noText || tr('Nej', 'No'), '', function () { closeModal(); focusMain(); }));
      row.appendChild(button(yesText || tr('Ja', 'Yes'), 'primary danger', onYes));
      c.appendChild(row);
    });
  }

  function openSearch() {
    var movieMode = S.view === 'movies' || S.view === 'series', shelfMode = movieMode || S.view === 'shelf' || S.view === 'series';
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Søg', 'Search')));
      c.appendChild(el('p', null, shelfMode ? (S.kind === 'movies' ? tr('Skriv en del af filmens titel.', 'Type part of the movie title.') : tr('Skriv en del af seriens navn.', 'Type part of the series name.'))
        : tr('Skriv en del af kanalens navn.', 'Type part of the channel name.')));
      var i = input(tr('Søg...', 'Search...'), shelfMode ? S.mq : S.query);
      c.appendChild(i);
      function done(q) {
        closeModal();
        if (movieMode) { S.mq = q.trim(); if (S.mq) S.mg = '__all'; if (S.view !== 'movies') showView('movies'); renderMovieGroups(); renderTop(); recomputeMovies(true); setFocus($('grid')); }
        else if (shelfMode) { S.mq = q.trim(); if (S.view !== 'shelf') showView('shelf'); buildShelf(); setFocus($('shelf')); }
        else { S.query = q.trim(); renderTop(); recomputeLive(true); setFocus($('list')); }
      }
      var row = el('div', 'row right');
      row.appendChild(button(tr('Ryd', 'Clear'), '', function () { done(''); }));
      row.appendChild(button(tr('Søg', 'Search'), 'primary', function () { done(i.value); }));
      c.appendChild(row);
      i._onEnter = function () { done(i.value); };
    });
  }

  function infoBox(title, text) {
    modal(function (c) {
      c.appendChild(el('h1', null, title));
      var p = el('p', null, text); p.style.whiteSpace = 'pre-line'; c.appendChild(p);
      var row = el('div', 'row right');
      row.appendChild(button('OK', 'primary', function () { closeModal(); focusMain(); }));
      c.appendChild(row);
    });
  }
  function openPlaylists() {
    remoteCheck();
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Mine playlister', 'My playlists')));
      if (!S.playlists.length) c.appendChild(el('p', null, tr('Ingen playlister endnu.', 'No playlists yet.')));
      var items = S.playlists.map(function (p) {
        return { p: p, text: p.name + (p.count ? '   ·  ' + p.count + tr(' kanaler', ' channels') : ''), cur: p.id === S.activeId };
      });
      optionList(c, items, function (it) { openPlaylistMenu(it.p); });
      var row = el('div', 'row right');
      row.appendChild(button(tr('Luk', 'Close'), '', function () { closeModal(); focusMain(); }));
      row.appendChild(button(tr('+ Tilføj playliste', '+ Add playlist'), 'primary', openAdd));
      c.appendChild(row);
    });
    focusCurOpt();
  }
  function switchTo(p) {
    closeModal();
    if (p.id === S.activeId) { focusMain(); return; }
    goHome();
    openPlaylist(p.id).catch(function (e) { toast(e.message); });
  }
  function openPlaylistMenu(p) {
    modal(function (c) {
      c.appendChild(el('h1', null, p.name));
      c.appendChild(el('p', null, (p.type === 'xtream' ? 'Xtream · ' : 'M3U · ') + (p.count || 0) + tr(' kanaler', ' channels')));
      var items = [{ k: 'open', text: tr('Brug denne playliste', 'Use this playlist') }];
      items.push({ k: 'edit', text: p.type === 'xtream' ? tr('Rediger (navn, server, login)', 'Edit (name, server/DNS, username, password)') : tr('Rediger (navn, link)', 'Edit (name, M3U link)') });
      if (p.url) items.push({ k: 'refresh', text: tr('Genindlæs', 'Reload') });
      items.push({ k: 'epg', text: tr('TV-guide link', 'TV guide link') });
      items.push({ k: 'del', text: tr('Slet', 'Delete') });
      items.push({ k: 'back', text: tr('Tilbage', 'Back') });
      optionList(c, items, function (it) {
        if (it.k === 'open') switchTo(p);
        else if (it.k === 'refresh') { closeModal(); addPlaylist(p, p.url); }
        else if (it.k === 'edit') openEditPlaylist(p);
        else if (it.k === 'epg') openEpgLink(p);
        else if (it.k === 'del') confirmBox(tr('Slet ', 'Delete ') + p.name + '?', function () { closeModal(); deletePlaylist(p); goHome(); }, tr('Slet', 'Delete'), tr('Annuller', 'Cancel'));
        else openPlaylists();
      });
    });
  }
  // edit name, Xtream server (DNS) / username / password, or the whole M3U link; reloads the list when the link changed
  function openEditPlaylist(p, fromHome) {
    var c0 = creds(p), dec = function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } };
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Rediger playliste', 'Edit playlist')));
      c.appendChild(el('div', 'fl', tr('Navn', 'Name')));
      var n = input('My playlist', p.name);
      c.appendChild(n);
      var s, u, pw, l, xt = p.type === 'xtream' && c0;
      if (xt) {
        c.appendChild(el('div', 'fl', 'Server / DNS (http://host:port)'));
        s = input('http://host:8080', c0.server, 'url'); c.appendChild(s);
        c.appendChild(el('div', 'fl', tr('Brugernavn', 'Username')));
        u = input('', dec(c0.user)); c.appendChild(u);
        c.appendChild(el('div', 'fl', tr('Adgangskode', 'Password')));
        pw = input('', dec(c0.pass)); c.appendChild(pw);
      } else {
        c.appendChild(el('div', 'fl', tr('M3U-link', 'M3U link')));
        l = input('http://example.com/list.m3u', p.url || '', 'url'); c.appendChild(l);
      }
      var err = el('div', 'err');
      c.appendChild(err);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Annuller', 'Cancel'), '', function () { if (fromHome) { closeModal(); focusMain(); } else openPlaylistMenu(p); }));
      row.appendChild(button(tr('Gem', 'Save'), 'primary', function () {
        var link, epg = p.epg;
        if (xt) {
          var srv = s.value.trim().replace(/\/+$/, ''), us = u.value.trim(), ps = pw.value.trim();
          if (!srv || !us || !ps) { err.textContent = tr('Udfyld server, brugernavn og adgangskode', 'Fill in server, username and password'); return; }
          if (!/^https?:\/\//i.test(srv)) srv = 'http://' + srv;
          var cred = 'username=' + encodeURIComponent(us) + '&password=' + encodeURIComponent(ps);
          link = srv + '/get.php?' + cred + '&type=m3u_plus&output=m3u8';
          if (!epg || /\/xmltv\.php\?/i.test(epg)) epg = srv + '/xmltv.php?' + cred;   // keep a guide link the user typed himself
        } else {
          link = l.value.trim();
          if (!/^https?:\/\//i.test(link)) { err.textContent = tr('Skriv et link der starter med http://', 'Enter a link starting with http://'); return; }
        }
        p.name = n.value.trim() || p.name;
        closeModal();
        if (link === p.url) { savePlaylists(); renderHome(); focusMain(); toast(tr('Gemt', 'Saved')); return; }
        p.url = link; p.epg = epg; p.acct = null;
        savePlaylists();
        addPlaylist(p, link);             // download the list again with the new details
      }));
      c.appendChild(row);
    });
  }
  function openEpgLink(p) {
    modal(function (c) {
      c.appendChild(el('h1', null, tr('TV-guide link', 'TV guide link')));
      c.appendChild(el('p', null, tr('XMLTV-adresse (.xml). Tom = ingen guide.', 'XMLTV address (.xml). Empty = no guide.')));
      var i = input('http://.../epg.xml', p.epg || '');
      c.appendChild(i);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Annuller', 'Cancel'), '', function () { openPlaylistMenu(p); }));
      row.appendChild(button(tr('Gem', 'Save'), 'primary', function () {
        p.epg = i.value.trim() || null; savePlaylists(); closeModal();
        if (p.id === S.activeId && p.epg) {
          busy(tr('TV-guide', 'TV guide'));
          refreshGuide(true).then(function () { busyEnd(); toast(tr('Guide indlæst', 'Guide loaded')); })
            .catch(function (e) { busyEnd(); toast(tr('TV-guide: ', 'TV guide: ') + e.message); });
        } else focusMain();
      }));
      c.appendChild(row);
    });
  }

  function openAdd() {
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Tilføj playliste', 'Add playlist')));
      optionList(c, [
        { k: 'xtream', text: tr('Xtream Codes login (viser udløbsdato)', 'Xtream Codes login (shows expiry date)') },
        { k: 'url', text: tr('M3U-link', 'M3U link') },
        { k: 'web', text: tr('Upload fra telefon eller PC (hjemmeside)', 'Upload from phone or PC (website)') },
        { k: 'back', text: tr('Tilbage', 'Back') }
      ], function (it) {
        if (it.k === 'web') openUpload();
        else if (it.k === 'url') openAddUrl();
        else if (it.k === 'xtream') openAddXtream();
        else { closeModal(); focusMain(); }
      });
    });
  }
  function newId() { return 'p' + Date.now(); }
  function openAddUrl() {
    modal(function (c) {
      c.appendChild(el('h1', null, tr('M3U-link', 'M3U link')));
      c.appendChild(el('div', 'fl', tr('Navn (valgfrit)', 'Name (optional)')));
      var n = input('My playlist');
      c.appendChild(n);
      c.appendChild(el('div', 'fl', tr('Link', 'Link')));
      var u = input('http://example.com/list.m3u', '', 'url');
      c.appendChild(u);
      var err = el('div', 'err');
      c.appendChild(err);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Annuller', 'Cancel'), '', openAdd));
      row.appendChild(button(tr('Tilføj', 'Add'), 'primary', function () {
        var link = u.value.trim();
        if (!/^https?:\/\//i.test(link)) { err.textContent = tr('Skriv et link der starter med http://', 'Enter a link starting with http://'); return; }
        var host = link.replace(/^https?:\/\//i, '').split(/[\/:?]/)[0];
        closeModal();
        addPlaylist({ id: newId(), name: n.value.trim() || host, type: 'url', url: link, epg: null, count: 0 }, link);
      }));
      c.appendChild(row);
    });
  }
  function openAddXtream() {
    modal(function (c) {
      c.appendChild(el('h1', null, 'Xtream Codes login'));
      c.appendChild(el('div', 'fl', 'Server (http://host:port)'));
      var s = input('http://host:8080', '', 'url');
      c.appendChild(s);
      c.appendChild(el('div', 'fl', tr('Brugernavn', 'Username')));
      var u = input('');
      c.appendChild(u);
      c.appendChild(el('div', 'fl', tr('Adgangskode', 'Password')));
      var pw = input('', '', 'password');
      c.appendChild(pw);
      var err = el('div', 'err');
      c.appendChild(err);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Annuller', 'Cancel'), '', openAdd));
      row.appendChild(button('Login', 'primary', function () {
        var srv = s.value.trim().replace(/\/+$/, ''), us = u.value.trim(), ps = pw.value.trim();
        if (!srv || !us || !ps) { err.textContent = tr('Udfyld server, brugernavn og adgangskode', 'Fill in server, username and password'); return; }
        if (!/^https?:\/\//i.test(srv)) srv = 'http://' + srv;
        var cred = 'username=' + encodeURIComponent(us) + '&password=' + encodeURIComponent(ps);
        var link = srv + '/get.php?' + cred + '&type=m3u_plus&output=m3u8';
        var host = srv.replace(/^https?:\/\//i, '').split(/[\/:?]/)[0];
        closeModal();
        addPlaylist({ id: newId(), name: host, type: 'xtream', url: link, epg: srv + '/xmltv.php?' + cred, count: 0 }, link);
      }));
      c.appendChild(row);
    });
  }

  // ---------------- parental PIN
  function pinDialog(title, text, onDone, onCancel) {
    modal(function (c) {
      c.appendChild(el('h1', null, title));
      c.appendChild(el('p', null, text));
      var i = input('', '', 'password');
      i.className = 'field f pin';
      i.setAttribute('maxlength', '4');
      i.setAttribute('inputmode', 'numeric');
      c.appendChild(i);
      var err = el('div', 'err'); err.style.textAlign = 'center';
      c.appendChild(err);
      function submit() {
        var v = i.value.replace(/\D/g, '');
        if (v.length !== 4) { err.textContent = tr('Skriv 4 cifre', 'Enter 4 digits'); return; }
        var msg = onDone(v);
        if (msg) { err.textContent = msg; i.value = ''; }
      }
      var row = el('div', 'row right');
      row.appendChild(button(tr('Annuller', 'Cancel'), '', function () { closeModal(); if (onCancel) onCancel(); else focusMain(); }));
      row.appendChild(button('OK', 'primary', submit));
      c.appendChild(row);
      c.appendChild(el('p', 'small dim', tr('Brug talknapperne på fjernbetjeningen.', 'Use the number keys on the remote.')));
      i._onEnter = submit;
      c._pin = { input: i, submit: submit };
    });
    // focus the OK button so number keys go straight into the code
    setFocus($('modalCard').querySelector('.btn.primary'));
  }
  function requirePin(onOk) {
    if (S.unlocked) { onOk(); return; }
    pinDialog(tr('Forældrekode', 'Parental code'),
      tr('Dette indhold er til voksne. Indtast din 4-cifrede PIN-kode.', 'This content is for adults. Enter your 4-digit PIN code.'),
      function (v) {
        if (v !== pin()) return tr('Forkert PIN-kode', 'Wrong PIN code');
        S.unlocked = true; closeModal();
        if (S.view === 'live') renderGroups();
        onOk();
        return null;
      });
  }
  function changePin() {
    pinDialog(tr('Skift PIN-kode', 'Change PIN code'), tr('Indtast din nuværende PIN-kode.', 'Enter your current PIN code.'), function (v) {
      if (v !== pin()) return tr('Forkert PIN-kode', 'Wrong PIN code');
      setTimeout(function () {
        pinDialog(tr('Ny PIN-kode', 'New PIN code'), tr('Vælg en ny 4-cifret PIN-kode.', 'Choose a new 4-digit PIN code.'), function (n1) {
          setTimeout(function () {
            pinDialog(tr('Gentag ny PIN-kode', 'Repeat new PIN code'), tr('Skriv den nye PIN-kode igen.', 'Type the new PIN code again.'), function (n2) {
              if (n2 !== n1) return tr('Koderne er ikke ens', 'The codes do not match');
              lsSet('pin', n1); closeModal(); focusMain();
              toast(tr('PIN-koden er ændret', 'PIN code changed'));
              return null;
            });
          }, 0);
          return null;
        });
      }, 0);
      return null;
    });
  }

  function openSettings() {
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Indstillinger', 'Settings')));
      var items = [{ k: 'pin', text: tr('Skift forældrekode (PIN)', 'Change parental code (PIN)') }];
      if (S.unlocked) items.push({ k: 'lock', text: tr('Lås voksenindhold igen', 'Lock adult content again') });
      items.push({ k: 'subs', text: tr('Undertekst-stil (størrelse, farve, baggrund)', 'Subtitle style (size, colour, background)') });
      items.push({ k: 'bg', text: tr('Baggrund  ·  ', 'Background  ·  ') + bgName(lsGet('bg', 'aurora')) });
      items.push({ k: 'sr', text: tr('Opdatér kanaler ved start: ', 'Update channels at start: ') + (lsGet('startRefresh', true) ? tr('Til', 'On') : tr('Fra', 'Off')) });
      items.push({ k: 'cache', text: tr('Ryd cache og hent kanaler igen', 'Clear cache and reload channels') });
      var AN = window.SebaAndroid && window.SebaAndroid.aspect, ASP = { zoom: 'Fill screen (zoom)', fit: 'Whole picture (fit)', fill: 'Stretch' };
      if (AN) items.push({ k: 'asp', text: 'Picture size: ' + ASP[lsGet('aspect', 'zoom')] });
      items.push({ k: 'act', text: tr('Licens og aktivering', 'License & activation') });
      items.push({ k: 'terms', text: tr('Vilkår og ansvarsfraskrivelse', 'Terms & disclaimer') });
      items.push({ k: 'about', text: tr('Om Seba IPTV Player', 'About Seba IPTV Player') });
      items.push({ k: 'close', text: tr('Luk', 'Close') });
      optionList(c, items, function (it) {
        if (it.k === 'pin') changePin();
        else if (it.k === 'lock') { S.unlocked = false; closeModal(); focusMain(); toast(tr('Voksenindhold er låst', 'Adult content locked')); }
        else if (it.k === 'subs') openSubStyle(openSettings);
        else if (it.k === 'bg') openBgPicker();
        else if (it.k === 'sr') {
          lsSet('startRefresh', !lsGet('startRefresh', true)); openSettings();
          var sel = document.querySelectorAll('#optList .opt'); for (var q = 0; q < sel.length; q++) if (/at start|ved start/.test(sel[q].textContent)) setFocus(sel[q]);
          toast(lsGet('startRefresh', true) ? tr('Kanalerne hentes på ny hver gang appen starter', 'Channels are fetched fresh every time the app starts')
            : tr('Appen starter med de gemte kanaler (hurtigere ved meget store lister)', 'The app starts with the saved channels (faster for very large lists)'));
        }
        else if (it.k === 'cache') {
          confirmBox(tr('Ryd cache? Kanaler og TV-guide hentes igen. Favoritter, PIN og licens bevares.', 'Clear cache? Channels and TV guide are downloaded again. Favorites, PIN and license are kept.'),
            function () { closeModal(); clearCache(); var p = active(); if (p && p.url) addPlaylist(p, p.url); else { build([]); goHome(); } },
            tr('Ryd', 'Clear'), tr('Annuller', 'Cancel'));
        }
        else if (it.k === 'asp') {
          var nx = { zoom: 'fit', fit: 'fill', fill: 'zoom' }[lsGet('aspect', 'zoom')] || 'zoom';
          lsSet('aspect', nx); window.SebaAndroid.aspect(nx); openSettings();
        }
        else if (it.k === 'act') openActivation(false);
        else if (it.k === 'terms') openTerms(false);
        else if (it.k === 'about') openAbout();
        else { closeModal(); focusMain(); }
      });
    });
  }
  // ---------------- custom background (menus only - video always plays on black)
  var BG_SERVER = 'https://seba-bg.baturserdar83.workers.dev';
  var BGS = [['aurora', 'Aurora'], ['midnight', 'Midnight'], ['sunset', 'Sunset'], ['ocean', 'Ocean'], ['forest', 'Forest'], ['black', tr('Helt sort', 'Pure black')],
             ['phone', tr('Fra din telefon', 'From your phone')], ['link', tr('Fra et link', 'From a link')]];
  function bgName(k) { if (k === 'own') return tr('Eget billede', 'Own picture'); for (var i = 0; i < BGS.length; i++) if (BGS[i][0] === k) return BGS[i][1]; return 'Aurora'; }
  function imgData(buf) {
    var b = new Uint8Array(buf), type = b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b[0] === 0xFF && b[1] === 0xD8 ? 'image/jpeg' : b[0] === 0x52 && b[8] === 0x57 ? 'image/webp' : null;
    if (!type) throw new Error(tr('Det er ikke et JPG- eller PNG-billede', 'This is not a JPG or PNG picture'));
    if (b.length > 8 * 1048576) throw new Error(tr('Billedet er for stort (højst 8 MB)', 'The picture is too large (max 8 MB)'));
    var bin = '', CH = 0x8000;
    for (var i = 0; i < b.length; i += CH) bin += String.fromCharCode.apply(null, b.subarray(i, i + CH));
    return 'data:' + type + ';base64,' + btoa(bin);
  }
  function useOwnBg(data, done) {
    DB.put('bgimg', data).then(function () {
      lsSet('bg', 'own'); S.bgPreview = false; applyBg('own'); closeModal(); focusMain();
      toast(tr('Dit billede er nu baggrund', 'Your picture is now the background'));
      if (done) done(true);
    }, function () { if (done) done(false); });
  }
  // phone upload: the TV shows a QR code with a one-time code; the phone page sends the photo, the TV collects it
  function openBgPhone() {
    bgRestore();
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code = '', rnd = new Uint8Array(8);
    try { window.crypto.getRandomValues(rnd); } catch (e) { for (var r = 0; r < 8; r++) rnd[r] = Math.floor(Math.random() * 256); }
    for (var i = 0; i < 8; i++) code += A.charAt(rnd[i] % A.length);
    var url = BG_SERVER + '/?c=' + code, live = true, got = null;
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Baggrund fra din telefon', 'Background from your phone')));
      var top = el('div', 'actTop'), left = el('div', 'actLeft');
      left.appendChild(el('p', null, tr('1. Scan QR-koden med din telefon.', '1. Scan the QR code with your phone.')));
      left.appendChild(el('p', null, tr('2. Vælg et billede og tryk "Send til TV".', '2. Choose a photo and tap "Send to TV".')));
      left.appendChild(el('p', 'small dim', tr('Ingen QR-scanner? Gå til ', 'No QR scanner? Go to ') + BG_SERVER.replace(/^https?:\/\//, '') + tr(' og skriv koden:', ' and type the code:')));
      left.appendChild(el('div', 'devid', code.substr(0, 4) + ' ' + code.substr(4)));
      var st = el('div', 'waiting', tr('Venter på dit billede...', 'Waiting for your picture...'));
      left.appendChild(st);
      top.appendChild(left);
      if (typeof QR !== 'undefined') {
        var qr = el('div', 'qr');
        try { qr.innerHTML = QR.svg(url, 260); } catch (e) { qr = null; }
        if (qr) { qr.className = 'qr big'; var box = el('div', 'qrBox'); box.appendChild(qr); box.appendChild(el('div', 'qrCap', tr('Scan med telefonen', 'Scan with your phone'))); top.appendChild(box); }
      }
      c.appendChild(top);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Tilbage', 'Back'), '', function () { live = false; openBgPicker(); }));
      c.appendChild(row);
      function poll() {
        if (!live || got || $('modal').style.display !== 'block' || !$('modalCard').contains(st)) { live = false; return; }
        var x = new XMLHttpRequest();
        try {
          x.open('GET', BG_SERVER + '/get?c=' + code + '&t=' + Date.now(), true);
          x.responseType = 'arraybuffer'; x.timeout = 20000;
          x.onload = function () {
            if (x.status === 200 && x.response && x.response.byteLength) {
              try { got = imgData(x.response); } catch (e) { st.textContent = e.message; setTimeout(poll, 3000); return; }
              confirmPhoto(got);
            } else setTimeout(poll, 3000);
          };
          x.onerror = x.ontimeout = function () { st.textContent = tr('Ingen forbindelse - prøver igen...', 'No connection - trying again...'); setTimeout(poll, 4000); };
          x.send();
        } catch (e) { setTimeout(poll, 4000); }
      }
      setTimeout(poll, 1500);
    });
    function confirmPhoto(data) {
      S.bgPreview = true; bgStyle('url("' + data + '") center/cover no-repeat #000');      // show it behind the dialog right away
      modal(function (c) {
        c.appendChild(el('h1', null, tr('Billede modtaget', 'Picture received')));
        var pv = el('div', 'urlPrev'); pv.style.backgroundImage = 'url("' + data + '")'; c.appendChild(pv);
        c.appendChild(el('p', null, tr('Vil du bruge det som baggrund?', 'Use it as the background?')));
        var row = el('div', 'row right');
        row.appendChild(button(tr('Prøv et andet', 'Try another'), '', openBgPhone));
        row.appendChild(button(tr('Brug billedet', 'Use this picture'), 'primary', function () { useOwnBg(data); }));
        c.appendChild(row);
      });
      setFocus($('modalCard').querySelector('.btn.primary'));
    }
  }
  function bgStyle(css) {
    var st = $('bgStyle');
    if (!st) { st = document.createElement('style'); st.id = 'bgStyle'; document.getElementsByTagName('head')[0].appendChild(st); }
    st.textContent = css ? 'body #bg, body.v-shelf #bg, body.v-series #bg { background: ' + css + ' !important; }' : '';
  }
  function applyBg(k) {
    if (k === 'black') bgStyle('#000');
    else if (k === 'own') DB.get('bgimg').then(function (d) { bgStyle(d ? 'url("' + d + '") center/cover no-repeat #000' : ''); }, function () { bgStyle(''); });
    else if (k && k !== 'aurora') bgStyle('url(img/bg/' + k + '.jpg) center/cover no-repeat #000');
    else bgStyle('');
  }
  function bgRestore() { if (S.bgPreview) { S.bgPreview = false; applyBg(lsGet('bg', 'aurora')); } }
  function openBgPicker() {
    var cur = lsGet('bg', 'aurora');
    modal(function (c) {
      c.className = 'wide';
      c.appendChild(el('h1', null, tr('Baggrund', 'Background')));
      c.appendChild(el('p', 'bgNote', tr('Vises bag menuerne. Video afspilles altid på sort.', 'Shown behind the menus. Videos always play on black.')));
      var g = el('div', 'bgGrid');
      BGS.forEach(function (b) {
        var t = el('div', 'bgT f'), th = el('div', 'th');
        if (b[0] === 'link') { th.className = 'th own'; th.innerHTML = '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'; th.appendChild(el('div', 'ownT', tr('Skriv en adresse', 'Type a web address'))); }
        else if (b[0] === 'phone') { th.className = 'th own phone'; th.innerHTML = '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>'; th.appendChild(el('div', 'ownT', tr('Scan en QR-kode', 'Scan a QR code'))); }
        else if (b[0] === 'black') { th.className = 'th black'; th.textContent = 'OLED'; }
        else th.style.backgroundImage = 'url(img/' + (b[0] === 'aurora' ? 'bg.jpg' : 'bg/' + b[0] + '.jpg') + ')';
        if (b[0] === cur || (cur === 'own' && b[0] === 'phone')) th.appendChild(el('div', 'ck', '✓'));
        t.appendChild(th); t.appendChild(el('div', 'nm', b[1]));
        t._onFocus = function () { if (b[0] !== 'link' && b[0] !== 'phone') { S.bgPreview = true; applyBg(b[0]); } };
        t._onOk = function () {
          if (b[0] === 'link') { openBgUrl(); return; }
          if (b[0] === 'phone') { openBgPhone(); return; }
          S.bgPreview = false; lsSet('bg', b[0]); applyBg(b[0]); closeModal(); openSettings();
          toast(tr('Baggrund: ', 'Background: ') + b[1]);
        };
        g.appendChild(t);
      });
      c.appendChild(g);
      var row = el('div', 'row right');
      row.appendChild(button(tr('Luk', 'Close'), '', function () { closeModal(); openSettings(); }));
      c.appendChild(row);
    });
    var ts = document.querySelectorAll('#modalCard .bgT');
    for (var i = 0; i < BGS.length; i++) if (BGS[i][0] === cur || (cur === 'own' && BGS[i][0] === 'phone')) setFocus(ts[i]);
  }
  function openBgUrl() {
    bgRestore();
    modal(function (c) {
      c.appendChild(el('h1', null, tr('Eget baggrundsbillede', 'Own background image')));
      c.appendChild(el('p', null, tr('Skriv et link til et JPG- eller PNG-billede (bedst 1920 × 1080). Det gemmes på TV\'et, så det også virker uden internet.',
        'Enter a link to a JPG or PNG picture (best size 1920 × 1080). It is saved on this TV, so it also works offline.')));
      c.appendChild(el('div', 'fl', tr('Billedlink', 'Image link')));
      var u = input('https://...', lsGet('bgUrl', ''), 'url');
      c.appendChild(u);
      c.appendChild(el('div', 'fl', tr('Forhåndsvisning', 'Preview')));
      var pv = el('div', 'urlPrev'); c.appendChild(pv);
      var err = el('div', 'err'); c.appendChild(err);
      var data = null;
      function load(then) {
        var link = u.value.trim();
        err.textContent = '';
        if (!/^https?:\/\//i.test(link)) { err.textContent = tr('Skriv et link der starter med http:// eller https://', 'Enter a link starting with http:// or https://'); return; }
        err.textContent = tr('Henter billede...', 'Loading picture...');
        download(link, true, null, 30000).promise.then(function (buf) {
          data = imgData(buf);
          pv.style.backgroundImage = 'url("' + data + '")';
          err.textContent = '';
          if (then) then();
        }).catch(function (e) { data = null; err.textContent = tr('Kunne ikke hente billedet: ', "Couldn't load the picture: ") + (friendlyError(e) || e.message); });
      }
      u._onEnter = function () { load(); };
      var row = el('div', 'row right');
      row.appendChild(button(tr('Annuller', 'Cancel'), '', openBgPicker));
      row.appendChild(button(tr('Brug dette billede', 'Use this image'), 'primary', function () {
        function save() {
          lsSet('bgUrl', u.value.trim());
          useOwnBg(data, function (ok) { if (!ok) err.textContent = tr('Billedet kunne ikke gemmes på TV\'et', "The picture couldn't be saved on this TV"); });
        }
        if (data) save(); else load(save);
      }));
      c.appendChild(row);
    });
  }

  function openAbout() {
    modal(function (c) {
      c.appendChild(el('h1', null, 'Seba IPTV Player'));
      c.appendChild(el('p', null, tr('Version ', 'Version ') + VERSION + (window.SebaAndroid && SebaAndroid.build ? ' (Android build ' + SebaAndroid.build() + ')' : '')));
      c.appendChild(el('p', null, tr('Enheds-ID: ', 'Device ID: ') + License.deviceId()));
      c.appendChild(el('p', null, 'www.sebasoftware.com  ·  support@sebasoftware.com'));
      c.appendChild(el('p', 'dim', '© Seba Software'));
      if (S.lastMedia) c.appendChild(el('p', 'small dim', tr('Sidste stream: ', 'Last stream: ') + S.lastMedia));
      var row = el('div', 'row right');
      row.appendChild(button('OK', 'primary', function () { closeModal(); focusMain(); }));
      c.appendChild(row);
    });
  }

  // ---------------- terms (shown on first start)
  var TERMS_VERSION = 1;
  function openTerms(first, onAgree) {
    modal(function (c) {
      c.className = 'wide';
      c.appendChild(el('h1', null, tr('Vilkår for brug og ansvarsfraskrivelse', 'Terms of use & disclaimer')));
      var box = el('div', 'terms');
      [
        tr('1. Seba IPTV Player er kun en medieafspiller. Appen indeholder, leverer eller sælger ingen kanaler, film, serier eller andet indhold.',
           '1. Seba IPTV Player is a media player only. The app does not contain, provide or sell any channels, movies, series or other content.'),
        tr('2. Du skal selv tilføje playlister (M3U eller Xtream Codes) fra en udbyder, som du har lovlig ret til at bruge. Du er selv ansvarlig for det indhold, du indlæser og afspiller.',
           '2. You add your own playlists (M3U or Xtream Codes) from a provider you are legally entitled to use. You are solely responsible for the content you load and play.'),
        tr('3. Seba Software støtter ikke streaming af ophavsretligt beskyttet materiale uden tilladelse fra rettighedshaveren.',
           '3. Seba Software does not support streaming copyright-protected material without permission from the rights holder.'),
        tr('4. Dine playlister, favoritter og indstillinger gemmes kun på dette TV. For at kontrollere om en licens er købt, sendes et anonymt enheds-ID til Seba Softwares licensserver.',
           '4. Your playlists, favorites and settings are stored on this TV only. To check whether a license has been purchased, an anonymous device ID is sent to the Seba Software license server.'),
        tr('5. Indhold for voksne fra din udbyder låses med en forældrekode (PIN), som kan ændres under Indstillinger.',
           '5. Adult content from your provider is locked with a parental code (PIN) that can be changed in Settings.'),
        tr('6. Appen leveres "som den er" uden garanti. Gratis demo i ' + License.TRIAL_DAYS + ' dage, derefter kræves en licens. Mere info: www.sebasoftware.com',
           '6. The app is provided "as is" without warranty. Free ' + License.TRIAL_DAYS + '-day demo, after that a license is required. More info: www.sebasoftware.com')
      ].forEach(function (t) { box.appendChild(el('p', null, t)); });
      c.appendChild(box);
      var row = el('div', 'row right');
      if (first) {
        row.appendChild(button(tr('Afvis', 'Disagree'), '', function () {
          confirmBox(tr('Appen kan ikke bruges uden at acceptere vilkårene. Luk appen?', 'The app cannot be used without accepting the terms. Close the app?'),
            function () { exitApp(); }, tr('Luk appen', 'Close app'), tr('Tilbage til vilkår', 'Back to terms'));
          var no = $('modalCard').querySelector('.btn');
          no._onOk = function () { openTerms(true, onAgree); };
          S.forced = true;
        }));
        row.appendChild(button(tr('Accepter', 'Agree'), 'primary', function () {
          lsSet('terms', TERMS_VERSION);
          closeModal();
          if (onAgree) onAgree();
        }));
      } else {
        row.appendChild(button('OK', 'primary', function () { closeModal(); focusMain(); }));
      }
      c.appendChild(row);
    });
    if (first) { S.forced = true; setFocus($('modalCard').querySelector('.btn.primary')); }
  }

  // ---------------- license / activation
  function openActivation(forced) {
    modal(function (c) {
      var st = S.license || { state: 'trial', daysLeft: License.TRIAL_DAYS };
      var title = st.state === 'expired' ? tr('Din demo er udløbet', 'Your demo has ended')
        : st.state === 'active' ? tr('Aktiveret', 'Activated') : tr('Aktivér Seba IPTV Player', 'Activate Seba IPTV Player');
      c.appendChild(el('h1', null, title));
      var msg = st.state === 'expired'
        ? tr('Din gratis demo på ' + License.TRIAL_DAYS + ' dage er slut. Køb en licens for at fortsætte.',
             'Your free ' + License.TRIAL_DAYS + '-day demo has ended. Buy a license to continue.')
        : License.describe(st) + (st.state === 'active' ? '.' : tr('. Køb en licens for at fortsætte efter demoen.', '. Buy a license to keep using the app after the demo.'));
      c.appendChild(el('p', null, msg));
      var top = el('div', 'actTop');
      var left = el('div', 'actLeft');
      left.appendChild(el('div', 'fl', tr('DIT ENHEDS-ID', 'YOUR DEVICE ID')));
      left.appendChild(el('div', 'devid', License.deviceId()));
      top.appendChild(left);
      if (License.CONTACT_LINK && typeof QR !== 'undefined') {
        var buyUrl = License.CONTACT_LINK + '?id=' + License.deviceId();
        var qr = el('div', 'qr');
        try { qr.innerHTML = QR.svg(buyUrl, 230); } catch (e) { qr = null; }
        if (qr) {
          var box = el('div', 'qrBox');
          box.appendChild(qr);
          box.appendChild(el('div', 'qrCap', tr('Scan for at købe', 'Scan to buy')));
          top.appendChild(box);
        }
        left.appendChild(el('p', 'small', tr('Scan QR-koden med din telefon og betal. TV\'et aktiveres automatisk, når betalingen er gennemført.',
          'Scan the QR code with your phone and pay. The TV activates automatically as soon as the payment is done.')));
        left.appendChild(el('p', 'small dim', License.CONTACT_LINK.replace(/^https?:\/\//, '').replace(/\/$/, '')));
        left.appendChild(el('div', 'waiting', tr('Venter på betaling...', 'Waiting for payment...')));
      }
      c.appendChild(top);
      c.appendChild(el('div', 'fl', tr('AKTIVERINGSKODE', 'ACTIVATION CODE')));
      var code = el('textarea', 'field code f');
      code.setAttribute('spellcheck', 'false');
      c.appendChild(code);
      var err = el('div', 'err');
      c.appendChild(err);
      var row = el('div', 'row right');
      if (!forced) row.appendChild(button(st.state === 'trial' ? tr('Fortsæt demo', 'Continue demo') : tr('Luk', 'Close'), '', function () { closeModal(); focusMain(); }));
      row.appendChild(button(tr('Aktivér', 'Activate'), 'primary', function () {
        err.textContent = '...';
        License.activate(code.value).then(function (e) {
          if (e) { err.textContent = e; return; }
          checkLicense().then(function () {
            closeModal(); focusMain();
            toast(tr('Aktiveret – tak!', 'Activated – thank you!'));
          });
        });
      }));
      c.appendChild(row);
      c.appendChild(el('p', 'dim', '© Seba Software'));
    });
    S.forced = !!forced;
    startPurchaseWatch();
  }
  // while the activation screen is open, ask the server every few seconds if the TV has been paid for
  var watchTimer = null;
  function startPurchaseWatch() {
    stopPurchaseWatch();
    var busyCheck = false;
    watchTimer = setInterval(function () {
      if ($('modal').style.display !== 'block' || busyCheck) return;
      busyCheck = true;
      License.lookup().then(function (code) {
        if (!code) return;
        return License.activate(code).then(function (e) {
          if (e) return;
          stopPurchaseWatch();
          return checkLicense().then(function () {
            closeModal(); focusMain();
            toast(tr('Betaling modtaget – aktiveret! Tak!', 'Payment received – activated! Thank you!'));
          });
        });
      }).then(function () { busyCheck = false; }, function () { busyCheck = false; });
    }, 6000);
  }
  function stopPurchaseWatch() { if (watchTimer) { clearInterval(watchTimer); watchTimer = null; } }
  function checkLicense() {
    return License.status().then(function (st) {
      S.license = st;
      var chip = $('licChip');
      var soon = st.state === 'trial' && st.daysLeft <= 2;
      chip.textContent = License.describe(st) + (soon ? tr('  ·  aktivér nu', '  ·  activate now') : '');
      chip.className = 'chip' + (st.state === 'active' ? ' ok' : soon ? ' urgent' : '');
      renderTop();
      if (soon && lsGet('demoWarn', '') !== dmy(Date.now())) {        // at most once a day
        lsSet('demoWarn', dmy(Date.now()));
        setTimeout(function () {
          toast(st.daysLeft === 1 ? tr('Din demo slutter i morgen. Vælg "Aktivér" for at fortsætte.', 'Your demo ends tomorrow. Choose "Activate" to keep watching.')
            : tr('Din demo slutter om 2 dage. Vælg "Aktivér" for at fortsætte.', 'Your demo ends in 2 days. Choose "Activate" to keep watching.'));
        }, 2500);
      }
      if (st.state === 'expired') { stop(); if (!S.forced) openActivation(true); }
      return st;
    });
  }

  // ------------------------------------------------------------ keys
  function isBack(k) { return k === KEY.BACK || k === KEY.ESC || (BKSP_IS_BACK && k === KEY.BKSP); }
  function isField(e) { return e && (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA'); }
  function digit(k) { return k >= 48 && k <= 57 ? k - 48 : k >= 96 && k <= 105 ? k - 96 : -1; }

  // Is the Magic Remote pointer on screen? Then OK becomes a mouse click and must not also act as a key.
  var pointerOn = false;
  document.addEventListener('cursorStateChange', function (ev) { pointerOn = !!(ev.detail && ev.detail.visibility); });
  document.addEventListener('mousemove', function () { pointerOn = true; if (S.fs) showBar(false); });

  // ---------------- OLED care: menus are static and bright, so after a while without input show a dark
  // screen saver with a clock that moves. Never while a film / channel plays full screen.
  var SAVER_MENU = 3 * 60000, SAVER_PREVIEW = 10 * 60000, lastInput = Date.now(), saverOn = false, saverPos = 0;
  function saverTick() {
    var sv = $('saver');
    if (saverOn) {
      $('svClock').textContent = hm(Date.now());
      if (++saverPos % 20 === 0) {                                     // move every ~20 s
        var b = $('svBox');
        b.style.left = Math.floor(80 + Math.random() * (1920 - 160 - b.offsetWidth)) + 'px';
        b.style.top = Math.floor(80 + Math.random() * (1080 - 160 - b.offsetHeight)) + 'px';
      }
      return;
    }
    if (S.fs || $('busy').style.display === 'block') { lastInput = Date.now(); return; }
    var limit = S.view === 'live' && S.current ? SAVER_PREVIEW : SAVER_MENU;
    if (Date.now() - lastInput < limit) return;
    saverOn = true; saverPos = 0;
    $('svClock').textContent = hm(Date.now());
    $('svBox').style.left = '760px'; $('svBox').style.top = '440px';
    sv.style.display = 'block';
  }
  function saverWake() {
    lastInput = Date.now();
    if (!saverOn) return false;
    saverOn = false; $('saver').style.display = 'none';
    return true;
  }
  setInterval(saverTick, 1000);
  document.addEventListener('keydown', function (ev) {
    if (saverWake()) { ev.preventDefault(); ev.stopImmediatePropagation(); ev.stopPropagation(); }
  }, true);
  document.addEventListener('mousemove', function () { saverWake(); }, true);
  document.addEventListener('mousedown', function (ev) { if (saverWake()) { ev.preventDefault(); ev.stopPropagation(); } }, true);

  document.addEventListener('keydown', function (ev) {
    var k = ev.keyCode, ae = document.activeElement;
    if (k >= 37 && k <= 40) pointerOn = false;
    if (k === KEY.OK && pointerOn && !S.fs && !isField(ae)) return;

    // typing in a text field
    if (isField(ae)) {
      if (k === KEY.OK && ae.tagName === 'INPUT') {
        ae.blur();
        if (ae._onEnter) ae._onEnter(); else move('down');
        ev.preventDefault(); return;
      }
      if (k === KEY.BACK || k === KEY.ESC || k === KEY.UP || k === KEY.DOWN) {   // VIDAA Back (8) deletes text inside a field
        ae.blur();
        if (k === KEY.UP) move('up'); else if (k === KEY.DOWN) move('down');
        ev.preventDefault(); return;
      }
      return;   // letters, left/right, delete: let the field handle them
    }

    if ($('busy').style.display === 'block') {
      if (isBack(k)) cancelImport();
      else if (k === KEY.OK) cancelImport();
      ev.preventDefault(); return;
    }

    // dialogs (also on top of the full-screen player)
    if (scope() !== scopes[0]) {
      var pc = $('modalCard')._pin, d = digit(k);
      if (pc && d >= 0) {
        if (pc.input.value.length >= 4) pc.input.value = '';
        pc.input.value += d;
        if (pc.input.value.length === 4) pc.submit();
      } else if (pc && k === KEY.BKSP) pc.input.value = pc.input.value.slice(0, -1);
      else if (isBack(k) || k === KEY.BKSP) { if (!S.forced) { closeModal(); focusMain(); } }
      else if (k === KEY.UP) move('up');
      else if (k === KEY.DOWN) move('down');
      else if (k === KEY.LEFT) move('left');
      else if (k === KEY.RIGHT) move('right');
      else if (k === KEY.OK) activate(focused);
      else return;
      ev.preventDefault(); return;
    }

    if (S.fs) { if (fsKey(k) !== false) ev.preventDefault(); return; }
    if (mainKey(k) !== false) ev.preventDefault();
  });

  function fsKey(k) {
    if (k === KEY.YELLOW) { openAudio(); return; }
    if (k === KEY.BLUE) { openSubs(); return; }
    if (k === KEY.RED) { toggleFav(); return; }
    if (k === KEY.STOP) { exitFs(); if (S.current) stop(); return; }
    if (k === KEY.INFO || k === KEY.GREEN) { showInfo(); showBar(false); return; }
    if (k === KEY.PLAYPAUSE || k === KEY.PLAYPAUSE2) { togglePause(); return; }
    if (k === KEY.PLAY) { vid.play(); showBar(S.barFocus); return; }
    if (k === KEY.PAUSE) { vid.pause(); showBar(S.barFocus); return; }
    if (!isVod()) {
      // Live TV: OK and BACK go back to the channel list, the stream keeps playing in the preview
      switch (k) {
        case KEY.UP: case KEY.CH_DOWN: zap(-1); return;
        case KEY.DOWN: case KEY.CH_UP: zap(1); return;
        case KEY.LEFT: case KEY.RIGHT: showInfo(); return;
        case KEY.OK: exitFs(); return;
        default: if (isBack(k) || k === KEY.BKSP) { exitFs(); return; }
      }
      return false;
    }
    // movies / episodes
    var barOn = $('fsBar').style.display === 'block', n = $('fsCtl').children.length;
    if (k === KEY.FF) { seekBy(30); return; }
    if (k === KEY.RW) { seekBy(-30); return; }
    if (barOn && S.barFocus) {
      if (k === KEY.LEFT) { S.fsIdx = Math.max(0, S.fsIdx - 1); showBar(true); return; }
      if (k === KEY.RIGHT) { S.fsIdx = Math.min(n - 1, S.fsIdx + 1); showBar(true); return; }
      if (k === KEY.OK) { var b = $('fsCtl').children[S.fsIdx]; if (b) fsAct(b.getAttribute('data-fs')); return; }
      if (k === KEY.UP || k === KEY.DOWN) { showBar(true); return; }
      if (isBack(k) || k === KEY.BKSP) { hideBar(); return; }
      return false;
    }
    if (k === KEY.LEFT) { seekBy(-10); return; }
    if (k === KEY.RIGHT) { seekBy(10); return; }
    if (k === KEY.OK || k === KEY.UP || k === KEY.DOWN) { showInfo(); showBar(true); return; }
    if (isBack(k) || k === KEY.BKSP) { if (barOn) hideBar(); else exitFs(); return; }
    return false;
  }

  function mainKey(k) {
    var f = focused, vl = f && f._vl, sh = f && f._shelf, d = digit(k);
    if (S.view === 'live' && d >= 0) { numberKey(d); return; }
    switch (k) {
      case KEY.UP:
        if (vl && vl.step(-1)) return;
        if (S.view === 'series' && f === $('epList')) { var ss = document.querySelector('#sdSeasons .season.sel'); if (ss) { setFocus(ss); return; } }
        if (sh && sh.step(-1, 0)) return;
        move('up'); return;
      case KEY.DOWN:
        if (vl && vl.step(1)) return;
        if (sh && sh.step(1, 0)) return;
        move('down'); return;
      case KEY.LEFT:
        if (sh && sh.step(0, -1)) return;
        if (S.view === 'live' && vl) { var g = document.querySelector('#groupList .side.sel'); if (g) { setFocus(g); return; } }
        if (S.view === 'movies' && f === $('grid')) { var mg = document.querySelector('#mGroups .side.sel'); if (mg) { setFocus(mg); return; } }
        move('left'); return;
      case KEY.RIGHT:
        if (sh && sh.step(0, 1)) return;
        move('right'); return;
      case KEY.OK: activate(f); return;
      case KEY.CH_UP: if (S.view === 'live') zap(1); return;
      case KEY.CH_DOWN: if (S.view === 'live') zap(-1); return;
      case KEY.PLAYPAUSE: case KEY.PLAYPAUSE2: case KEY.PLAY: case KEY.PAUSE: if (S.view === 'live') togglePause(); return;
      case KEY.STOP: stop(); return;
      case KEY.RED: toggleFav(); return;
      case KEY.GREEN: if (S.view === 'live') showGuideFor(liveList.cur()); return;
      case KEY.YELLOW: if (S.view !== 'home') openSearch(); return;
      case KEY.BLUE: openPlaylists(); return;
      default:
        if (isBack(k) || k === KEY.BKSP) { goBack(); return; }
        return false;
    }
  }

  function showGuideFor(e) {
    if (!e) return;
    modal(function (c) {
      c.appendChild(el('h1', null, e.name));
      var list = Epg.upcoming(e.tvg, 12);
      if (!list.length) c.appendChild(el('p', null, tr('Ingen guide for denne kanal.', 'No guide data for this channel.')));
      list.forEach(function (p) { c.appendChild(el('p', null, hm(p[0]) + ' – ' + hm(p[1]) + '    ' + p[2])); });
      var row = el('div', 'row right');
      row.appendChild(button('OK', 'primary', function () { closeModal(); focusMain(); }));
      c.appendChild(row);
    });
  }

  // ------------------------------------------------------------ Magic Remote pointer / mouse
  function vlRow(t) { var r = up(t, function (x) { return x._slot != null && x.parentNode && x.parentNode._vl; }); return r; }
  function gridCell(t) { return up(t, function (x) { return x.classList && x.classList.contains('cell') && x._idx != null; }); }
  function shelfCard(t) { return up(t, function (x) { return x.classList && x.classList.contains('card') && x._idx != null; }); }
  document.addEventListener('mouseover', function (ev) {
    if (S.fs) return;
    var t = ev.target, r = vlRow(t);
    if (r && scope() === scopes[0]) {
      var vl = r.parentNode._vl, idx = vl.top + r._slot;
      if (idx !== vl.sel && vl.items[idx]) { vl.sel = idx; vl.render(); }
      if (focused !== r.parentNode) setFocus(r.parentNode);
      return;
    }
    var gc = gridCell(t);
    if (gc && scope() === scopes[0]) {
      if (gc._idx !== grid.sel) { grid.sel = gc._idx; grid.render(); }
      if (focused !== $('grid')) setFocus($('grid'));
      return;
    }
    var c = shelfCard(t);
    if (c && scope() === scopes[0]) {
      if (c._slot === 0 && c._idx !== (shelf.c[shelf.r] || 0)) { shelf.c[shelf.r] = c._idx; shelf.render(); }
      if (focused !== $('shelf')) setFocus($('shelf'));
      return;
    }
    var f = up(t, hasCls('f'));
    if (f && scope().contains(f) && !f._vl && !f._shelf) setFocus(f);
  });
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    // a tap / click outside an open dialog closes it (like BACK) - not for dialogs that must be answered
    if ($('modal').style.display === 'block' && !$('modalCard').contains(t)) {
      if (!S.forced) { S.remoteModal = false; closeModal(); focusMain(); }
      ev.stopPropagation(); return;
    }
    var fb = S.fs ? up(t, function (x) { return x.getAttribute && x.getAttribute('data-fs'); }) : null;
    if (fb) { ev.stopPropagation(); fsAct(fb.getAttribute('data-fs')); return; }
    if (S.fs && $('modal').style.display !== 'block') return;   // dialogs opened in full screen (audio, subtitles) must still take taps/clicks
    if (t.id === 'busyCancel') { cancelImport(); return; }
    var r = vlRow(t);
    if (r && scope() === scopes[0]) {
      var vl = r.parentNode._vl; vl.sel = vl.top + r._slot; vl.render(); setFocus(r.parentNode);
      if (vl.onOk) vl.onOk(vl.cur());
      return;
    }
    var gc = gridCell(t);
    if (gc && scope() === scopes[0]) { grid.sel = gc._idx; grid.render(); setFocus($('grid')); grid.ok(); return; }
    var c = shelfCard(t);
    if (c && scope() === scopes[0]) {
      if (c._slot === 1) shelf.r = Math.min(shelf.rows.length - 1, shelf.r + 1);
      shelf.c[shelf.r] = c._idx; setFocus($('shelf')); shelf.render(); shelfOk();
      return;
    }
    var f = up(t, hasCls('f'));
    if (f && scope().contains(f)) { setFocus(f); activate(f); }
  });
  // Magic Remote wheel
  document.addEventListener('wheel', function (ev) {
    var t = ev.target, dn = ev.deltaY > 0;
    var box = up(t, function (x) { return !!x._vl; });
    if (box) { box._vl.step(dn ? 3 : -3); ev.preventDefault(); return; }
    var sb = up(t, function (x) { return !!x._shelf; });
    if (sb) { sb._shelf.step(dn ? 1 : -1, 0); ev.preventDefault(); return; }
    if (S.view === 'shelf' && !up(t, hasCls('scroll'))) { shelf.step(dn ? 1 : -1, 0); ev.preventDefault(); return; }
    var sc = up(t, hasCls('scroll'));
    if (sc) { sc.scrollTop += dn ? 70 : -70; ev.preventDefault(); return; }
    var hs = up(t, hasCls('hscroll'));
    if (hs) { hs.scrollLeft += dn ? 120 : -120; ev.preventDefault(); }
  });

  // pause when the TV switches to another app
  vid.addEventListener('pause', function () { resSave(false); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { resSave(true); vid.pause(); return; }
    if (!lsGet('terms', 0)) return;
    checkLicense();
    setTimeout(remoteCheck, 1500);
    if (S.current && S.license && S.license.state !== 'expired') { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
  });

  // ------------------------------------------------------------ start
  var scale = 1;
  function fit() {
    var SH = window.SEBA_H || 1080, SW = window.SEBA_W || 1920;
    scale = Math.min(window.innerWidth / SW, window.innerHeight / SH) || 1;
    $('stage').style.transform = 'scale(' + scale + ')';
    $('stage').style.left = Math.max(0, Math.round((window.innerWidth - SW * scale) / 2)) + 'px';
    $('stage').style.top = Math.max(0, Math.round((window.innerHeight - SH * scale) / 2)) + 'px';
  }
  window.addEventListener('resize', fit);
  fit();

  function startApp() {
    $('grpLabel').textContent = tr('GRUPPER', 'GROUPS');
    $('plLabel').textContent = tr('AFSPILLER', 'PLAYER');
    $('guideLabel').textContent = tr('TV-GUIDE', 'PROGRAM GUIDE');
    $('busyCancel').textContent = tr('Annuller', 'Cancel');
    $('hints').innerHTML = '<span><i class="k red"></i>' + tr('Favorit', 'Favorite') + '</span><span><i class="k green"></i>' + tr('Guide', 'Guide') +
      '</span><span><i class="k yellow"></i>' + tr('Søg', 'Search') + '</span><span class="dim">' + tr('OK to gange = fuld skærm', 'OK twice = full screen') + '</span>';
    liveList = PHONE ? new VList($('list'), 110, Math.floor((770 + XH) / 110), fillLiveRow, liveOk) : new VList($('list'), 76, 10 + Math.floor(XH / 76), fillLiveRow, liveOk);
    epList = new VList($('epList'), PHONE ? 106 : 80, Math.floor((640 + XH) / (PHONE ? 106 : 80)), fillEpRow, function (e) { if (e) startVod(e, { series: S.ser }); });
    shelf = new Shelf($('shelf'));
    grid = new Grid($('grid'));
    $('mgLabel').textContent = tr('GRUPPER', 'GROUPS');
    applyBg(lsGet('bg', 'aurora'));
    buildHome();
    showView('home');
    renderHome();
    focusMain();
    var crashed = lsGet('fetching', null);
    if (crashed) {
      lsSet('fetching', null);
      S.noAutoFetch = crashed.id;                    // do not start the same heavy download again by itself
      setTimeout(function () {
        if (lsGet('terms', 0) < TERMS_VERSION) return;
        infoBox(tr('Playlisten blev ikke færdig', 'The playlist did not finish loading'),
          (crashed.name || '') + ': ' + tr('enheden løb tør for hukommelse eller appen blev lukket under indlæsningen. Prøv "Genindlæs playliste". Er listen meget stor, så bed din udbyder om en mindre liste (fx uden serier eller kun dine lande).',
          'the device ran out of memory or the app was closed while loading. Try "Reload playlist". If the list is very large, ask your provider for a smaller list (e.g. without series, or only your countries).'));
      }, 2500);
    }
    var startP = active() && lsGet('terms', 0) >= TERMS_VERSION;
    if (startP) splashShow();
    if (S.activeId && indexOfPlaylist(S.activeId) >= 0) S.openP = openPlaylist(S.activeId).catch(function (e) { toast(e.message); });
    else { S.activeId = null; build([]); renderHome(); }
    setInterval(function () {
      if (S.fs && $('fsBar').style.display === 'block') showBar(S.barFocus, true);
    }, 1000);
    setInterval(function () {
      if (S.view === 'live' && !S.fs) { liveList.render(); renderPlayerInfo(); }
      if (S.view === 'home') renderHome();
    }, 60000);
    if (lsGet('terms', 0) >= TERMS_VERSION) {
      checkLicense().then(function (st) { if (st.state === 'expired') splashHide(); else startupRefresh(); }, startupRefresh);
      setTimeout(remoteCheck, 6000);
    }
    else {
      License.status().then(function (st) { S.license = st; $('licChip').textContent = License.describe(st); });
      openTerms(true, function () { focusMain(); checkLicense(); fetchPending(); setTimeout(remoteCheck, 3000); });
    }
    if (window.SebaAndroid) subStyleApply();
    window.SebaDebug = { S: S, Parser: Parser, Epg: Epg, version: VERSION };
  }
  License.init().then(startApp, startApp);
})();
