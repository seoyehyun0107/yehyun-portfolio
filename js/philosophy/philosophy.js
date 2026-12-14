/* ============================================================
   YHNEE — Design Philosophy · 아코디언 + 2D 도트 모션 재생 관리 (모션: dots.js)
   · 한 번에 하나만 열림
   · 열린 항목이 화면 안에 있을 때만 재생 (닫히거나 화면 밖이면 정지)
   · prefers-reduced-motion 이면 대표 장면 한 컷만 보여 줌
   ============================================================ */
(function () {
  const root = document.querySelector('[data-philo]');
  if (!root || !window.YHNEE_DOTS) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...root.querySelectorAll('[data-philo-item]')];

  const players = items.map(item => {
    const canvas = item.querySelector('canvas');
    const make = window.YHNEE_DOTS[item.dataset.philoItem];
    let anim = null, raf = 0, last = 0, time = 0, open = false, visible = false;

    function init() { if (!anim) anim = make(canvas); anim.resize(); }
    function frame(now) {
      time = (time + Math.min(now - last, 50) / 1000) % anim.duration; last = now;
      anim.update(time); anim.render();
      raf = requestAnimationFrame(frame);
    }
    function sync() {
      const run = open && visible && !reduce;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }).observe(canvas);
    new ResizeObserver(() => { if (anim) { anim.resize(); if (!raf) anim.render(); } }).observe(canvas);

    return {
      open() {
        open = true; time = 0; init();
        anim.update(reduce ? anim.still : 0); anim.render();
        sync();
      },
      close() { open = false; sync(); }
    };
  });

  function setOpen(idx) {
    items.forEach((item, i) => {
      const on = i === idx;
      if (item.classList.contains('is-open') === on) return;
      item.classList.toggle('is-open', on);
      item.querySelector('.pitem-head').setAttribute('aria-expanded', on);
      on ? players[i].open() : players[i].close();
    });
  }

  // 바깥 Design Philosophy 줄을 접으면 안에 열린 항목도 닫는다
  const outer = root.querySelector(':scope > .acc-head');
  if (outer) outer.addEventListener('click', () => { if (!root.classList.contains('is-open')) setOpen(-1); });

  items.forEach((item, i) => {
    item.querySelector('.pitem-head').addEventListener('click', () => {
      setOpen(item.classList.contains('is-open') ? -1 : i);
    });
  });
})();
