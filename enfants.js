/* ===== Les enfants du village : ils jouent devant les maisons, tout au fond du décor (boules de neige, cache-cache, petits bonds dans la neige) ===== */
(function () {
  const h = (a, b) => a + Math.random() * (b - a), borne = (x, a, b) => Math.min(b, Math.max(a, x)), lisse = (a, b, x) => { const u = borne((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // dans l'image du décor : où sont ses pattes (x, y), sa taille, la pente du sol ; loin : sa part du glissement du lointain ; feu : la lumière des fenêtres, la nuit
  const LIEUX = {
    lapin: { x: 796, y: 635.5, t: 46, pente: -.38, loin: .60, feu: .15 },
    filou: { x: 376, y: 672.5, t: 22, pente: .38, loin: .56, feu: .25 },
    praline: { x: 322, y: 706.5, t: 28, pente: .12, loin: .53, feu: .5 },
    piquou: { x: 246, y: 775, t: 58, pente: .05, loin: .44, feu: .75 },
    flocon: { x: 179, y: 811.7, t: 68, pente: .08, loin: .37, feu: .3 } };
  const SAUT = .35; // un saut reste tout petit : leurs pattes ne quittent presque pas la neige
  const NOTES = { lapin: [784, 1047], filou: [698, 880], praline: [880, 1175], piquou: [587, 740], flocon: [659, 831] };
  let J = null, gl = null, pr = null, tampon = null, tx = null, der = 0, prets = false, demande = false, maGen = 0, enClasse = false, force = null; const E = {}, balles = [], poufs = [];

  // ---------- chacun son mouvement ----------
  const anim = (e) => J[e.id].a[e.nom];
  function joue(e, nom, vit = 1) { if (!J[e.id].a[nom]) return 0; if (e.nom === nom && anim(e).b) { e.vit = vit; return 0; } e.nom = nom; e.ta = 0; e.vit = vit; return anim(e).d / vit; }
  function va(e, dx, duree, nom, vit) { e.sens = dx >= e.dx ? 1 : -1; e.route = { a: e.dx, b: dx, t: 0, d: duree }; joue(e, nom, vit); return duree; }
  function salue(e) { e.sens = 1; e.cache = Math.min(e.cache, 0); e.but = 0; e.salut = joue(e, "coucou", 1.15); if (e.route) e.dx = e.route.a + (e.route.b - e.route.a) * Math.min(1, e.route.t / e.route.d); e.route = null; }
  function lancer(a, b, rate) { // la boule part de sa patte et arrive sur son copain (ou juste devant)
    const s = b.x > a.x ? 1 : -1, ete = saison() === "ete"; balles.push({ x0: a.x + s * a.t * .34, y0: a.y - a.t * .86, x1: rate ? b.x - s * b.t * .75 : b.x - s * b.t * .2, y1: rate ? b.y + b.t * .02 : b.y - b.t * .5, r0: a.t * (ete ? .115 : .085), r1: b.t * (ete ? .115 : .085), t: 0, d: .72, haut: 20, loin: (a.loin + b.loin) / 2, feu: b.feu, ete });
  }
  const saison = () => { try { return decorVivant.etat().saison; } catch { return "hiver"; } };

  // ---------- les trois jeux (chaque « yield » : combien de secondes on attend) ----------
  function* boulesDeNeige() { // Flocon et Piquou
    const f = E.flocon, p = E.piquou; let n = 0; yield h(.6, 2);
    for (;;) {
      const [a, b] = Math.random() < .5 ? [f, p] : [p, f], rate = saison() === "hiver" && Math.random() < .28; joue(a, "lance", 2.5); yield .62; lancer(a, b, rate); yield .74;
      if (rate) { joue(b, "rit", 1.25); yield h(1.5, 2.1); } else { joue(b, Math.random() < .55 ? "content" : "rit", 1.35); yield .55; joue(a, "rit", 1.2); yield h(1.5, 2.3); }
      if (++n % 5 === 0) { yield .3; salue(f); salue(p); yield 2.6; }
      yield h(.3, 1.6);
    }
  }
  function* cacheCache() { // Praline cherche Filou, caché derrière la butte de neige
    const q = E.praline, f = E.filou; f.cache = f.but = 1; yield h(.8, 2);
    for (;;) {
      for (let i = 1 + Math.floor(h(0, 2.4)); i > 0; i--) { let x = h(-22, 20); if (Math.abs(x - q.dx) < 8) x = q.dx > 0 ? q.dx - 14 : q.dx + 14; yield va(q, x, Math.abs(x - q.dx) / (q.t * .36), "marche", 1.3); joue(q, "repos"); yield h(.5, 1.2); }
      f.but = 0; joue(f, "coucou", 1.1); yield h(.8, 1.2); q.sens = 1; joue(q, "vu", 1.5); yield 1.05; joue(f, "rit", 1.1); yield .8; joue(q, Math.random() < .6 ? "content" : "rit", 1.2); yield h(1.4, 2.1);
      if (Math.random() < .3) { salue(q); salue(f); yield 2.6; }
      f.but = 1; joue(f, "repos"); yield h(1, 2.6);
    }
  }
  function* bonds() { // Lapinouchou, sur la pente
    const e = E.lapin; yield h(.4, 1.5);
    for (;;) {
      let x = h(-24, 28); if (Math.abs(x - e.dx) < 12) x = e.dx > 2 ? e.dx - 22 : e.dx + 22; const n = Math.max(2, Math.round(Math.abs(x - e.dx) / (e.t * .18))), v = 1.3, d = n * J.lapin.a.bonds.d / v; e.ta = 0; yield va(e, x, d, "bonds", v);
      e.sens = 1; joue(e, "repos"); yield h(.6, 1.8); const r = Math.random(); if (r < .3) { yield joue(e, "coucou", 1.1); } else if (r < .55) { yield joue(e, "rit", 1.1); } else if (r < .75) { yield joue(e, "content", 1.2); } yield h(.3, 1.4);
    }
  }
  let jeux = [];
  function installer() {
    for (const [id, l] of Object.entries(LIEUX)) E[id] = Object.assign({ id, dx: 0, sens: 1, nom: "repos", ta: h(0, 3), vit: 1, route: null, cache: 0, but: 0, salut: 0, vu: 0 }, l);
    jeux = [[boulesDeNeige(), [E.flocon, E.piquou]], [cacheCache(), [E.praline, E.filou]], [bonds(), [E.lapin]]].map(([g, qui]) => ({ g, qui, reste: 0 }));
  }
  function dehors(e) { // dans la journée ; le soir, ils rentrent dormir. Lapinouchou ne peut pas être à deux endroits
    if (force !== null) return force; if (enClasse) return false; const heure = window.quand ? quand().h : new Date().getHours(); if (heure < 8 || heure >= 19.5) return false;
    if (e.id === "lapin" && window.histoireLapin && histoireLapin.enCours()) { e.absent = 9; return false; } return !(e.absent > 0);
  }
  function maj(dt) {
    for (const j of jeux) { if (j.qui.some((e) => e.salut > 0)) continue; j.reste -= dt; for (let i = 0; j.reste <= 0 && i < 20; i++) j.reste += j.g.next().value || .05; }
    for (const e of Object.values(E)) {
      if (e.absent > 0) e.absent -= dt; e.vu = borne(e.vu + (dehors(e) ? dt : -dt) / 1.4, 0, 1); e.ta += dt * e.vit; if (e.salut > 0 && (e.salut -= dt) <= 0) joue(e, "repos");
      if (!anim(e).b && e.ta >= anim(e).d) joue(e, "repos");
      if (e.route) { const r = e.route; r.t += dt; const u = Math.min(1, r.t / r.d); e.dx = r.a + (r.b - r.a) * u; if (u >= 1) e.route = null; }
      e.cache += borne(e.but - e.cache, -dt / .32, dt / .26);
    }
    for (let i = balles.length - 1; i >= 0; i--) { const b = balles[i]; b.t += dt / b.d; if (b.t >= 1) { balles.splice(i, 1); if (!b.ete) poufs.push({ x: b.x1, y: b.y1, r: b.r1 * 3.2, t: 0, loin: b.loin, feu: b.feu }); } }
    for (let i = poufs.length - 1; i >= 0; i--) { poufs[i].t += dt / .5; if (poufs[i].t >= 1) poufs.splice(i, 1); }
  }

  // ---------- le dessin, dans l'image du décor (juste avant les flocons) ----------
  const VS = "attribute vec4 a;attribute vec4 b;uniform vec2 s;varying vec2 v;varying vec3 k;void main(){v=a.zw;k=b.xyz;gl_Position=vec4(a.x/s.x*2.-1.,1.-a.y/s.y*2.,0.,1.);}";
  const FS = "precision mediump float;varying vec2 v;varying vec3 k;uniform sampler2D T;uniform float n,c;void main(){vec4 o=texture2D(T,v);vec3 q=o.rgb*mix(vec3(1.),mix(vec3(.40,.47,.80),vec3(.98,.70,.50),k.y),n);q=mix(q,q*vec3(1.12,.90,.86),c*.75);gl_FragColor=vec4(q,o.a)*(k.x*smoothstep(0.,1.,k.z));}";
  let N = 0, D = null;
  function carre(c, x, y, l, t, m, alpha, feu, bas) { // c : la case dans l'image des enfants ; bas(x, y) : 1 au-dessus de la neige, 0 dessous
    if (alpha <= .01 || N > 60) return; const [u, w, a, b] = c, X = [x, x + l], Y = [y, y + t], U = m ? [(u + a) / 2048, u / 2048] : [u / 2048, (u + a) / 2048], V = [w / 1024, (w + b) / 1024]; let i = N++ * 48; for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { D[i++] = X[p]; D[i++] = Y[q]; D[i++] = U[p]; D[i++] = V[q]; D[i++] = alpha; D[i++] = feu; D[i++] = bas ? bas(X[p], Y[q]) : 1; D[i++] = 0; }
  }
  function peindre(g, o) { // o : ce que le décor sait (place de l'image, glissement, nuit, crépuscule, temps)
    if (o.gen !== maGen) { maGen = o.gen; prets = demande = false; } if (!prets) { if (!demande) charger(g); return; } const dt = borne(o.t - der, 0, .1); der = o.t; maj(dt); N = 0; const { R, glisse, dpr } = o, k = R.k * dpr, X = (x, l) => (R.x + (x - glisse[0] * l) * R.k) * dpr, Y = (y, l) => (R.y + (y - glisse[1] * l) * R.k) * dpr, P = J._;
    for (const e of Object.values(E)) {
      if (e.vu <= .01) continue; const x = e.x + e.dx, y = e.y + e.dx * e.pente, sx = X(x, e.loin), sy = Y(y, e.loin), A = anim(e), f = A.b ? Math.floor(e.ta / A.d * A.f.length) % A.f.length : Math.min(A.f.length - 1, Math.round(e.ta / A.d * (A.f.length - 1))), c = A.f[f], s = e.t / J[e.id].h * k, air = Math.max(0, c[5] - c[3]), H = e.t * k;
      const leve = air * s * SAUT, om = P.ombre, ol = H * .84 * (1 - leve / H * 1.5), oh = H * .23; if (e.cache < .5) carre(om, sx - ol / 2, sy + H * .012 - oh / 2, ol, oh, false, e.vu * (1 - e.cache * 2) * (1 - o.nuit * .35), 0);
      const g0 = x === 0 ? 0 : e.sens < 0 ? c[2] - c[4] : c[4], bas = e.cache * H * 1.12, sol = sy + H * .035, fondu = Math.max(1.6 * dpr / 2, H * .05); carre(c, sx - g0 * s, sy - (c[5] - air * (1 - SAUT)) * s + bas, c[2] * s, c[3] * s, e.sens < 0, e.vu, e.feu, (px, py) => (sol + (px - sx) * e.pente - py) / fondu + .5);
      e.ecran = [sx / dpr, (sy - H * .5 + bas) / dpr, H / dpr];
    }
    for (const b of balles) { const u = b.t, r = (b.r0 + (b.r1 - b.r0) * u) * k, vu = Math.min(E.flocon.vu, E.piquou.vu); carre(b.ete ? P.ballon : P.boule, X(b.x0 + (b.x1 - b.x0) * u, b.loin) - r, Y(b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * b.haut, b.loin) - r, r * 2, r * 2, false, vu, b.feu * .5); }
    for (const p of poufs) { const r = p.r * (.45 + .75 * Math.sqrt(p.t)) * k; carre(P.pouf, X(p.x, p.loin) - r, Y(p.y - 2 * p.t, p.loin) - r, r * 2, r * 2, false, Math.pow(1 - p.t, 1.2) * Math.min(E.flocon.vu, E.piquou.vu), p.feu * .5); }
    if (!N) return; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(pr.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tx); g.uniform1i(pr.u.T, 0); g.uniform2f(pr.u.s, o.W * dpr, o.H * dpr); g.uniform1f(pr.u.n, o.nuit); g.uniform1f(pr.u.c, o.soir);
    g.bindBuffer(g.ARRAY_BUFFER, tampon); g.bufferData(g.ARRAY_BUFFER, D.subarray(0, N * 48), g.DYNAMIC_DRAW); for (const [l, d] of [[pr.a, 0], [pr.b, 16]]) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, d); } g.drawArrays(g.TRIANGLES, 0, N * 6);
  }
  async function charger(g) {
    demande = true; gl = g; const o0 = maGen;
    try {
      const [j, i] = await Promise.all([fetch("decor/enfants.json?v=1").then((r) => r.json()), new Promise((ok, non) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => non(new Error("enfants.webp")); m.src = "decor/enfants.webp?v=1"; })]); if (gl.isContextLost()) return; J = j;
      const p = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("enfants : " + gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("enfants : " + gl.getProgramInfoLog(p));
      pr = { p, a: gl.getAttribLocation(p, "a"), b: gl.getAttribLocation(p, "b"), u: { T: gl.getUniformLocation(p, "T"), s: gl.getUniformLocation(p, "s"), n: gl.getUniformLocation(p, "n"), c: gl.getUniformLocation(p, "c") } }; tampon = gl.createBuffer(); D = new Float32Array(61 * 48);
      tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      if (!E.flocon) installer(); if (o0 === maGen) prets = true;
    } catch (e) { console.warn("enfants : " + e); }
  }

  // ---------- Aaron en touche un : il lui fait coucou ----------
  function pip(id) { try { if (!ctxAudio) return; const [a, b] = NOTES[id]; [a, b, a].forEach((f, i) => { const o = ctxAudio.createOscillator(), g = ctxAudio.createGain(), t = ctxAudio.currentTime + i * .1; o.type = "sine"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.12, t + .08); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.05, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .12); o.connect(g).connect(ctxAudio.destination); o.start(t); o.stop(t + .14); }); } catch {} }
  function touche(x, y) {
    if (!prets || !decorVivant.actif()) return null; let m = null, d0 = 1e9; for (const e of Object.values(E)) { if (e.vu < .5 || !e.ecran) continue; const d = Math.hypot(x - e.ecran[0], y - e.ecran[1]); if (d < Math.max(19, e.ecran[2] * .62) && d < d0) { m = e; d0 = d; } }
    if (!m) return null; salue(m); pip(m.id); return m.id;
  }
  addEventListener("pointerdown", (e) => { try { if (damesEnCours || videoEnCours) return; } catch {} const c = e.target; if (c.closest && c.closest("button,a,input,textarea,[role=button],#bulle,#atl-menu,.atl-barre")) return; touche(e.clientX, e.clientY); }, { passive: true });
  if (window.decorVivant && decorVivant.peintre) decorVivant.peintre(peindre);
  window.enfantsDecor = { classe: (oui) => { enClasse = !!oui; }, _: { enfants: () => E, touche, force: (v) => { force = v; }, prets: () => prets, balles: () => balles, poufs: () => poufs, maj, n: () => N, lieux: LIEUX } };
})();
