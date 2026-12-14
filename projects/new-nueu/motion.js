/* New Nueu — 모션
   페이지의 글자는 모두 실제 텍스트. 이 스크립트는 글자를 한 글자·한 단어씩 나눠 움직임을 붙인다.
   '동작 줄이기' 설정이면 아무것도 하지 않는다(시안 그대로 보임). */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const html = document.documentElement;
  html.classList.add('mo');
  const fine = matchMedia('(pointer:fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = el => parseFloat(el.dataset.d || 0);

  /* ── 글자 나누기 ─────────────────────────── */
  // el 안의 글자(텍스트 노드)를 make(문자) 결과로 바꾼다. <br>·<span> 같은 구조는 그대로 둔다.
  function eachText(el, fn) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(fn);
  }
  const lifts = []; // 마우스 근처에서 들썩이는 요소들

  // 큰 글자: 한 글자씩 아래에서 올라오기 + 마우스 반응
  function splitChars(el) {
    const d0 = D(el), step = .045; let i = 0;
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    eachText(el, node => {
      const frag = document.createDocumentFragment();
      for (const c of node.textContent) {
        if (c === ' ' || c === '\n') { frag.append(' '); continue; }
        const m = document.createElement('span'); m.className = 'chm'; m.setAttribute('aria-hidden', 'true');
        const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
        s.style.setProperty('--d', (d0 + i++ * step).toFixed(3) + 's');
        m.append(s); frag.append(m); lifts.push(s);
      }
      node.replaceWith(frag);
    });
    el.setAttribute('aria-label', label);
  }
  // 작은 글자: 타자기
  function typeChars(el) {
    const d0 = D(el), step = .028; let i = 0;
    eachText(el, node => {
      const frag = document.createDocumentFragment();
      for (const c of node.textContent) {
        const s = document.createElement('span'); s.className = 'tc'; s.textContent = c;
        s.style.setProperty('--d', (d0 + .1 + i++ * step).toFixed(3) + 's');
        frag.append(s);
      }
      node.replaceWith(frag);
    });
  }
  // 문단: 단어로 나눈 뒤, 같은 줄끼리 같은 순서로 올라오기
  function splitWords(el) {
    eachText(el, node => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.append(' '); return; }
        const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; frag.append(s);
      });
      node.replaceWith(frag);
    });
    const order = () => {
      const d0 = D(el); let top = null, line = -1;
      $$('.wd', el).forEach(w => {
        const t = w.offsetTop;
        if (top === null || Math.abs(t - top) > 2) { top = t; line++; }
        w.style.setProperty('--d', (d0 + line * .07).toFixed(3) + 's');
      });
    };
    order(); document.fonts && document.fonts.ready.then(order);
  }
  // 요소 하나를 통째로 들썩이게 (Aa, %, #)
  function liftWhole(el, cls = '') {
    const s = document.createElement('span'); s.className = 'lt ' + cls;
    while (el.firstChild) s.append(el.firstChild);
    el.append(s); lifts.push(s); return s;
  }
  // 숫자가 빠르게 바뀌다가 제자리에 멈추기
  function scramble(sec) {
    $$('[data-count] .ch', sec).forEach((s, i) => {
      const real = s.textContent; let n = 0; const max = 14 + i * 3;
      setTimeout(() => {
        const id = setInterval(() => {
          s.textContent = n++ >= max ? real : String(Math.floor(Math.random() * 10));
          if (n > max) clearInterval(id);
        }, 45);
      }, 400);
    });
  }

  $$('[data-split]').forEach(splitChars);
  $$('[data-tw]').forEach(typeChars);
  $$('[data-lines]').forEach(splitWords);
  $$('[data-rv]').forEach(el => el.style.setProperty('--d', D(el) + 's'));

  /* ── 공통 상태 ───────────────────────────── */
  const mouse = { x: -999, y: -999, nx: 0, ny: 0, moved: -1e9 };
  addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = e.clientX / innerWidth - .5; mouse.ny = e.clientY / innerHeight - .5; mouse.moved = performance.now();
  }, { passive: true });
  const ticks = [];
  const view = sec => { const r = sec.getBoundingClientRect(); return { r, vis: r.bottom > 0 && r.top < innerHeight, p: clamp((innerHeight - r.top) / (innerHeight + r.height)) }; };
  const S = id => $(`.sec[data-s="${id}"]`);

  /* ── 섹션별 ───────────────────────────────── */
  // s01: + 는 90도씩 딸깍, 줄마다 스크롤에 따라 좌우로 벌어짐
  {
    const sec = S('s01'), plus = $('.plus', sec);
    const tk = document.createElement('div'); tk.className = 'tk tick';
    while (plus.firstChild) tk.append(plus.firstChild); plus.append(tk);
    const [l1, l2, l3] = $$('[data-split]', sec);
    ticks.push(() => {
      const { r, vis } = view(sec); if (!vis) return;
      const k = clamp(-r.top / r.height, 0, 1) * innerWidth;
      l1.style.transform = `translateX(${(-k * .12).toFixed(1)}px)`;
      l2.style.transform = `translateX(${(k * .12).toFixed(1)}px)`;
      l3.style.transform = `translateX(${(-k * .05).toFixed(1)}px)`;
      plus.style.translate = `0 ${(k * .04).toFixed(1)}px`;
    });
  }
  // s04: 숫자 굴리기
  const onReveal = { s04: scramble };
  // s05: % 반 바퀴, # 딸깍, 이미지 번갈아, 십자 딸깍
  {
    const sec = S('s05');
    liftWhole($('.pct', sec), 'pk flip');
    const h = liftWhole($('.hash', sec), 'pk tick'); h.style.setProperty('--tp', '2.8s');
    const cr = $('.cross', sec); const tk = document.createElement('div'); tk.className = 'tk tick';
    tk.style.setProperty('--td', '.6s'); while (cr.firstChild) tk.append(cr.firstChild); cr.append(tk);
    const swap = $('.swap', sec), red = $('.red', sec);
    let n = 0;
    setInterval(() => {
      if (!sec.classList.contains('done') || !view(sec).vis) return;
      n++; if (n % 2) swap.classList.toggle('alt'); else red.classList.toggle('alt');
    }, 1700);
  }
  // s07: 칸에 마우스를 올리면 큰 글자가 바뀜, 가만히 두면 N-E-W-N-U-E-U 순서로 저절로
  {
    const sec = S('s07'), big = $('.bigR', sec), cells = $$('.cell', sec);
    let hover = false, last = 0, idx = 0; const seq = 'NEWNUEU';
    const pick = cell => {
      if (!cell || cell.classList.contains('on')) return;
      cells.forEach(c => c.classList.remove('on')); cell.classList.add('on');
      big.textContent = cell.textContent;
      big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
    };
    cells.forEach(c => {
      c.addEventListener('pointerenter', () => { hover = true; pick(c); });
      c.addEventListener('focus', () => pick(c));
      c.addEventListener('click', () => pick(c));
      c.addEventListener('pointerleave', () => { hover = false; last = performance.now(); });
    });
    ticks.push(t => {
      if (hover || !sec.classList.contains('done') || t - last < 1300 || !view(sec).vis) return;
      last = t; pick(cells.find(c => c.textContent === seq[idx++ % seq.length]));
    });
  }
  // s09: Aa 하나하나 마우스 반응
  $$('.sec[data-s="s09"] .aa').forEach(a => liftWhole(a));
  // s10b: 그리드가 내려오며 깔리고, 윤곽선이 그려지고, 기준점이 차례로 톡톡
  {
    const sec = S('s10b'), svg = $('.aout', sec);
    const ps = $$('path', svg);
    ps.forEach((p, i) => {
      if (i < 2) { p.setAttribute('pathLength', '1'); p.classList.add('draw'); p.style.setProperty('--d', (.5 + i * .6) + 's'); }
      else {
        p.classList.add('node');
        p.style.setProperty('--d', (1.4 + i * .04).toFixed(2) + 's');
        p.style.setProperty('--pd', (i * .17).toFixed(2) + 's');
      }
    });
  }
  // s11: 화면 가운데에 가까운 단어가 밝아짐
  {
    const sec = S('s11'), words = $$('.word', sec), nums = $$('.num', sec);
    let cur = 1;
    ticks.push(() => {
      const { vis } = view(sec); if (!vis) return;
      let best = 0, bd = 1e9;
      words.forEach((w, i) => { const r = w.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (d < bd) { bd = d; best = i; } });
      if (best === cur) return; cur = best;
      words.forEach((w, i) => w.classList.toggle('on', i === best));
      nums.forEach((n, i) => n.classList.toggle('on', i + 1 === best));
    });
  }
  // s12: 화면 세 장이 둥실, 마우스 쪽으로 살짝 기울기
  {
    const sec = S('s12'), wrap = $('.phones', sec);
    $$('.phone .fl', sec).forEach((f, i) => f.style.setProperty('--fd', (-i * 1.4) + 's'));
    let rx = 0, ry = 0;
    ticks.push(() => {
      if (!view(sec).vis) return;
      rx += (-mouse.ny * 6 - rx) * .06; ry += (mouse.nx * 8 - ry) * .06;
      wrap.style.transform = `perspective(2400px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(.68)`;
    });
  }
  // s13·s14: 사진이 크게 시작해 스크롤에 따라 제자리로
  ['s13', 's14'].forEach(id => {
    const sec = S(id), z = $('.zoom', sec);
    ticks.push(() => { const { vis, p } = view(sec); if (vis) z.style.setProperty('--z', (1.22 - .22 * clamp(p * 1.6)).toFixed(4)); });
  });

  /* ── 등장 감지 ───────────────────────────── */
  const secs = $$('.sec');
  const reveal = sec => requestAnimationFrame(() => {
    sec.classList.add('in');
    (onReveal[sec.dataset.s] || (() => {}))(sec);
    setTimeout(() => sec.classList.add('done'), 2600);
  });
  let introDone = false;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    if (e.target.dataset.s === 's01' && !introDone) return;
    reveal(e.target); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  secs.forEach(s => io.observe(s));

  /* ── 첫 진입 화면 (탭마다 한 번) ─────────────── */
  const finishIntro = () => {
    introDone = true;
    const hero = S('s01'); if (hero.getBoundingClientRect().top < innerHeight) { reveal(hero); io.unobserve(hero); }
  };
  let seen = false; try { seen = sessionStorage.getItem('nnIntro') === '1'; sessionStorage.setItem('nnIntro', '1'); } catch (e) {}
  if (seen || scrollY > 50) finishIntro();
  else {
    const box = document.createElement('div');
    box.className = 'nn-intro'; box.innerHTML = '<span class="n">0</span><span class="t">New Nueu — Typography Study, 2026</span>';
    document.body.appendChild(box);
    const n = box.querySelector('.n'), t0 = performance.now(), dur = 1300;
    const run = t => {
      const p = clamp((t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      n.textContent = Math.round(e * 100);
      if (p < 1) requestAnimationFrame(run);
      else { box.classList.add('out'); setTimeout(finishIntro, 350); setTimeout(() => box.remove(), 1100); }
    };
    requestAnimationFrame(run);
  }

  /* ── 진행 막대 · 커서 ───────────────────────── */
  const bar = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'nn-progress' }));
  let cur = null, cx = 0, cy = 0;
  if (fine) {
    cur = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'nn-cur hide' }));
    addEventListener('pointermove', () => cur.classList.remove('hide'), { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.add('hide'));
    document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a, .cell')));
  }

  /* ── 매 프레임 ─────────────────────────────── */
  const loop = t => {
    const y = scrollY, max = html.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (cur) { cx += (mouse.x - cx) * .2; cy += (mouse.y - cy) * .2; cur.style.transform = `translate(${cx}px, ${cy}px)`; }
    // 마우스 근처 글자 들썩 (마우스를 움직인 뒤 잠깐만 계산)
    if (fine && t - mouse.moved < 1200) {
      for (const L of lifts) {
        const sec = L._sec || (L._sec = L.closest('.sec'));
        if (!sec.classList.contains('done')) continue;
        const r = L.getBoundingClientRect();
        if (r.bottom < -50 || r.top > innerHeight + 50) continue;
        const dx = mouse.x - (r.left + r.width / 2), dy = mouse.y - (r.top + r.height / 2);
        const R = Math.max(70, r.height * 1.1);
        const f = Math.exp(-(dx * dx + dy * dy) / (R * R));
        const k = f > .02 ? +f.toFixed(2) : 0;
        if (k === L._k) continue; L._k = k;
        L.style.transform = k ? `translate(${(-dx * .12 * k).toFixed(1)}px, ${(-r.height * .14 * k).toFixed(1)}px) rotate(${(-dx / R * 8 * k).toFixed(2)}deg) scale(${(1 + .08 * k).toFixed(3)})` : '';
      }
    }
    ticks.forEach(f => f(t));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
