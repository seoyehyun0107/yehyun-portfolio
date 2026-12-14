/* ============================================================
   YHNEE — Design Philosophy · 공통 3D 모델과 무대
   세 애니메이션이 모두 이 파일의 같은 도형(createShape)을 쓴다.

   도형: YHNEE 로고(로고.svg)를 그대로 입체로 옮긴 것
     · 정육면체 4개가 세 방향(앞 → 위 → 옆)으로 한 번씩 꺾여 이어진 비대칭 입체
     · 로고 각도(아이소메트릭)에서 면을 단색으로 칠하면 로고와 같은 평면 실루엣이 되고,
       돌려 보면 숨어 있던 계단 구조가 드러난다
     · 왼쪽 면에 Y·E, 앞면에 H·N·E — 로고와 같은 자리, 같은 글자 모양
   ============================================================ */
(function () {
  const T = window.THREE;

  const C = {
    bg: 0x080808,
    face: 0xE6E6E6,      // 매트 화이트
    edge: 0x2c2c2c,      // 모서리선
    letter: 0x363636,    // 글자 (로고와 같은 색)
    ghost: 0xffffff      // 02의 와이어프레임
  };

  /* 로고 글자 윤곽선 — 로고.svg 에서 각 면 위의 좌표로 되돌린 값 (정육면체 한 칸 = 1) */
const LOGO_GLYPH = {"N":[0.188,0.213,0.165,0.214,0.142,0.214,0.119,0.215,0.096,0.215,0.097,0.145,0.097,0.076,0.097,0.007,0.097,-0.062,0.046,0.006,-0.006,0.078,-0.059,0.15,-0.111,0.217,-0.131,0.217,-0.153,0.216,-0.176,0.217,-0.197,0.218,-0.197,0.134,-0.197,-0.007,-0.197,-0.142,-0.194,-0.21,-0.189,-0.213,-0.166,-0.214,-0.143,-0.214,-0.12,-0.214,-0.097,-0.214,-0.098,0.064,0.037,-0.117,0.054,-0.14,0.074,-0.167,0.094,-0.194,0.109,-0.216,0.13,-0.216,0.153,-0.216,0.176,-0.217,0.197,-0.218,0.196,0.076,0.196,0.102,0.196,0.144,0.196,0.185,0.194,0.209,0.188,0.213],"H":[0.197,0.213,0.174,0.213,0.149,0.213,0.124,0.214,0.101,0.215,0.102,0.171,0.102,0.128,0.102,0.084,0.102,0.04,0.051,0.042,-0.001,0.042,-0.052,0.042,-0.102,0.044,-0.103,0.085,-0.103,0.131,-0.103,0.177,-0.101,0.215,-0.126,0.216,-0.151,0.216,-0.176,0.217,-0.201,0.218,-0.201,0.113,-0.202,0.006,-0.202,-0.101,-0.201,-0.207,-0.196,-0.214,-0.174,-0.214,-0.148,-0.214,-0.123,-0.214,-0.102,-0.216,-0.102,-0.171,-0.102,-0.126,-0.102,-0.08,-0.102,-0.035,-0.054,-0.037,0.001,-0.038,0.054,-0.038,0.101,-0.036,0.102,-0.218,0.124,-0.217,0.15,-0.216,0.178,-0.217,0.201,-0.218,0.201,-0.132,0.202,0.01,0.201,0.146,0.198,0.212,0.197,0.213],"Eright":[0.148,0.213,0.073,0.215,-0.004,0.214,-0.081,0.214,-0.155,0.217,-0.154,-0.215,-0.078,-0.215,-0.0,-0.215,0.077,-0.216,0.154,-0.217,0.154,-0.197,0.154,-0.178,0.154,-0.16,0.154,-0.141,0.142,-0.139,0.13,-0.138,0.119,-0.138,0.107,-0.138,0.068,-0.138,0.026,-0.138,-0.016,-0.137,-0.056,-0.135,-0.055,-0.11,-0.055,-0.085,-0.055,-0.059,-0.056,-0.034,-0.007,-0.035,0.044,-0.035,0.095,-0.035,0.142,-0.037,0.142,0.037,0.092,0.039,0.042,0.039,-0.007,0.039,-0.055,0.042,-0.056,0.137,-0.005,0.137,0.05,0.137,0.105,0.137,0.155,0.134,0.154,0.15,0.154,0.173,0.153,0.196,0.151,0.21,0.148,0.213],"Eleft":[-0.154,0.213,-0.154,-0.217,-0.079,-0.217,-0.0,-0.217,0.079,-0.216,0.154,-0.212,0.154,-0.193,0.153,-0.173,0.153,-0.154,0.154,-0.134,0.119,-0.136,0.084,-0.136,0.049,-0.136,0.015,-0.136,-0.002,-0.136,-0.02,-0.136,-0.038,-0.137,-0.055,-0.138,-0.055,-0.036,0.026,-0.035,0.055,-0.035,0.084,-0.034,0.113,-0.034,0.143,-0.033,0.141,-0.015,0.141,0.003,0.142,0.022,0.143,0.042,0.097,0.041,0.042,0.041,-0.013,0.041,-0.056,0.038,-0.055,0.063,-0.055,0.087,-0.055,0.111,-0.055,0.136,-0.003,0.137,0.049,0.137,0.102,0.137,0.153,0.139,0.153,0.159,0.153,0.178,0.153,0.197,0.154,0.217,-0.042,0.215,-0.068,0.215,-0.098,0.216,-0.127,0.215,-0.154,0.213],"Ytop":[-0.21,0.212,-0.202,0.192,-0.189,0.169,-0.175,0.146,-0.164,0.127,-0.135,0.08,-0.103,0.03,-0.074,-0.021,-0.054,-0.072,-0.052,-0.097,-0.052,-0.141,-0.052,-0.187,-0.052,-0.217,-0.027,-0.216,-0.002,-0.215,0.023,-0.215,0.048,-0.213,0.046,-0.175,0.046,-0.135,0.047,-0.096,0.046,-0.057,0.059,-0.035,0.071,-0.013,0.084,0.009,0.098,0.031,0.124,0.076,0.153,0.124,0.182,0.173,0.21,0.216,0.182,0.217,0.155,0.217,0.127,0.217,0.099,0.216,0.074,0.17,0.046,0.121,0.019,0.073,-0.003,0.03,-0.02,0.066,-0.053,0.125,-0.086,0.182,-0.106,0.214,-0.127,0.215,-0.158,0.215,-0.19,0.214,-0.21,0.212]};

  /* 정육면체 4개 (가운데 정렬된 중심 좌표)와 각 칸에 붙는 글자
     face: 'L' = 왼쪽 면(-x), 'F' = 앞면(+z) */
  const CUBES = [
    { at: [-0.5, -0.5, -0.5], letters: [] },
    { at: [-0.5, -0.5,  0.5], letters: [['Eleft', 'L'], ['Eright', 'F']] },
    { at: [-0.5,  0.5,  0.5], letters: [['Ytop', 'L'], ['H', 'F']] },
    { at: [ 0.5,  0.5,  0.5], letters: [['N', 'F']] }
  ];
  const ORDER = ['Ytop', 'H', 'N', 'Eleft', 'Eright'];   // Y H N E E 순서

  const letterGeo = {};
  function letterGeometry(key) {
    if (letterGeo[key]) return letterGeo[key];
    const a = LOGO_GLYPH[key], pts = [];
    for (let i = 0; i < a.length; i += 2) pts.push(new T.Vector2(a[i], a[i + 1]));
    const g = new T.ExtrudeGeometry(new T.Shape(pts), { depth: 0.03, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -0.03);            // 윗면이 0 에 오도록
    return (letterGeo[key] = g);
  }

  /* 같은 도형을 만든다. 애니메이션마다 하나씩 */
  function createShape() {
    const root = new T.Group();
    const cubeGeo = new T.BoxGeometry(1, 1, 1);
    const edgeGeo = new T.EdgesGeometry(cubeGeo);
    const faceMat = new T.MeshLambertMaterial({ color: C.face, emissive: 0xffffff, emissiveIntensity: 0 });
    const edgeMat = new T.LineBasicMaterial({ color: C.edge, transparent: true, opacity: 1 });
    const letterMat = new T.MeshBasicMaterial({ color: C.letter });

    const letters = {};
    const cubes = CUBES.map(c => {
      const g = new T.Group();
      g.add(new T.Mesh(cubeGeo, faceMat));
      g.add(new T.LineSegments(edgeGeo, edgeMat));
      c.letters.forEach(([key, face]) => {
        const m = new T.Mesh(letterGeometry(key), letterMat);
        if (face === 'L') m.rotation.y = -Math.PI / 2;
        g.add(m);
        letters[key] = { mesh: m, face };
      });
      const home = new T.Vector3(...c.at);
      g.userData = { home, out: home.clone().normalize() };
      g.position.copy(home);
      root.add(g);
      return g;
    });

    /* 글자가 면에서 얼마나 나와 있는지 (0 = 칸 안에 숨음, 1 = 면에 붙음) */
    function setLetter(key, k) {
      const L = letters[key], d = -0.06 + 0.064 * k;
      if (L.face === 'F') L.mesh.position.set(0, 0, 0.5 + d);
      else L.mesh.position.set(-0.5 - d, 0, 0);
      L.mesh.visible = k > 0.001;
    }
    ORDER.forEach(k => setLetter(k, 1));

    /* 1 = 로고처럼 그림자 없는 평면 실루엣, 0 = 조명이 닿는 입체 */
    function setFlat(f) {
      faceMat.emissiveIntensity = f;
      edgeMat.opacity = 1 - f;
      edgeMat.visible = f < 0.999;
    }
    setFlat(0);

    // 와이어프레임(외곽선만) 복제 — 02에서 사용
    function ghost() {
      const gg = new T.Group();
      const m = new T.LineBasicMaterial({ color: C.ghost, transparent: true, opacity: 0 });
      CUBES.forEach(c => { const l = new T.LineSegments(edgeGeo, m); l.position.set(...c.at); gg.add(l); });
      gg.userData.mat = m;
      return gg;
    }

    return { root, cubes, ghost, setLetter, setFlat, order: ORDER };
  }

  /* 무대: 렌더러 + 정사영(Orthographic) 카메라 + 절제된 조명 */
  function createStage(canvas, viewHeight, opts = {}) {
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: !!opts.transparent });
    renderer.setClearColor(C.bg, opts.transparent ? 0 : 1);
    renderer.outputEncoding = T.sRGBEncoding;
    const scene = new T.Scene();
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    cam.position.set(0, 0, 20); cam.lookAt(0, 0, 0);

    scene.add(new T.AmbientLight(0xffffff, 0.5));
    const key = new T.DirectionalLight(0xffffff, 0.8); key.position.set(0.5, 1, 0.75); scene.add(key);
    const fill = new T.DirectionalLight(0xffffff, 0.2); fill.position.set(-1, -0.3, 0.3); scene.add(fill);

    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      const a = w / h, vh = Math.max(viewHeight, (opts.minWidth || 0) / a) / 2;   // 세로 화면에서도 잘리지 않게
      cam.left = -vh * a; cam.right = vh * a; cam.top = vh; cam.bottom = -vh;
      cam.updateProjectionMatrix();
    }
    resize();
    return { renderer, scene, cam, resize, render: () => renderer.render(scene, cam), dispose: () => { renderer.dispose(); renderer.forceContextLoss(); } };
  }

  /* 움직임 도구 */
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // 부드러운 가속·감속
  const clamp01 = t => Math.max(0, Math.min(1, t));
  const seg = (t, a, b) => ease(clamp01((t - a) / (b - a)));                     // a~b 구간 진행도
  const q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'XYZ'));
  const ISO = Math.atan(1 / Math.SQRT2);
  const VIEW = {
    LOGO: q(ISO, Math.PI / 4, 0),            // 로고와 같은 각도
    FRONT: q(0, 0, 0),                       // 정면: H·N·E 면
    SIDE: q(0, Math.PI / 2, 0),              // 왼쪽 면: Y·E 면
    TOP: q(Math.PI / 2, 0, 0),               // 위
    BACK: q(-ISO, Math.PI * 1.25, 0),        // 뒤 아래
    TILT: q(-0.45, -0.8, 0.2)          // 비스듬히 아래에서
  };
  // 키프레임 [[초, 쿼터니언], ...] 사이를 부드럽게 보간
  function orient(target, keys, t) {
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, a] = keys[i], [t1, b] = keys[i + 1];
      if (t >= t0 && t <= t1) { target.copy(a).slerp(b, ease((t - t0) / (t1 - t0))); return; }
    }
    target.copy(keys[keys.length - 1][1]);
  }

  window.YHNEE3D = { createShape, createStage, ease, seg, clamp01, VIEW, orient, q };
})();
