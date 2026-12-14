/* ============================================================
   YHNEE — 세 가지 가치 · 2D 도트 모션
   세 모션 모두 같은 도트 그리드 하나(가로 37 × 세로 21)를 무대 전체에 깔고,
   그 배열 자체의 크기 · 밝기 · 위치만 규칙적으로 바꿈. (랜덤 · 파티클 · 3D · 발광 없음)
     01 New Perspective — 원형 영역이 좌우로 천천히 움직이며 그 안의 점이 크고 밝아짐 (위치 고정)
     02 Exploration     — 같은 그리드가 부드러운 물결로 위아래로 움직임 (간격 · 정렬 유지)
     03 Experience      — 점들이 차례로 밝아지며 YHNEE 완성, 나머지는 어두워짐 (위치 고정)
   각 모션은 { duration, still, update(t), render(), resize() } 를 돌려줌 (philosophy.js 가 재생 관리)
   ============================================================ */
(function () {
  const COLS = 37, ROWS = 21;
  const R_BASE = 0.09;     // 기본 점 반지름 (칸 크기 대비)
  const R_MAX = 0.17;      // 가장 커졌을 때
  const A_GRAY = 0.28;     // 회색 점
  const A_DIM = 0.14;      // 03 에서 물러난 점
  const A_WHITE = 1;       // 흰 점

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const inOut = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
  const seg = (t, a, b) => clamp((t - a) / (b - a));

  const CELLS = [];
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) CELLS.push({ i, j });

  /* 캔버스 — 무대 전체를 37 × 21 칸으로 나눠 칸 가운데에 점 */
  function surface(canvas) {
    const ctx = canvas.getContext('2d');
    const S = { ctx, W: 0, H: 0, cw: 0, ch: 0, cell: 0, dpr: 1 };
    S.resize = () => {
      const r = canvas.getBoundingClientRect();
      S.dpr = Math.min(devicePixelRatio || 1, 2);
      S.W = r.width; S.H = r.height;
      canvas.width = Math.max(1, Math.round(S.W * S.dpr));
      canvas.height = Math.max(1, Math.round(S.H * S.dpr));
      S.cw = S.W / COLS; S.ch = S.H / ROWS; S.cell = Math.min(S.cw, S.ch);
    };
    S.begin = () => {
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      ctx.clearRect(0, 0, S.W, S.H);
      ctx.fillStyle = '#fff';
    };
    // 점 하나: 칸 (i, j), 세로 이동 dy(칸 단위), 반지름 r(칸 대비), 밝기 a
    S.dot = (i, j, r, a, dy = 0) => {
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc((i + .5) * S.cw, (j + .5 + dy) * S.ch, Math.max(1, r * S.cell), 0, Math.PI * 2);
      ctx.fill();
    };
    return S;
  }

  /* ─────────────────────────────────────────────
     01. New Perspective — 발견
     원형 영역이 좌우로 천천히 오가며, 그 안의 점만 크고 밝아짐. 점의 위치는 그대로.
     ───────────────────────────────────────────── */
  function perspective(canvas) {
    const S = surface(canvas);
    const T = 8;
    const RAD = 5.2;                       // 원형 영역 반지름 (칸)
    let cx = 0, cy = (ROWS - 1) / 2;
    function update(t) {
      // 왼쪽 → 오른쪽 → 왼쪽, 양끝에서 천천히 멈췄다 돌아섬
      const p = (1 - Math.cos(t / T * Math.PI * 2)) / 2;
      cx = lerp(7, COLS - 8, p);
    }
    function render() {
      S.begin();
      for (const c of CELLS) {
        const d = Math.hypot(c.i - cx, c.j - cy);
        const k = smooth(1 - (d - RAD * 0.55) / (RAD * 0.45));   // 영역 가운데 1 → 가장자리 0
        S.dot(c.i, c.j, lerp(R_BASE, R_MAX, k), lerp(A_GRAY, A_WHITE, k));
      }
    }
    return { duration: T, still: T / 4, update, render, resize: S.resize };
  }

  /* ─────────────────────────────────────────────
     02. Exploration — 탐구
     같은 그리드가 규칙적인 물결로 위아래로 움직임. 물결 마루에 가까운 점일수록 조금 밝고 큼.
     두 방향의 물결이 겹쳐 같은 배열에서 다른 패턴이 생겨남.
     ───────────────────────────────────────────── */
  function exploration(canvas) {
    const S = surface(canvas);
    const T = 6;
    const AMP = 0.34;                      // 위아래 폭 (칸) — 점끼리 겹치지 않게
    let ph = 0;
    function update(t) { ph = t / T * Math.PI * 2; }
    function render() {
      S.begin();
      for (const c of CELLS) {
        const w = Math.sin(ph - c.i * 0.42) * 0.65 + Math.sin(ph * 2 - c.j * 0.55 + c.i * 0.12) * 0.35;  // -1 ~ 1
        const k = smooth((w + 1) / 2);
        S.dot(c.i, c.j, lerp(R_BASE, R_BASE * 1.45, k), lerp(A_GRAY, 0.85, k * k), w * AMP);
      }
    }
    return { duration: T, still: 1.2, update, render, resize: S.resize };
  }

  /* ─────────────────────────────────────────────
     03. Experience — 연결
     같은 그리드에서 YHNEE 자리의 점들이 앞(Y)에서부터 차례로 크고 밝아지고,
     나머지 점은 어두워짐. 다 보여 준 뒤 다시 고른 회색으로.
     ───────────────────────────────────────────── */
  // 글자 모양 — 하단 워드마크(Wanted Sans ExtraBold)처럼 획이 두 점 두께인 7칸 높이 도트 글꼴
  const FONT = {
    Y: ['XX..XX', 'XX..XX', '.XXXX.', '..XX..', '..XX..', '..XX..', '..XX..'],
    H: ['XX..XX', 'XX..XX', 'XX..XX', 'XXXXXX', 'XX..XX', 'XX..XX', 'XX..XX'],
    N: ['XX..XX', 'XXX.XX', 'XXX.XX', 'XXXXXX', 'XX.XXX', 'XX.XXX', 'XX..XX'],
    E: ['XXXXX', 'XX...', 'XX...', 'XXXX.', 'XX...', 'XX...', 'XXXXX']
  };
  const LETTER = (() => {
    const word = 'YHNEE', gap = 1;
    const width = [...word].reduce((a, c) => a + FONT[c][0].length, 0) + gap * (word.length - 1);
    let x = Math.floor((COLS - width) / 2);
    const y = Math.floor((ROWS - 7) / 2);
    const on = new Set();
    for (const ch of word) {
      FONT[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === 'X') on.add((x + i) + ',' + (y + j)); }));
      x += FONT[ch][0].length + gap;
    }
    return on;
  })();

  function experience(canvas) {
    const S = surface(canvas);
    const T = 7;
    const cells = CELLS.map(c => ({ ...c, on: LETTER.has(c.i + ',' + c.j) }));
    const minI = Math.min(...cells.filter(c => c.on).map(c => c.i));
    const maxI = Math.max(...cells.filter(c => c.on).map(c => c.i));
    let tt = 0;
    function update(t) { tt = t; }
    function render() {
      const t = tt;
      S.begin();
      const dim = inOut(seg(t, 0.6, 1.6)) * (1 - inOut(seg(t, 5.6, 6.6)));     // 나머지 점이 물러남
      for (const c of cells) {
        if (c.on) {
          // 앞(Y)에서부터 한 줄씩 차례로
          const at = 0.8 + (c.i - minI) / (maxI - minI) * 2.4 + c.j * 0.012;
          const k = inOut(seg(t, at, at + 0.45)) * (1 - inOut(seg(t, 5.6, 6.6)));
          S.dot(c.i, c.j, lerp(R_BASE, R_MAX, k), lerp(A_GRAY, A_WHITE, k));
        } else {
          S.dot(c.i, c.j, R_BASE, lerp(A_GRAY, A_DIM, dim));
        }
      }
    }
    return { duration: T, still: 4.8, update, render, resize: S.resize };
  }

  window.YHNEE_DOTS = { perspective, exploration, experience };
})();
