/* Tiny QR code generator (byte mode, error correction M, versions 1-10). Plain ES5 for old TVs. */
var QR = (function () {
  'use strict';
  // [ecPerBlock, [[blocks, dataPerBlock], ...]] for level M
  var M = [null,
    [10, [[1, 16]]], [16, [[1, 28]]], [26, [[1, 44]]], [18, [[2, 32]]], [24, [[2, 43]]],
    [16, [[4, 27]]], [18, [[4, 31]]], [22, [[2, 38], [2, 39]]], [22, [[3, 36], [2, 37]]], [26, [[4, 43], [1, 44]]]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  // GF(256) arithmetic
  var EXP = new Array(512), LOG = new Array(256);
  (function () { var x = 1; for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; } for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  function gmul(a, b) { return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]; }
  function rsGen(n) {
    var g = [1];
    for (var i = 0; i < n; i++) {
      var ng = new Array(g.length + 1);
      for (var j = 0; j < ng.length; j++) ng[j] = 0;
      for (j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); }
      g = ng;
    }
    return g;
  }
  function rsRem(data, n) {
    var g = rsGen(n), r = data.slice(); for (var i = 0; i < n; i++) r.push(0);
    for (i = 0; i < data.length; i++) {
      var c = r[i]; if (c === 0) continue;
      for (var j = 0; j < g.length; j++) r[i + j] ^= gmul(g[j], c);
    }
    return r.slice(data.length);
  }
  function utf8(s) {
    var u = unescape(encodeURIComponent(s)), out = [];
    for (var i = 0; i < u.length; i++) out.push(u.charCodeAt(i));
    return out;
  }
  function dataCapacity(v) { var t = 0, b = M[v][1]; for (var i = 0; i < b.length; i++) t += b[i][0] * b[i][1]; return t; }

  function encode(text) {
    var bytes = utf8(text), v;
    for (v = 1; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= dataCapacity(v) * 8) break;
    if (v > 10) throw new Error('Text too long for QR');
    var cap = dataCapacity(v) * 8, bits = [];
    function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    for (var i = 0; i < bytes.length; i++) put(bytes[i], 8);
    put(0, Math.min(4, cap - bits.length));
    while (bits.length % 8) bits.push(0);
    var data = [];
    for (i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
    for (var pad = 0xEC; data.length < cap / 8; pad ^= 0xEC ^ 0x11) data.push(pad);

    // split into blocks, add error correction, interleave
    var ec = M[v][0], groups = M[v][1], blocks = [], eblocks = [], k = 0;
    for (i = 0; i < groups.length; i++) for (j = 0; j < groups[i][0]; j++) {
      var blk = data.slice(k, k + groups[i][1]); k += groups[i][1];
      blocks.push(blk); eblocks.push(rsRem(blk, ec));
    }
    var out = [], maxLen = 0;
    for (i = 0; i < blocks.length; i++) maxLen = Math.max(maxLen, blocks[i].length);
    for (i = 0; i < maxLen; i++) for (j = 0; j < blocks.length; j++) if (i < blocks[j].length) out.push(blocks[j][i]);
    for (i = 0; i < ec; i++) for (j = 0; j < eblocks.length; j++) out.push(eblocks[j][i]);
    return { version: v, codewords: out };
  }

  function make(text) {
    var enc = encode(text), v = enc.version, size = v * 4 + 17;
    var mod = [], fn = [];
    for (var y = 0; y < size; y++) { mod.push(new Array(size)); fn.push(new Array(size)); for (var x = 0; x < size; x++) { mod[y][x] = false; fn[y][x] = false; } }
    function set(x, y, dark) { mod[y][x] = dark; fn[y][x] = true; }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var xx = cx + dx, yy = cy + dy;
        if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
        var d = Math.max(Math.abs(dx), Math.abs(dy));
        set(xx, yy, d !== 2 && d !== 4);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    for (var i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
    var al = ALIGN[v];
    for (i = 0; i < al.length; i++) for (var j = 0; j < al.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    // reserve format areas
    for (i = 0; i < 9; i++) { if (!fn[8][i]) set(i, 8, false); if (!fn[i][8]) set(8, i, false); }
    for (i = 0; i < 8; i++) { set(size - 1 - i, 8, false); set(8, size - 1 - i, false); }
    set(8, size - 8, true);   // dark module
    // version info (v >= 7)
    if (v >= 7) {
      var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      var vbits = (v << 12) | r;
      for (i = 0; i < 18; i++) {
        var bit = ((vbits >>> i) & 1) === 1, a = size - 11 + (i % 3), b = Math.floor(i / 3);
        set(a, b, bit); set(b, a, bit);
      }
    }
    // place data (zigzag)
    var cw = enc.codewords, bitIdx = 0, total = cw.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        x = right - j;
        var upward = ((right + 1) & 2) === 0;
        y = upward ? size - 1 - vert : vert;
        if (!fn[y][x] && bitIdx < total) { mod[y][x] = ((cw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1; bitIdx++; }
      }
    }
    // choose the best mask
    var best = null, bestPenalty = Infinity;
    for (var m = 0; m < 8; m++) {
      var g = applyMask(mod, fn, size, m);
      drawFormat(g, size, m);
      var p = penalty(g, size);
      if (p < bestPenalty) { bestPenalty = p; best = g; }
    }
    return best;
  }

  function maskBit(m, x, y) {
    switch (m) {
      case 0: return (x + y) % 2 === 0;
      case 1: return y % 2 === 0;
      case 2: return x % 3 === 0;
      case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
      case 5: return (x * y) % 2 + (x * y) % 3 === 0;
      case 6: return ((x * y) % 2 + (x * y) % 3) % 2 === 0;
      default: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
    }
  }
  function applyMask(mod, fn, size, m) {
    var g = [];
    for (var y = 0; y < size; y++) { g.push([]); for (var x = 0; x < size; x++) g[y].push(fn[y][x] ? mod[y][x] : (mod[y][x] !== maskBit(m, x, y))); }
    return g;
  }
  function drawFormat(g, size, m) {
    var data = (0 << 3) | m;          // level M = 00
    var r = data; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    var bits = ((data << 10) | r) ^ 0x5412;
    function b(i) { return ((bits >>> i) & 1) === 1; }
    for (i = 0; i <= 5; i++) g[i][8] = b(i);
    g[7][8] = b(6); g[8][8] = b(7); g[8][7] = b(8);
    for (i = 9; i < 15; i++) g[8][14 - i] = b(i);
    for (i = 0; i < 8; i++) g[8][size - 1 - i] = b(i);
    for (i = 8; i < 15; i++) g[size - 15 + i][8] = b(i);
    g[size - 8][8] = true;
  }
  function penalty(g, size) {
    var p = 0, x, y, run, i;
    for (y = 0; y < size; y++) { run = 1; for (x = 1; x < size; x++) { if (g[y][x] === g[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (x = 0; x < size; x++) { run = 1; for (y = 1; y < size; y++) { if (g[y][x] === g[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) { var c = g[y][x]; if (c === g[y][x + 1] && c === g[y + 1][x] && c === g[y + 1][x + 1]) p += 3; }
    var pat1 = [true, false, true, true, true, false, true, false, false, false, false], pat2 = pat1.slice().reverse();
    function match(get, n) { for (var k = 0; k + 11 <= n; k++) { var m1 = true, m2 = true; for (i = 0; i < 11; i++) { var v = get(k + i); if (v !== pat1[i]) m1 = false; if (v !== pat2[i]) m2 = false; } if (m1) p += 40; if (m2) p += 40; } }
    for (y = 0; y < size; y++) match(function (k) { return g[y][k]; }, size);
    for (x = 0; x < size; x++) match(function (k) { return g[k][x]; }, size);
    var dark = 0; for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (g[y][x]) dark++;
    p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return p;
  }

  /** Returns an SVG string (black on white, with quiet zone) */
  function svg(text, px) {
    var g = make(text), n = g.length, q = 4, total = n + q * 2, path = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (g[y][x]) path += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 ' + total + ' ' + total +
      '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + path + '" fill="#000"/></svg>';
  }
  return { make: make, svg: svg };
})();
if (typeof module !== 'undefined') module.exports = QR;
