// ===== Le jeu des échelles de la montagne magique : 100 cases, échelles en bois, toboggans de glace, 2 à 4 joueurs =====
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const SAUTS = window.ECHELLES = /*TRACE*/{ 8: 27, 12: 48, 16: 25, 22: 43, 31: 49, 44: 65, 54: 92, 62: 99, 76: 97, 20: 4, 45: 18, 47: 26, 63: 21, 66: 55, 71: 51, 80: 41, 93: 74 };
const FIN = 100, H = 1.5, LARG = 10, HAUT = 10 * 1536 / 864, BAS = .55, T_DE = .62;
const ORDRE = ["a", "m", "c", "d"], TEINTE = { a: 0x2b72d6, m: 0xe5393b, c: 0x2fa84f, d: 0xf2b705 };
const $e = (id) => document.getElementById(id), pause = (ms) => new Promise((r) => setTimeout(r, ms));
const alea = (a, b) => a + Math.random() * (b - a), hasard = (l) => l[Math.floor(Math.random() * l.length)];

// ---------- la page du jeu ----------
document.head.insertAdjacentHTML("beforeend", `<style>
#ech-jeu{position:fixed;inset:0;z-index:45;background:linear-gradient(#141b4d,#33539c)}#ech-jeu[hidden]{display:none}
#ech-c{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#ech-haut{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 8px);z-index:2;height:42px}
#ech-fermer{position:absolute;right:12px;width:42px;height:42px;border:none;border-radius:50%;background:rgba(255,255,255,.92);font-size:20px;color:#555;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#ech-info{position:absolute;left:84px;right:64px;top:2px;text-align:center;background:rgba(255,255,255,.92);border-radius:14px;padding:7px 6px;font-size:16px;color:#2b4a6f;white-space:nowrap;overflow:hidden}
#ech-info b{background:#ffe08a;border-radius:8px;padding:1px 4px}
#ech-bulle{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 58px);width:min(90vw,440px);box-sizing:border-box;background:#fff;border-radius:20px;padding:10px 16px;z-index:2;font-size:18px;line-height:1.3;color:#3b2b1b;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.2)}
#ech-de{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 22px);z-index:2;min-width:230px;padding:16px 22px;border:none;border-radius:40px;background:#f0a300;color:#fff;font-size:21px;font-weight:bold;font-family:inherit;box-shadow:0 6px 0 #b37400}
#ech-de:disabled{opacity:.55}#ech-vue{position:absolute;right:14px;bottom:calc(env(safe-area-inset-bottom) + 100px);z-index:2;width:52px;height:52px;border-radius:50%;border:0;background:rgba(255,255,255,.92);font-size:24px;box-shadow:0 2px 8px rgba(0,0,0,.25)}
#echelles,#oie{position:fixed;border-radius:50%;border:4px solid #fff;font-size:28px;padding:0;background:radial-gradient(circle at 35% 30%,#cfe6ff,#5b8fe0);box-shadow:0 5px 0 #36609f}</style>`);
document.body.insertAdjacentHTML("beforeend", `<div id="ech-jeu" hidden><canvas id="ech-c"></canvas><div id="ech-haut"><button class="plus4" id="ech-qui" aria-label="Choisir les joueurs">👥 +</button><span id="ech-info"></span><button id="ech-fermer" aria-label="Fermer le jeu des échelles">✕</button></div>
<div id="ech-bulle"></div><button id="ech-vue" aria-label="Voir tout le plateau">🔍</button><button id="ech-de">🎲 Lance le dé !</button></div>`);

let rd = null, sc, cam, horloge, pions = {}, de, mixer, clips = {}, neige, feu = null, glisses = {};
let ouvert = false, occupe = false, S = null, camCible = null, regardCible = new THREE.Vector3(), regard = new THREE.Vector3(), loin = false, desForces = [], partie = 0;

// ---------- les cases : 1 en bas à gauche, on monte en zigzag jusqu'à 100 ----------
function place(n) {
  if (n <= 0) return new THREE.Vector3(-4.5, 0, HAUT / 2 - BAS + .15);
  const r = Math.floor((n - 1) / 10), c = (n - 1) % 10;
  return new THREE.Vector3((r % 2 ? 9 - c : c) + .5 - LARG / 2, 0, HAUT / 2 - BAS - (r + .5) * H);
}
const joueurs = () => ["a", "m"].concat((S.autres || []).map((_, i) => ["c", "d"][i]));
function placePion(q, n) {
  const l = joueurs(), i = l.indexOf(q), p = place(n), memes = l.filter((x) => S.pos[x] === n || x === q);
  if (n <= 0) p.x += i * .85;
  else if (memes.length > 1) { const D = [[-.22, .2], [.22, -.2], [.22, .3], [-.22, -.35]][i]; p.x += D[0]; p.z += D[1]; }
  p.y = .06; return p;
}

function plateau() {
  const W = 1800, k = W / LARG, cv = document.createElement("canvas"); cv.width = W; cv.height = Math.round(HAUT * k); const x = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const img = new Image(); img.onload = () => {
    x.drawImage(img, 0, 0, cv.width, cv.height);
    for (let n = 1; n <= FIN; n++) {
      const p = place(n), cx = (p.x + LARG / 2) * k, cy = (p.z + HAUT / 2) * k, w = .94 * k, h = (H - .06) * k;
      const r = Math.floor((n - 1) / 10), c = (n - 1) % 10, monte = SAUTS[n] > n, descend = SAUTS[n] < n;
      x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, 26);
      x.fillStyle = n === FIN ? "rgba(255,205,60,.75)" : monte ? "rgba(255,214,140,.6)" : descend ? "rgba(120,205,255,.6)" : (r + c) % 2 ? "rgba(255,255,255,.42)" : "rgba(190,215,250,.42)"; x.fill();
      x.lineWidth = 5; x.strokeStyle = "rgba(255,255,255,.85)"; x.stroke();
      x.font = "900 56px system-ui,-apple-system,sans-serif"; x.textAlign = "left"; x.textBaseline = "top"; x.lineJoin = "round";
      x.lineWidth = 12; x.strokeStyle = "#fff"; x.strokeText(String(n), cx - w / 2 + 14, cy - h / 2 + 14); x.fillStyle = n === FIN ? "#b3470a" : "#1f3f7a"; x.fillText(String(n), cx - w / 2 + 14, cy - h / 2 + 14);
      if (n === FIN) { x.font = "80px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("⭐", cx, cy + 50); }
    }
    tex.needsUpdate = true;
  };
  img.src = "echelles/fond.jpg?v=1";
  const m = new THREE.Mesh(new THREE.PlaneGeometry(LARG, HAUT), new THREE.MeshBasicMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; sc.add(m);
}
function echelle(a, b) {
  const bois = new THREE.MeshStandardMaterial({ color: 0xb8722c, roughness: .7 }), clair = new THREE.MeshStandardMaterial({ color: 0xe0a050, roughness: .7 });
  const p = place(a), q = place(b), d = q.clone().sub(p), L = d.length() - .25, g = new THREE.Group();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, L, 10), bois); m.position.x = s * .19; g.add(m); }
  const N = Math.round(L / .33); for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .4, 8), clair); m.rotation.z = Math.PI / 2; m.position.y = (i + .5) / N * L - L / 2; g.add(m); }
  g.position.copy(p).lerp(q, .5); g.position.y = .13; g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); sc.add(g);
}
function toboggan(a, b) {
  const p = place(a), q = place(b), d = q.clone().sub(p), n = new THREE.Vector3(-d.z, 0, d.x).normalize(), pts = [];
  const vagues = Math.max(1, Math.round(d.length() / 3)); // une petite courbe tous les deux rangs
  for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(p.clone().addScaledVector(d, u).addScaledVector(n, Math.sin(u * Math.PI * 2 * vagues / 2) * .22)); }
  const c = new THREE.CatmullRomCurve3(pts), P = [], I = [], div = 60, bords = [[], []]; glisses[a] = c;
  for (let i = 0; i <= div; i++) {
    const o = c.getPoint(i / div), t = c.getTangent(i / div), k = new THREE.Vector3(-t.z, 0, t.x);
    [-1, 1].forEach((s, j) => { const e = o.clone().addScaledVector(k, s * .23); P.push(e.x, .09, e.z); bords[j].push(new THREE.Vector3(e.x, .13, e.z)); });
    if (i) { const v = i * 2; I.push(v - 2, v - 1, v, v, v - 1, v + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  sc.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x4fc3f7, roughness: .15, metalness: .1, side: THREE.DoubleSide, emissive: 0x1279b8, emissiveIntensity: .35 })));
  const blanc = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 });
  for (const b2 of bords) sc.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b2), 50, .055, 8), blanc));
}
async function construire() {
  const { faceDe, poser } = window.outils3D;
  rd = new THREE.WebGLRenderer({ canvas: $e("ech-c"), antialias: true, alpha: true }); rd.setPixelRatio(Math.min(devicePixelRatio, 2)); rd.outputColorSpace = THREE.SRGBColorSpace;
  sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(38, 1, .1, 200);
  sc.add(new THREE.HemisphereLight(0xffffff, 0xb8c8e0, 2.1)); const sol = new THREE.DirectionalLight(0xffffff, 1.6); sol.position.set(4, 10, 6); sc.add(sol);
  plateau(); for (const [a, b] of Object.entries(SAUTS)) (b > a ? echelle : toboggan)(+a, b);
  de = new THREE.Mesh(new THREE.BoxGeometry(T_DE, T_DE, T_DE), [3, 4, 1, 6, 2, 5].map((v) => new THREE.MeshStandardMaterial({ map: faceDe(v), roughness: .35 }))); de.visible = false; sc.add(de);
  const N = 200, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) pos.set([alea(-7, 7), alea(0, 12), alea(-10, 10)], i * 3);
  const gN = new THREE.BufferGeometry(); gN.setAttribute("position", new THREE.BufferAttribute(pos, 3)); neige = new THREE.Points(gN, new THREE.PointsMaterial({ color: 0xffffff, size: .08, transparent: true, opacity: .85 })); sc.add(neige);
  const ch = new GLTFLoader(), [d, m, l, b] = await Promise.all(["modeles/dino.glb?v=1", "modeles/marmotte_pion.glb?v=1", "modeles/lutin.glb?v=1", "modeles/bonhomme.glb?v=1"].map((u) => ch.loadAsync(u)));
  mixer = new THREE.AnimationMixer(d.scene); for (const c of d.animations) clips[c.name] = mixer.clipAction(c);
  for (const [q, o, h] of [["a", d, .95], ["m", m, 1.05], ["c", l, 1.55], ["d", b, 1.1]]) {
    const g = poser(o.scene, h), socle = new THREE.Mesh(new THREE.CylinderGeometry(.33, .37, .08, 28), new THREE.MeshStandardMaterial({ color: TEINTE[q], roughness: .5 })); socle.position.y = .04;
    g.children[0].position.y += .08; g.add(socle); pions[q] = g; g.visible = false; sc.add(g);
  }
  anim("dog_idle1"); addEventListener("resize", taille); if (window.ResizeObserver) new ResizeObserver(taille).observe(rd.domElement);
}
function anim(nom) { for (const [n, a] of Object.entries(clips)) if (n === nom) a.reset().fadeIn(.2).play(); else if (a.isRunning()) a.fadeOut(.2); }
function taille() { if (!rd) return; const cv = rd.domElement, w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } // la vraie taille du dessin à l'écran
function vueGenerale() { const v = Math.tan(THREE.MathUtils.degToRad(19)), d = Math.max((LARG / 2 + .48) / (v * cam.aspect), (HAUT / 2 + .5) / v); camCible = new THREE.Vector3(0, d * .985, d * .17); regardCible.set(0, 0, .1); }
function vuePion(q) { const p = pions[q].position; const x = p.x * .8; camCible = new THREE.Vector3(x, 8.8, p.z + 5.2); regardCible.set(x, 0, p.z - .3); }
function boucle() {
  if (!ouvert) return; requestAnimationFrame(boucle);
  const dt = Math.min(horloge.getDelta(), .05), k = 1 - Math.exp(-dt * 3.2);
  if (camCible) { cam.position.lerp(camCible, k); regard.lerp(regardCible, k); cam.lookAt(regard); }
  mixer.update(dt);
  const p = neige.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * .7; if (y < 0) y = 12; p.setY(i, y); } p.needsUpdate = true;
  if (feu) { feu.t += dt; const q = feu.o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { feu.v[i * 3 + 1] -= dt * 4; for (let a = 0; a < 3; a++) q.array[i * 3 + a] += feu.v[i * 3 + a] * dt; } q.needsUpdate = true; if (feu.t > 4) { sc.remove(feu.o); feu = null; } }
  rd.render(sc, cam);
}
function feuArtifice() {
  const N = 260, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), v = new Float32Array(N * 3), C = [[1, .3, .3], [1, .8, .2], [.3, .7, 1], [.4, .9, .4], [1, .5, .9]], c = place(FIN);
  for (let i = 0; i < N; i++) { pos.set([c.x, .5, c.z], i * 3); col.set(C[i % 5], i * 3); v.set([alea(-3, 3), alea(3, 7), alea(-3, 3)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ size: .16, vertexColors: true })); sc.add(o); feu = { o, v, t: 0 };
}

// ---------- le dé : il roule près du pion et s'arrête bien droit ----------
const NORMALE = { 3: [1, 0, 0], 4: [-1, 0, 0], 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1] };
async function lancer(q) {
  const v = desForces.length ? desForces.shift() : 1 + Math.floor(Math.random() * 6), c = pions[q].position, sol = .16 + T_DE / 2, borne = THREE.MathUtils.clamp;
  const cote = c.x > 1.5 ? -1 : c.x < -1.5 ? 1 : Math.random() < .5 ? -1 : 1;
  const fin3 = new THREE.Vector3(borne(c.x + cote * alea(1.1, 2), -4.4, 4.4), sol, borne(c.z + alea(-.9, 1), -7, 8)), dir = new THREE.Vector3(cote * alea(.3, 1), 0, alea(-1, 1)).normalize(), depart = fin3.clone().addScaledVector(dir, alea(2.4, 3.8));
  const h = alea(1.6, 3), reb = 2 + Math.floor(Math.random() * 2), D = alea(1400, 2000), axe = new THREE.Vector3(0, 1, 0).cross(dir.clone().negate()).normalize(), tours = Math.floor(alea(4, 8)) * Math.PI / 2 + Math.PI * 2, piv = alea(-1.2, 1.2);
  const droit = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(...NORMALE[v]), new THREE.Vector3(0, 1, 0)), Q = (x, a) => new THREE.Quaternion().setFromAxisAngle(x, a), Y = new THREE.Vector3(0, 1, 0);
  de.visible = true; const t0 = performance.now();
  await new Promise((ok) => (function f() {
    const u = Math.min(1, (performance.now() - t0) / D), e = 1 - Math.pow(1 - u, 3);
    de.position.lerpVectors(depart, fin3, e); de.position.y = sol + h * Math.pow(1 - u, 2.2) * Math.abs(Math.cos(u * Math.PI * (reb + .5)));
    de.quaternion.copy(Q(axe, (1 - e) * tours)).multiply(Q(Y, (1 - e) * piv)).multiply(droit);
    camCible = de.position.clone().add(new THREE.Vector3(0, 4.8, 3.6)); regardCible.copy(de.position); if (u < 1) requestAnimationFrame(f); else ok();
  })());
  camCible = fin3.clone().add(new THREE.Vector3(0, 3.2, 1.2)); regardCible.copy(fin3); await pause(1200); return v;
}

// ---------- les déplacements ----------
function suivre(o, f, D, h) { return new Promise((ok) => { const t0 = performance.now(); (function g() { const u = Math.min(1, (performance.now() - t0) / D), p = f(u); o.position.set(p.x, .06 + Math.sin(u * Math.PI) * h, p.z); if (u < 1) requestAnimationFrame(g); else ok(); })(); }); }
async function versCase(q, n, D = 250, h = .32) { const a = pions[q].position.clone(), b = place(n); pions[q].rotation.y = Math.atan2(b.x - a.x, b.z - a.z); await suivre(pions[q], (u) => a.clone().lerp(b, u), D, h); S.pos[q] = n; }
async function avancer(q, cible) {
  if (q === "a") anim("dog_run"); const pas = cible > S.pos[q] ? 1 : -1;
  while (S.pos[q] !== cible) { await versCase(q, S.pos[q] + pas); vuePion(q); }
  if (q === "a") anim("dog_idle1"); pions[q].rotation.y = 0;
}
function ranger() { for (const q of ORDRE) { const la = joueurs().includes(q); pions[q].visible = la; if (la) { pions[q].position.copy(placePion(q, S.pos[q])); pions[q].rotation.y = 0; } } }

// ---------- la voix ----------
async function dit(t) { if (!ouvert) return; $e("ech-bulle").textContent = t; try { await jouer(null, t); } catch {} }
const prenom = (q) => q === "a" ? "Aaron" : q === "m" ? "Marmotte" : S.autres[q === "c" ? 0 : 1];
const parle = (q, tu, moi) => q === "m" ? moi : q === "a" ? tu : window.textePion(tu, q, prenom(q));

// ---------- une partie ----------
function nouvelle(autres) { partie++; S = { pos: { a: 0, m: 0, c: 0, d: 0 }, autres: autres || [], tour: "a", fini: false }; }
function sauver() { try { rpcAvec("echelles_partie", { etat: S }).catch(() => {}); } catch {} }
function info() {
  const ICO = { a: "🦖", m: "🐻", c: "🧝", d: "⛄" };
  $e("ech-info").innerHTML = joueurs().map((q) => (S.tour === q && !S.fini ? "<b>" : "<span>") + ICO[q] + " " + S.pos[q] + (S.tour === q && !S.fini ? "</b>" : "</span>")).join(" &nbsp;");
  const b = $e("ech-de"); b.disabled = occupe || (!S.fini && S.tour === "m");
  b.textContent = S.fini ? "Nouvelle partie" : S.tour === "m" ? "C'est à Marmotte…" : S.tour === "a" ? "🎲 Lance le dé !" : "🎲 " + window.appelJoueur(prenom(S.tour));
}
async function tour(q) {
  const id = partie; occupe = true; info(); loin = false; vuePion(q);
  const d = await lancer(q); if (id !== partie || !ouvert) return;
  await dit(parle(q, hasard([`${d} ! Allez Hector, avance !`, `Tu as fait ${d} ! Vas-y Hector !`]), hasard([`J'ai fait ${d} !`, `${d} pour moi !`])));
  if (id !== partie || !ouvert) return; de.visible = false; vuePion(q);
  const c = S.pos[q] + d;
  if (c > FIN) { await avancer(q, FIN); await dit(parle(q, "Oh, trop loin ! Il faut tomber pile sur 100. Hector recule !", "Oh non, trop loin ! Je recule !")); await avancer(q, 2 * FIN - c); } else await avancer(q, c);
  if (id !== partie || !ouvert) return;
  const n = S.pos[q], s = SAUTS[n];
  if (s > n) {
    const grand = s - n >= 25; await dit(parle(q, grand ? "Waouh, la grande échelle ! Hector grimpe tout là-haut !" : hasard(["Une échelle ! Hector grimpe !", "Super, une échelle ! Hector monte à la case " + s + " !"]), grand ? "Waouh, la grande échelle ! Je grimpe tout là-haut !" : "Une échelle ! Hop, je grimpe !"));
    const a = place(n), b = place(s), N = Math.max(5, Math.round(a.distanceTo(b) / .5)); let p = 0;
    pions[q].rotation.y = Math.PI; const suit = setInterval(() => vuePion(q), 120);
    await suivre(pions[q], (u) => { const x = Math.floor(u * N) + Math.min(1, (u * N % 1) * 1.8); p = Math.min(1, x / N); return a.clone().lerp(b, p); }, 260 * N, .25); clearInterval(suit); S.pos[q] = s;
  } else if (s < n) {
    const dur = n - s >= 25; await dit(parle(q, dur ? "Oh oh, le grand toboggan ! Hector glisse tout en bas, wiiii !" : hasard(["Un toboggan de glace ! Hector glisse, wiii !", "Oups, ça glisse ! Hector descend à la case " + s + " !"]), dur ? "Oh non, le grand toboggan ! Wiiiii !" : "Un toboggan ! Je glisse, wiii !"));
    const cu = glisses[n], suit = setInterval(() => vuePion(q), 120); await suivre(pions[q], (u) => cu.getPoint(u * u * (3 - 2 * u)), 1000 + cu.getLength() * 170, .02); clearInterval(suit); S.pos[q] = s;
    if (q === "a" && window.hectorDit) hectorDit(["quoi", "encore"]);
  }
  ranger(); vuePion(q); if (id !== partie || !ouvert) return;
  if (S.pos[q] === FIN) return gagner(q);
  if (d === 6) await dit(parle(q, "Et comme c'est un 6, tu rejoues !", "J'ai fait 6, je rejoue !"));
  if (id !== partie || !ouvert) return;
  const l = joueurs(); if (d !== 6) S.tour = l[(l.indexOf(q) + 1) % l.length];
  sauver(); occupe = false; suite(id);
}
async function suite(id) { // à qui le tour ?
  info(); if (!loin) vuePion(S.tour);
  if (S.tour === "m") { occupe = true; info(); await pause(900); if (ouvert && id === partie) tour("m"); return; }
  if (S.tour === "a") $e("ech-bulle").textContent = "À toi Aaron ! Lance le dé !"; else dit(window.appelJoueur(prenom(S.tour)));
}
async function gagner(q) {
  S.fini = true; sauver(); feuArtifice(); if (window.marmotte3D) try { marmotte3D.une("joie"); } catch {}
  if (q === "m") { await dit("Je suis tout en haut de la montagne magique ! J'ai gagné… Mais tu as super bien joué ! On fait une revanche ?"); try { await rpcAvec("jeux_fin", { jeu: "echelles", gagne: false }); } catch {} }
  else if (q !== "a") await dit("Bravo " + prenom(q).replace(/^Une? /, "") + ", tu as atteint le sommet ! On fait une revanche ?");
  else {
    let t = "Hector est tout en haut de la montagne magique ! Tu as gagné, bravo Aaron !";
    try { const r = await rpcAvec("jeux_fin", { jeu: "echelles", gagne: true });
      if (r && r.etoile) { t += r.du_jour >= (r.max || 3) ? " Voilà une étoile pour toi ! C'était ta dernière étoile des jeux pour aujourd'hui." : " Voilà une étoile pour toi !"; if (r.etoiles != null) afficherEtoiles(r.etoiles); }
      else if (r) t += " Tu as déjà gagné tes 3 étoiles des jeux aujourd'hui, mais bravo quand même !"; } catch {}
    await dit(t);
  }
  occupe = false; info();
}
async function commencer() { // choisir les joueurs puis nouvelle partie
  partie++; occupe = true; const n = await window.choisirJoueurs(); if (!ouvert) return;
  nouvelle(n); de.visible = false; ranger(); sauver(); vueGenerale(); occupe = false; info();
  if (n.length) await dit(n.length === 1 ? n[0] + " a le lutin, toi tu as Hector ! Tu commences, lance le dé !" : n[0] + " a le lutin, et " + n[1].replace(/^U/, "u") + " a le bonhomme de neige ! Aaron, tu commences avec Hector !");
  else $e("ech-bulle").textContent = "À toi Aaron ! Lance le dé !";
}
async function ouvrir() {
  if (ouvert) return; damesEnCours = true; derniereActivite = Date.now(); ouvert = true; occupe = true;
  $e("ech-jeu").hidden = false; $e("ech-bulle").textContent = "La montagne magique se prépare…"; $e("ech-de").disabled = true;
  if (!rd) { await construire(); horloge = new THREE.Clock(); }
  taille(); let r = null; try { r = await rpcAvec("echelles_partie", {}); } catch {}
  const reprise = r && r.pos && !r.fini; if (reprise) { partie++; S = r; S.autres = S.autres || []; } else nouvelle([]);
  ranger(); vueGenerale(); cam.position.copy(camCible).add(new THREE.Vector3(0, 5, 3)); regard.copy(regardCible); boucle(); info();
  if (!reprise) await commencer();
  if (!ouvert) return; let regles = false; try { regles = (await rpcAvec("annonce_a_faire", { nom: "echelles_regles" })) === true; } catch {}
  if (regles) { occupe = true; info(); rpcAvec("annonce_faite", { nom: "echelles_regles" }).catch(() => {}); await dit("Voici le jeu des échelles de la montagne magique ! Tu lances le dé et Hector avance. En bas d'une échelle, il grimpe. En haut d'un toboggan de glace, il glisse ! Avec un 6, on rejoue. Le premier qui tombe pile sur la case 100, tout en haut sous l'étoile, a gagné !"); occupe = false; info(); }
  if (ouvert && reprise) { $e("ech-bulle").textContent = "On reprend notre partie !"; occupe = false; suite(partie); }
}
function fermer() { ouvert = false; partie++; $e("ech-jeu").hidden = true; $e("qui").hidden = true; damesEnCours = false; derniereActivite = Date.now(); try { speechSynthesis.cancel(); } catch {} if (S) sauver(); try { if (!verifierDodo()) setEtat("repos"); } catch {} }
document.getElementById("echelles").addEventListener("click", ouvrir);
$e("ech-fermer").onclick = fermer; $e("ech-qui").onclick = () => { if (!occupe || S.fini) commencer(); };
$e("ech-vue").onclick = () => { if (occupe) return; loin = !loin; loin ? vueGenerale() : vuePion(S.tour); };
$e("ech-de").onclick = () => { if (occupe) return; derniereActivite = Date.now(); if (S.fini) return commencer(); if (S.tour !== "m") tour(S.tour); };
window.echellesTest = { ouvrir, fermer, etat: () => S, occupe: () => occupe, des: (l) => { desForces = l.slice(); }, poser: (o) => { Object.assign(S, o); ranger(); info(); } };
