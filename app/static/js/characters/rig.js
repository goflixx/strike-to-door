// Shared rig for background characters. Load after three.min.js, before the other files.
window.TwinTrekExtras = (() => {
  const T = THREE, defs = {}, live = [], mats = {};
  const mat = (c, s = 8) => mats[c + s] || (mats[c + s] = new T.MeshPhongMaterial({ color: c, shininess: s }));
  const add = (p, g, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, s) => {
    const m = new T.Mesh(g, mat(c, s)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; p.add(m); return m;
  };
  const ball = (p, r, c, x, y, z, sx, sy, sz, s) => add(p, new T.SphereGeometry(r, 20, 14), c, x, y, z, sx, sy, sz, s);
  const joint = (p, x, y, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const bone = (p, a, b, len, c) => { add(p, new T.CylinderGeometry(a, b, len, 14), c, 0, -len / 2); ball(p, a, c, 0, 0); ball(p, b, c, 0, -len); };
  const lathe = (p, pts, c, sz) => add(p, new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), 24), c, 0, 0, 0, 1, 1, sz);

  function hairdo(h, o) {
    const c = o.hair, cap = (from, len, t0, t1) => add(h, new T.SphereGeometry(.124, 28, 18, from, len, t0, t1), c, 0, .006, -.006, .95, 1.16, 1.03, 30);
    cap(Math.PI, Math.PI, 0, 2.2);
    if (o.style !== 'bald') cap(0, 6.3, 0, .85).rotation.x = -.3;
    if (o.style === 'long') add(h, new T.CylinderGeometry(.11, .14, .27, 24, 1, true, 1.6, 3.1), c, 0, -.1, -.01).material.side = T.DoubleSide;
    if (o.style === 'bun') ball(h, .06, c, 0, .09, -.12);
    if (o.style === 'pony') { ball(h, .045, c, 0, .05, -.13); ball(h, .05, c, 0, -.05, -.16, .8, 2.1, .8); }
    if (o.style === 'curly') for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 1 - i / 32, r = Math.sqrt(1 - y * y), z = Math.sin(a) * r; if (z < .35 || y > .65) ball(h, .034, c, Math.cos(a) * r * .11, y * .13, z * .115); }
  }

  function face(h, o) {
    ball(h, .115, o.skin, 0, 0, 0, .92, 1.15, 1);
    const eyes = [];
    for (const d of [-1, 1]) {
      const e = joint(h, d * .038, .012, .1); eyes.push(e);
      ball(e, .017, '#f6f1ea', 0, 0, 0, 1.15, .75, .6, 60);
      ball(e, .0088, o.eye || '#4a2c18', 0, 0, .009, 1, 1, .5, 90);
      ball(e, .0042, '#0b0705', 0, 0, .0135);
      ball(e, .0018, '#ffffff', .003, .003, .0165);
      ball(h, .019, o.skin, d * .038, .025, .099, 1.2, .35, .6);
      ball(h, .02, o.brow || o.hair, d * .04, .042, .103, 1.25, .2, .4).rotation.z = -d * .12;
      ball(h, .025, o.skin, d * .108, -.005, 0, .45, 1.2, .85);
      if (o.glasses) add(h, new T.TorusGeometry(.026, .0028, 8, 24), '#2a2a2a', d * .039, .012, .118);
    }
    ball(h, .013, o.skin, 0, -.008, .108, .7, 2, .9);
    ball(h, .016, o.skin, 0, -.027, .114, 1.15, .8, .9);
    ball(h, .02, o.lip || '#a85a52', 0, -.057, .099, 1.2, .24, .55, 40);
    ball(h, .019, o.lip || '#b8675c', 0, -.066, .096, 1.1, .3, .55, 40);
    if (o.beard) ball(h, .07, o.hair, 0, -.092, .048, 1.15, .75, .85);
    if (o.glasses) add(h, new T.BoxGeometry(.028, .004, .004), '#2a2a2a', 0, .018, .119);
    if (o.old) for (const y of [.068, .082]) add(h, new T.BoxGeometry(.06, .0018, .003), '#a9765c', 0, y, .103 - (y - .068) * .5);
    hairdo(h, o);
    return eyes;
  }

  function human(o) {
    const g = new T.Group(), body = joint(g, 0, 0), top = joint(body, 0, .92);
    top.rotation.x = o.old ? .2 : 0;
    const w = o.female ? .88 : 1;
    lathe(top, [[0, -.02], [.15 * (o.female ? 1.04 : .95), 0], [.125 * w, .18], [.17 * w, .38], [.18 * w, .48], [.06, .57], [0, .58]], o.shirt, .68);
    if (o.female) for (const d of [-1, 1]) if (!o.child) ball(top, .06, o.shirt, d * .058, .36, .075, 1, .9, .75);
    add(top, new T.CylinderGeometry(.04, .048, .1, 14), o.skin, 0, .6);
    const head = joint(top, 0, .73); head.scale.setScalar(o.head || 1);
    const eyes = face(head, o);
    if (o.skirt) lathe(body, [[.24, .52], [.2, .72], [.15, .93]], o.skirt, .75).material.side = T.DoubleSide;
    const legs = [-1, 1].map(d => {
      const hip = joint(body, d * .082, .9); bone(hip, .078, .052, .42, o.skirt ? o.skin : o.pants);
      const knee = joint(hip, 0, -.42); bone(knee, .052, .036, .41, o.skirt || o.shorts ? o.skin : o.pants);
      ball(knee, .058, o.shoe, 0, -.43, .045, .95, .7, 1.95, 30);
      return { hip, knee };
    });
    const arms = [-1, 1].map(d => {
      const sh = joint(top, d * .2 * w, .46); sh.rotation.z = d * .09; bone(sh, .05, .036, .28, o.shirt);
      const el = joint(sh, 0, -.28); bone(el, .034, .024, .25, o.skin);
      ball(el, .032, o.skin, 0, -.28, 0, .65, 1.25, 1);
      for (let i = 0; i < 4; i++) bone(joint(el, 0, -.305, -.022 + i * .015), .0075, .006, .045, o.skin);
      bone(joint(el, -d * .012, -.27, .028), .009, .007, .04, o.skin);
      return { sh, el, d };
    });
    if (o.cane) add(g, new T.CylinderGeometry(.012, .012, .85, 8), '#5a3a20', .32, .43, .14);
    return { g, anim(p, a, t, hold) {
      legs.forEach((l, i) => { const q = p + i * Math.PI; l.hip.rotation.x = -Math.sin(q) * .48 * a; l.knee.rotation.x = .04 + Math.max(0, Math.cos(q)) * .95 * a; });
      arms.forEach((r, i) => {
        const held = hold === r.d, s = Math.sin(p + i * Math.PI);
        r.sh.rotation.x = held ? 0 : o.cane && r.d > 0 ? -.3 : s * .42 * a;
        r.sh.rotation.z = r.d * (held ? .32 : .09);
        r.el.rotation.x = held ? -.08 : -.15 - Math.max(0, -s) * .45 * a;
      });
      body.position.y = Math.abs(Math.cos(p)) * .025 * a;
      top.rotation.y = Math.sin(p) * .07 * a;
      top.scale.z = 1 + Math.sin(t * 2) * .015;
      head.rotation.y = Math.sin(t * .5) * .25 * (1 - a);
      const blink = t % 3.7 < .12 ? .1 : 1; eyes.forEach(e => e.scale.y = blink);
    } };
  }

  function pet(o) {
    const g = new T.Group(), body = joint(g, 0, 0), c = o.fur, cat = o.cat;
    ball(body, .17, c, 0, .4, 0, .85, .9, 1.7); ball(body, .15, o.belly, 0, .39, .17, .8, 1, .9);
    const head = joint(body, 0, .57, .29);
    ball(head, .12, c, 0, 0, 0, 1, .95, .95);
    ball(head, cat ? .045 : .065, o.belly, 0, -.035, cat ? .095 : .12, 1, .75, cat ? .8 : 1.35);
    ball(head, .018, cat ? '#d98088' : '#141010', 0, -.018, cat ? .135 : .208, 1, 1, 1, 60);
    for (const d of [-1, 1]) {
      ball(head, .022, cat ? '#8fae3a' : '#4a2a14', d * .047, .025, .097, 1, 1, .6, 90);
      ball(head, .012, '#090604', d * .047, .025, .11, cat ? .4 : 1, 1.2, .5);
      ball(head, .004, '#ffffff', d * .047 + .006, .033, .118);
      if (cat) { add(head, new T.ConeGeometry(.045, .09, 4), c, d * .068, .115, 0).rotation.z = -d * .25;
        for (const y of [-.03, -.048]) add(head, new T.BoxGeometry(.11, .0015, .0015), '#eeeeee', d * .08, y, .11).rotation.z = d * y * 4; }
      else ball(head, .055, o.ear, d * .11, .01, -.01, .45, 1.5, .85).rotation.z = d * .3;
    }
    const legs = [[-1, .19], [1, .19], [-1, -.19], [1, -.19]].map(([d, z]) => {
      const hip = joint(body, d * .085, .34, z); bone(hip, .05, .033, .15, c);
      const knee = joint(hip, 0, -.15); bone(knee, .032, .028, .15, c); ball(knee, .04, o.belly, 0, -.16, .02, 1, .65, 1.3);
      return { hip, knee };
    });
    let tip = joint(body, 0, .46, -.27); const tail = [];
    for (let i = 0; i < (cat ? 7 : 4); i++) { tail.push(tip); bone(tip, .032 - i * .002, .03 - i * .002, .075, c); tip = joint(tip, 0, -.075); }
    return { g, anim(p, a, t) {
      const off = cat ? [0, Math.PI, 4.71, 1.57] : [0, Math.PI, Math.PI, 0];
      legs.forEach((l, i) => { const q = p + off[i]; l.hip.rotation.x = -Math.sin(q) * .5 * a; l.knee.rotation.x = Math.max(0, Math.cos(q)) * .8 * a; });
      tail.forEach((s, i) => { s.rotation.x = i ? (cat ? .18 : .1) : (cat ? 2.3 : 2); s.rotation.z = Math.sin(t * (cat ? 2 : 9) - i * .6) * (cat ? .15 : .2); });
      body.position.y = Math.abs(Math.sin(p)) * .018 * a; head.rotation.y = Math.sin(t * .7) * .35 * (1 - a * .6); head.rotation.x = Math.sin(t * 1.3) * .05;
    } };
  }

  // spawn(name, scene, {x, y, z, range, speed, face}); range 0 = stands still
  function spawn(name, scene, at = {}) {
    const d = defs[name], root = new T.Group();
    const parts = (d.pair || [name]).map((n, i) => {
      const o = defs[n], r = o.pet ? pet(o) : human(o);
      r.g.scale.setScalar(o.size); if (d.pair) r.g.position.x = i ? .36 * o.size : -.36 * o.size;
      root.add(r.g); return { r, size: o.size, hold: d.pair ? (i ? -1 : 1) : 0 };
    });
    root.position.set(at.x || 0, at.y || 0, at.z || 0); scene.add(root);
    const c = { root, parts, x0: root.position.x, range: at.range || 0, speed: at.speed ?? d.speed ?? 1, face: at.face || 0, dir: 1, p: 0, t: Math.random() * 9 };
    live.push(c); return c;
  }
  // call once per frame with seconds since the last frame
  function update(dt) {
    for (const c of live) {
      const a = c.range ? 1 : 0; c.t += dt;
      if (a) { c.root.position.x += c.dir * c.speed * dt; const off = c.root.position.x - c.x0; if (Math.abs(off) > c.range) c.dir = -Math.sign(off); }
      c.root.rotation.y = a ? c.dir * Math.PI / 2 : c.face;
      c.p += a * c.speed * dt * 5 / c.parts[0].size;
      c.parts.forEach(q => q.r.anim(c.p, a, c.t, q.hold));
    }
  }
  const clear = () => { live.forEach(c => c.root.parent && c.root.parent.remove(c.root)); live.length = 0; };
  return { define: (n, o) => defs[n] = o, spawn, update, clear, names: () => Object.keys(defs) };
})();
