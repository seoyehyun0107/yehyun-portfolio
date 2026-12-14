/* ============================================================
   YHNEE — 인트로 모션
   블록 네 개가 하나씩 차곡차곡 쌓여 YHNEE 로고가 된다.
     · 아래 두 칸 → 그 위 → 옆으로 끼워 넣기 순서
     · 떨어질 때는 점점 빨라지고, 닿는 순간 '툭' 하고 살짝 눌렸다 단단하게 자리 잡음
   클릭·스크롤·키 입력으로 건너뛸 수 있고, 동작 줄이기 설정이면 재생하지 않는다.
   ============================================================ */
(function () {
  const html = document.documentElement;
  const el = document.querySelector('[data-intro]');

  function finish() {
    if (!html.classList.contains('is-intro')) return;
    html.classList.remove('is-intro');
    dispatchEvent(new Event('intro:done'));
  }
  window.__introFinish = finish;
  if (!el || !html.classList.contains('is-intro')) return finish();
  if (!window.THREE || !window.YHNEE3D) return finish();

  const K = window.YHNEE3D, T = window.THREE;

  /* ── 쌓는 순서: 칸 번호(A,B,C,D)마다 들어오는 방향 ── */
  const FROM = [
    new T.Vector3(0, 1, 0),     // A 뒤쪽 바닥 — 위에서
    new T.Vector3(0, 1, 0),     // B 앞쪽 바닥 — 위에서
    new T.Vector3(0, 1, 0),     // C B 위에 — 위에서
    new T.Vector3(1, 0, 0)      // D C 옆에 — 오른쪽에서 밀어 넣기
  ];
  const T0 = 0.1, GAP = 0.24;     // 첫 블록 시작, 블록 사이 간격 (초)
  const FALL = 0.3, DIST = 4;     // 떨어지는 시간, 거리
  const SQUASH = 0.14;            // 닿을 때 눌리는 정도
  const T_EXIT = 1.85, T_END = 2.55;              // 화면이 걷히기 시작 / 끝

  const canvas = el.querySelector('canvas');
  const st = K.createStage(canvas, 8.5, { transparent: true, minWidth: 5.5 });
  const s = K.createShape();
  s.setFlat(1);                                   // 로고처럼 그림자 없는 흰 실루엣
  s.root.quaternion.copy(K.VIEW.LOGO);
  st.scene.add(s.root);
  addEventListener('resize', st.resize);

  function update(t) {
    s.cubes.forEach((c, i) => {
      const from = FROM[i], t0 = T0 + i * GAP, home = c.userData.home;
      c.visible = t >= t0;
      const u = Math.max(0, Math.min(1, (t - t0) / FALL));
      // 떨어지는 중: 점점 빨라지며 진행 방향으로 살짝 길어짐 / 닿은 뒤: 눌렸다가 단단하게 멈춤
      const dt = t - (t0 + FALL);
      const sq = dt > 0 ? SQUASH * Math.exp(-dt * 16) * Math.cos(dt * 26) : -0.06 * u;
      c.position.copy(home).addScaledVector(from, DIST * (1 - u * u) - sq / 2);   // 닿는 면은 그대로
      // 옆으로는 줄이지 않아 블록 사이 틈이 생기지 않게, 1.004 = 이음새가 안 보이게 살짝 겹침
      const along = (1 - sq) * 1.004, side = 1.004;
      c.scale.set(from.x ? along : side, from.y ? along : side, side);
    });
  }

  let start = 0, raf = 0, exiting = false;
  function exit() {
    if (exiting) return; exiting = true;
    el.classList.add('is-out');
    finish();
    setTimeout(() => { cancelAnimationFrame(raf); st.dispose(); el.remove(); }, 800);
  }
  function frame(now) {
    if (!start) start = now;
    const t = (now - start) / 1000;
    update(t); st.render();
    if (t >= T_EXIT) exit();
    if (t < T_END + 0.3) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  // 건너뛰기
  ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev =>
    addEventListener(ev, exit, { once: true, passive: true }));

  window.__introDebug = { update, render: st.render };
})();
