/* 움직이는 파비콘 — Y → H → N → E → E 가 위로 밀려 올라가며 반복
   글자 모양은 Wanted Sans ExtraBold 윤곽선(웹폰트 불필요).
   Safari·JS 꺼짐 환경에서는 기존 favicon.svg / favicon.ico 가 그대로 보임. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = document.createElement('canvas');
  if (!c.getContext || !window.Path2D) return;

  var UPM_CAP = 1448;                    // Wanted Sans 대문자 높이 (units)
  var G = {
    Y: [1532, 'M598 0H934V568L1498 1448H1096L772 904H762L436 1448H34L598 568Z'],
    H: [1524, 'M124 0H460V602H1062V0H1398V1448H1062V918H460V1448H124Z'],
    N: [1550, 'M124 0H460V918H474L1050 0H1426V1448H1090V532H1084L502 1448H124Z'],
    E: [1186, 'M124 0H1086V316H460V594H1014V878H460V1132H1070V1448H124Z']
  };
  var LETTERS = ['Y', 'H', 'N', 'E', 'E'];
  var HOLD = 700, SLIDE = 260, TICK = 60, S = 64, R = 14, BG = '#111', FG = '#fff';
  var SCALE = (S * 0.56) / UPM_CAP;      // 기존 favicon.svg 와 같은 글자 비율
  for (var k in G) G[k][1] = new Path2D(G[k][1]);

  c.width = c.height = S;
  var ctx = c.getContext('2d');

  // 기존 아이콘 링크를 하나로 정리 (apple-touch-icon 은 그대로)
  var links = document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]');
  for (var i = 0; i < links.length; i++) links[i].parentNode.removeChild(links[i]);
  var link = document.createElement('link');
  link.rel = 'icon'; link.type = 'image/png';
  document.head.appendChild(link);

  function rounded() {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(0, 0, S, S, R);
    else ctx.rect(0, 0, S, S);
  }
  function glyph(ch, dy) {
    var g = G[ch], w = g[0] * SCALE;
    ctx.save();
    ctx.translate((S - w) / 2, (S + UPM_CAP * SCALE) / 2 + dy);
    ctx.scale(SCALE, -SCALE);            // 폰트 좌표는 y축이 위로
    ctx.fill(g[1]);
    ctx.restore();
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function draw() {
    var now = performance.now(), cyc = HOLD + SLIDE;
    var n = Math.floor(now / cyc) % LETTERS.length;
    var t = (now % cyc) - HOLD, p = t > 0 ? ease(t / SLIDE) : 0;
    ctx.clearRect(0, 0, S, S);
    ctx.save();
    rounded(); ctx.clip();
    ctx.fillStyle = BG; ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = FG;
    glyph(LETTERS[n], -p * S);
    if (p > 0) glyph(LETTERS[(n + 1) % LETTERS.length], S - p * S);
    ctx.restore();
    link.href = c.toDataURL('image/png');
  }
  draw();
  setInterval(draw, TICK);
})();
