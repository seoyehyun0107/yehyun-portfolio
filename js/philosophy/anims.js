/* ============================================================
   YHNEE — Design Philosophy · 애니메이션 3개
   모두 shape.js 의 같은 도형(YHNEE 로고 입체)을 쓰고, 움직임만 다르다.
   각 컴포넌트: create(canvas) → { duration, still, update(t), render(), resize() }
   ============================================================ */
(function () {
  const K = window.YHNEE3D;
  const T = window.THREE;
  const { VIEW, orient, seg } = K;

  /* 01 · New Perspective — 새로운 시선 (8초)
     처음엔 로고처럼 납작한 평면 도형 → 그림자가 생기며 입체임이 드러나고
     정면 → 옆면 → 다시 로고 각도. 도형은 그대로, 시점만 바뀐다. */
  function perspective(canvas) {
    const st = K.createStage(canvas, 4.6);
    const s = K.createShape(); st.scene.add(s.root);
    const keys = [
      [0, VIEW.LOGO], [1.3, VIEW.LOGO],
      [2.8, VIEW.FRONT], [3.5, VIEW.FRONT],
      [4.9, VIEW.SIDE], [5.6, VIEW.SIDE],
      [7.2, VIEW.LOGO], [8, VIEW.LOGO]
    ];
    return {
      duration: 8, still: 3.3,
      update(t) {
        orient(s.root.quaternion, keys, t);
        s.setFlat(1 - seg(t, 0.9, 2.0) + seg(t, 6.6, 7.6));
      },
      render: st.render, resize: st.resize
    };
  }

  /* 02 · Exploration — 가능성의 탐구 (8초)
     같은 도형이 여러 축으로 돌며 방향을 탐색하고,
     정면·옆면·위에서 본 외곽선이 펼쳐졌다가 다시 하나로 모인다. */
  function exploration(canvas) {
    const st = K.createStage(canvas, 5.8);
    const s = K.createShape(); st.scene.add(s.root);
    const main = [
      [0, VIEW.LOGO], [2.2, VIEW.TILT], [4.6, VIEW.BACK], [6.6, VIEW.TOP], [8, VIEW.LOGO]
    ];
    const ghosts = [
      { view: VIEW.FRONT, to: new T.Vector3(-3.0, 0, 0), from: 1.2 },
      { view: VIEW.SIDE,  to: new T.Vector3( 3.0, 0, 0), from: 1.6 },
      { view: VIEW.TOP,   to: new T.Vector3( 0, 0, 0),   from: 2.0 }   // 가운데 겹침
    ].map(g => { const o = s.ghost(); st.scene.add(o); return Object.assign(g, { o }); });

    return {
      duration: 8, still: 4.4,
      update(t) {
        orient(s.root.quaternion, main, t);
        ghosts.forEach(g => {
          const out = seg(t, g.from, g.from + 1.8);     // 펼쳐짐
          const back = seg(t, 5.0, 6.8);                // 다시 모임
          const p = out * (1 - back);
          g.o.position.copy(g.to).multiplyScalar(p);
          g.o.quaternion.copy(s.root.quaternion).slerp(g.view, p);
          g.o.userData.mat.opacity = 0.55 * p;
        });
        const spread = seg(t, 1.2, 3.0) * (1 - seg(t, 5.0, 6.8));
        s.root.scale.setScalar(1 - 0.12 * spread);
      },
      render: st.render, resize: st.resize
    };
  }

  /* 03 · Experience — 더 나은 경험 (8초)
     흩어져 있던 네 칸이 하나로 모여 로고 각도에 자리 잡고,
     각 면에서 Y·H·N·E·E 가 차례로 떠올라 면과 하나가 된 뒤
     그림자가 걷히며 YHNEE 로고로 완성된다. 잠시 멈춘 뒤 반복. */
  function experience(canvas) {
    const st = K.createStage(canvas, 4.8);
    const s = K.createShape(); st.scene.add(s.root);
    const keys = [[0, VIEW.TILT], [0.6, VIEW.TILT], [3.4, VIEW.LOGO], [6.8, VIEW.LOGO], [8, VIEW.TILT]];
    const SPREAD = 0.75;
    return {
      duration: 8, still: 6.0,
      update(t) {
        orient(s.root.quaternion, keys, t);
        s.cubes.forEach((c, i) => {
          const k = i * 0.15;
          const join = seg(t, 0.4 + k, 2.4 + k) * (1 - seg(t, 7.0, 8.0));
          c.position.copy(c.userData.out).multiplyScalar(SPREAD * (1 - join)).add(c.userData.home);
        });
        s.order.forEach((key, i) => {
          const k = i * 0.22;
          s.setLetter(key, seg(t, 3.0 + k, 3.8 + k) * (1 - seg(t, 6.8, 7.4)));
        });
        s.setFlat(seg(t, 4.6, 5.4) * (1 - seg(t, 6.8, 7.4)));
      },
      render: st.render, resize: st.resize
    };
  }

  K.anims = { perspective, exploration, experience };
})();
