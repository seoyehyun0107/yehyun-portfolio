/* ============================================================
   Seo Ye Hyun — Portfolio main · 인터랙션
   기능마다 함수 하나씩. 새 인터랙션은 아래에 함수를 추가하고 맨 끝에서 호출.
   ============================================================ */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. 헤더 — 아래로 스크롤하면 숨고, 위로 올리면 다시 보임 */
  function header() {
    const h = $('[data-header]'); let last = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY;
      h.classList.toggle('is-hidden', y > last && y > 200);
      last = y;
    }, { passive: true });
  }

  /* 2. 헤드라인 단어 쪼개기 → 단어별로 차례대로 올라옴 */
  function splitWords() {
    $$('[data-split]').forEach(el => {
      el.innerHTML = el.textContent.trim().split(/\s+/)
        .map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');
    });
  }

  /* 3. 스크롤 등장 — 화면에 들어오면 .is-in */
  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    const go = () => $$('.reveal, [data-wordmark]').forEach(el => io.observe(el));
    // 인트로가 재생 중이면 인트로가 걷힐 때 시작
    document.documentElement.classList.contains('is-intro') ? addEventListener('intro:done', go, { once: true }) : go();
  }

  /* 4. 히어로 이미지 패럴랙스 */
  function parallax() {
    if (reduce) return;
    const box = $('[data-parallax]'); const ph = $('.ph', box);
    const tick = () => {
      const r = box.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1 ~ 1
      ph.style.transform = `translate3d(0, ${(p * -6).toFixed(2)}%, 0)`;
    };
    addEventListener('scroll', () => requestAnimationFrame(tick), { passive: true });
    tick();
  }

  /* 5. 프로젝트 필터 (Information = 전체) */
  function filters() {
    const btns = $$('[data-filters] button'); const cards = $$('[data-grid] .card');
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.toggle('is-active', x === b));
      const f = b.dataset.filter;
      cards.forEach(c => {
        const show = f === 'all' || c.dataset.cat.split(' ').includes(f);
        c.classList.toggle('is-out', !show);
        if (show) { c.classList.remove('is-in'); requestAnimationFrame(() => c.classList.add('is-in')); }
      });
    }));
  }

  /* 6. 아코디언 (About 영역의 각 줄) */
  function accordion() {
    $$('[data-acc]').forEach(acc => {
      const head = $('.acc-head', acc);
      head.addEventListener('click', () => {
        const open = acc.classList.toggle('is-open');
        head.setAttribute('aria-expanded', open);
      });
    });
  }

  /* 8. 라이트/다크 전환 (우측 상단 버튼) */
  function theme() {
    const root = document.documentElement;
    if (localStorage.getItem('theme') === 'light') root.classList.add('is-light');
    $('[data-theme-toggle]').addEventListener('click', () => {
      const light = root.classList.toggle('is-light');
      localStorage.setItem('theme', light ? 'light' : 'dark');
    });
  }

  /* 9. 하단 YHNEE 도트 워드마크
        글자를 작은 점들로 그리고, 마우스가 다가가면 점이 밀려났다가 스프링처럼 제자리로 돌아옴.
        화면에 처음 들어올 때는 흩어져 있던 점들이 모여서 글자가 됨.
        글자 모양: Wanted Sans ExtraBold 윤곽선 */
  function wordmark() {
    const box = $('[data-wordmark]');
    const G = {
      Y: [1532, 'M598 0H934V568L1498 1448H1096L772 904H762L436 1448H34L598 568Z'],
      H: [1524, 'M124 0H460V602H1062V0H1398V1448H1062V918H460V1448H124Z'],
      N: [1550, 'M124 0H460V918H474L1050 0H1426V1448H1090V532H1084L502 1448H124Z'],
      E: [1186, 'M124 0H1086V316H460V594H1014V878H460V1132H1070V1448H124Z']
    };
    const WORD = 'YHNEE', CAP = 1448, LSB = 34, RSB = 100;
    const UNITS_W = [...WORD].reduce((a, c) => a + G[c][0], 0) - LSB - RSB;

    /* 조절값 — 디자인 1px(--u) 기준 */
    const OPT = {
      width: 1320,      // 워드마크 폭
      step: 7,          // 점 간격
      dot: 2,           // 점 크기
      radius: 130,      // 마우스 영향 반경
      push: 7,          // 밀어내는 힘
      spring: 0.06,     // 제자리로 돌아오는 힘
      damping: 0.82,    // 감속 (낮을수록 빨리 멈춤)
      alpha: 0.55       // 점 투명도
    };

    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    box.innerHTML = ''; box.appendChild(cv);
    const ctx = cv.getContext('2d');
    let dots = [], W = 0, H = 0, u = 1, dpr = 1, running = false, entered = false;
    const mouse = { x: -9999, y: -9999 };

    function build() {
      startTime = null;
      u = innerWidth <= 900 ? innerWidth / 900 : innerWidth / 1920;
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.min(box.clientWidth, OPT.width * u);
      H = W * CAP / UNITS_W;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);

      // 글자를 숨은 캔버스에 그린 뒤, 격자마다 칠해졌는지 검사해 점 위치를 뽑음
      const off = document.createElement('canvas');
      off.width = Math.ceil(W); off.height = Math.ceil(H);
      const o = off.getContext('2d');
      const s = W / UNITS_W;
      let x = -LSB;
      for (const ch of WORD) {
        o.save(); o.setTransform(s, 0, 0, -s, x * s, H); o.fill(new Path2D(G[ch][1])); o.restore();
        x += G[ch][0];
      }
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(4, OPT.step * u);
      const old = dots; dots = [];
      for (let py = step / 2; py < H; py += step) {
        for (let px = step / 2; px < W; px += step) {
          if (data[(Math.floor(py) * off.width + Math.floor(px)) * 4 + 3] > 128) {
            dots.push({ ox: px, oy: py, x: px, y: py, vx: 0, vy: 0 });
          }
        }
      }
      if (!entered) scatter();
      else if (!old.length) draw();
    }

    // 처음 등장 전: 점들을 흩어 둠
    function scatter() {
      for (const d of dots) {
        d.x = d.ox + (Math.random() - .5) * W * .5;
        d.y = d.oy + (Math.random() - .2) * H * 1.6;
        d.vx = d.vy = 0;
      }
    }

    let startTime = null;
    function step() {
      const R = OPT.radius * u, R2 = R * R, push = OPT.push * u;
      let moving = false;
      for (const d of dots) {
        const dx = d.x - mouse.x, dy = d.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const dist = Math.sqrt(d2), f = (1 - dist / R) * push;
          d.vx += dx / dist * f; d.vy += dy / dist * f;
        }
        d.vx = (d.vx + (d.ox - d.x) * OPT.spring) * OPT.damping;
        d.vy = (d.vy + (d.oy - d.y) * OPT.spring) * OPT.damping;
        d.x += d.vx; d.y += d.vy;
        if (!moving && (Math.abs(d.vx) > .02 || Math.abs(d.vy) > .02 || Math.abs(d.ox - d.x) > .1)) moving = true;
      }
      return moving;
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = getComputedStyle(document.body).color;
      ctx.globalAlpha = OPT.alpha;
      const r = OPT.dot * u, h = r / 2;
      for (const d of dots) ctx.fillRect(d.x - h, d.y - h, r, r);
    }

    // 움직이는 점이 있을 때만 그림 (멈추면 루프도 쉼)
    function loop(now) {
      let moving;
      if (startTime !== null) {
        const t = Math.min(1, Math.max(0, (now - startTime) / 360));
        const remaining = (1 - t) ** 3;
        for (const d of dots) {
          d.x = d.ox + d.dx * remaining;
          d.y = d.oy + d.dy * remaining;
        }
        if (t === 1) startTime = null;
        moving = t < 1;
      } else {
        moving = step();
      }
      draw();
      if (moving || mouse.x > -9999) requestAnimationFrame(loop);
      else running = false;
    }
    function wake() { if (!running) { running = true; requestAnimationFrame(loop); } }

    cv.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; wake();
    });
    cv.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; wake(); });

    if (!reduce) {
      const enter = new IntersectionObserver(entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        enter.disconnect();
        entered = true;
        for (const d of dots) { d.dx = d.x - d.ox; d.dy = d.y - d.oy; }
        startTime = performance.now();
        wake();
      }, { rootMargin: '0px 0px 150px 0px' });
      enter.observe(box);
    }

    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { build(); draw(); }, 150); });
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    if (reduce) { entered = true; build(); draw(); return; }
    build(); draw();
  }

  header();
  splitWords();
  wordmark();
  reveal();
  parallax();
  filters();
  accordion();
  theme();
})();
