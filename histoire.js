// ===== L'arrivée de Lapinouchou : il se présente, il invite Marmotte et Hector dans son village, et Aaron les y emmène =====
import * as THREE from "three";
const $h = (id) => document.getElementById(id), W = () => marmotte3D.monde;
document.head.insertAdjacentHTML("beforeend", `<style>
body.histoire>header,body.histoire>#jauges,body.histoire>#sage,body.histoire>#repas,body.histoire>#jeux,body.histoire>#coffre,body.histoire>#bouton,body.histoire>#armoire-b,body.histoire>.rondecole,body.histoire>#vocal-btn,body.histoire>#appel-btn,body.histoire>#ticket-btn,body.histoire>#pancarte,body.histoire #zzz,body.histoire>#atl-btn{visibility:hidden!important}
#h-bulle{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 44px);z-index:60;box-sizing:border-box;width:max-content;min-width:min(62vw,300px);max-width:min(90vw,520px);background:#fff;border-radius:24px;padding:12px 20px 15px;font-size:23px;line-height:1.28;color:#3b2b1b;box-shadow:0 6px 22px #0004;pointer-events:none;visibility:hidden;translate:-50% 0}#h-bulle.la{visibility:visible;animation:hpop .3s cubic-bezier(.2,1.6,.4,1)}@keyframes hpop{from{opacity:0;scale:.8}}
#h-bulle b{display:block;font-size:16px;margin-bottom:1px}#h-bulle i{position:absolute;top:-14px;border:15px solid transparent;border-top:0;border-bottom-color:#fff;transform:translateX(-50%)}#h-bulle.bas i{display:none}
#scene>:not(#m3d){transition:opacity .5s}body.histoire #scene>:not(#m3d){opacity:0!important;pointer-events:none!important}
#h-blanc{position:fixed;inset:0;z-index:58;overflow:hidden;background:linear-gradient(#e3eefb,#fff 60%);opacity:0;pointer-events:none;transition:opacity .9s}#h-blanc s{position:absolute;top:-6%;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 0 6px #b9cdec;animation:hneige 2.2s linear infinite}@keyframes hneige{to{transform:translate(-46vw,115vh)}}#h-blanc:not(.la) s{animation-play-state:paused}
#h-touche{position:fixed;inset:0;z-index:57;touch-action:none}#h-touche[hidden],#h-cible[hidden],#h-passer[hidden]{display:none}
#h-cible{position:fixed;z-index:59;width:128px;height:128px;margin:-64px 0 0 -64px;box-sizing:border-box;border-radius:50%;border:7px solid #ffd23f;box-shadow:0 0 34px 10px #ffd23fa0,inset 0 0 24px #ffd23f90;pointer-events:none;animation:hcible .7s infinite alternate}@keyframes hcible{to{transform:scale(1.18)}}#h-cible::after{content:"👆";position:absolute;left:50%;top:78%;font-size:52px;transform:translateX(-50%)}
#h-passer{position:fixed;right:12px;top:calc(env(safe-area-inset-top) + 26px);z-index:61;border:0;border-radius:20px;padding:9px 14px;background:#ffffffd8;color:#666;font:600 15px -apple-system,sans-serif}</style>`);
document.body.insertAdjacentHTML("beforeend", `<div id="h-touche" hidden></div><div id="h-blanc">${Array.from({ length: 22 }, (_, i) => `<s style="left:${(i * 61) % 150}%;animation-delay:-${(i * .37) % 2.2}s;scale:${.5 + (i % 5) * .25}"></s>`).join("")}</div><div id="h-cible" hidden></div><div id="h-bulle"><b></b><span></span><i></i></div><button id="h-passer" hidden>Passer ⏭</button>`);

let enCours = false, stop = false, lapin = null, suite = null, reveils = new Set(), auVillage = false;
const vite = () => window.H_VITE || 1, halte = () => { if (stop) throw "passe"; };
const attendre = (ms) => new Promise((ok) => { const f = () => { clearTimeout(t); reveils.delete(f); ok(); }, t = setTimeout(f, ms * vite()); reveils.add(f); });
function bruit(a, b, d, v = .06, type = "sine", q = 0) { try { if (!ctxAudio) ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); if (ctxAudio.state !== "running") ctxAudio.resume(); const o = ctxAudio.createOscillator(), g = ctxAudio.createGain(), t = ctxAudio.currentTime + q; o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ctxAudio.destination); o.start(t); o.stop(t + d + .02); } catch {} }
const boing = (v = .05) => bruit(230, 520, .16, v, "triangle");
function vent(oui) { try { if (!oui) { if (vent.s) { vent.g.gain.linearRampToValueAtTime(.0001, ctxAudio.currentTime + 1.5); const s = vent.s; vent.s = null; setTimeout(() => { try { s.stop(); } catch {} }, 1700); } return; } const x = ctxAudio, n = x.sampleRate * 3, b = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { v = v * .985 + (Math.random() * 2 - 1) * .12; d[i] = v; } const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), l = x.createOscillator(), a = x.createGain(); s.buffer = b; s.loop = true; f.type = "bandpass"; f.frequency.value = 480; f.Q.value = 1.6; l.frequency.value = .23; a.gain.value = 210; l.connect(a).connect(f.frequency); l.start(); g.gain.setValueAtTime(.0001, x.currentTime); g.gain.linearRampToValueAtTime(.34, x.currentTime + 1.2); s.connect(f).connect(g).connect(x.destination); s.start(); s.onended = () => { try { l.stop(); g.disconnect(); } catch {} }; vent.s = s; vent.g = g; } catch {} }

// ---------- Lapinouchou, dans la scène de Marmotte ----------
async function faireLapin() {
  if (lapin) return lapin; const m = await W().chargeur.loadAsync("modeles/lapin.glb?v=1"), g = W().poserSol(m.scene, .95), mx = new THREE.AnimationMixer(m.scene), A = {}; for (const c of m.animations) A[c.name] = mx.clipAction(c); g.visible = false; W().sc.add(g);
  const l = lapin = { g, cur: null, route: null, cap: .5, joue(nom, fois = Infinity, vit = 1) { const a = A[nom]; if (!a || a === l.cur && fois === Infinity) return; a.reset(); a.setLoop(THREE.LoopRepeat, fois); a.clampWhenFinished = true; a.timeScale = vit; a.play(); if (l.cur && l.cur !== a) l.cur.crossFadeTo(a, .22, false); l.cur = a; l.t = 0; },
    va(pts, v = 1.15) { return new Promise((ok) => { l.route = { pts: pts.slice(), v, ok }; l.joue("bonds", Infinity, 1.25); }); },
    maj(dt) { l.t += dt; const r = l.route; if (r) { const p = g.position, [x, z] = r.pts[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), e = r.v * dt; if (d <= e) { p.x = x; p.z = z; r.pts.shift(); if (!r.pts.length) { l.route = null; l.joue("repos"); r.ok(); } } else { p.x += dx / d * e; p.z += dz / d * e; l.vers = Math.atan2(dx, dz); } if (l.t > .67) { l.t = 0; boing(.035); } } const da = Math.atan2(Math.sin((l.route ? l.vers : l.cap) - g.rotation.y), Math.cos((l.route ? l.vers : l.cap) - g.rotation.y)); g.rotation.y += da * Math.min(1, dt * 6); mx.update(dt); } };
  mx.addEventListener("finished", () => { if (!l.route) l.joue("repos"); }); l.joue("repos"); W().chaque.add(l.maj); return l;
}
function rangerLapin() { if (!lapin) return; const l = lapin; lapin = null; try { W().chaque.delete(l.maj); W().sc.remove(l.g); l.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); } catch {} }

// ---------- la bulle : au-dessus de celui qui parle, et elle le suit ----------
const NOMS = { lapin: ["Lapinouchou", "#4c8a2b"], marmotte: ["Marmotte", "#8a5626"], hector: ["Hector", "#b5442b"] };
function tete(qui) { // sa tête à l'écran, chez Marmotte ou au village
  if (auVillage) return window.villageJeu ? villageJeu.tete(qui) : null; const w = W(), v = new THREE.Vector3(); if (qui === "lapin") { if (!lapin) return null; v.copy(lapin.g.position); v.y += 1; } else if (qui === "hector") { const h = w.hector(); if (!h || !h.o.parent) return null; v.copy(h.o.position); v.y += .92; } else v.set(0, .98, 0);
  v.project(w.cam); const r = w.cv.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
}
// ---------- leurs vraies voix (Marmotte garde la sienne) : un petit fichier par phrase, chargé d'avance ----------
const VOIX = {
  "Bonjour Marmotte ! Bonjour Hector ! Je suis Lapinouchou !": "lapin_bonjour", "Oh ! Un dinosaure !": "lapin_dinosaure", "Hihihi ! Tu m'as fait une blague !": "lapin_blague", "Et toi, tu es Aaron ! Tout mon village parle de toi !": "lapin_aaron",
  "J'habite au pied de la grande montagne. C'est le village des marmottes !": "lapin_habite", "Vous voulez venir habiter avec nous ?": "lapin_venir", "Waouh ! Il est magique, ton sac à dos !": "lapin_magique", "Suivez-moi ! C'est par là !": "lapin_suivez",
  "Courage, on est presque arrivés !": "lapin_courage", "Bienvenue au village des marmottes !": "lapin_bienvenue", "Et regarde, là-bas… C'est l'école des marmottes !": "lapin_ecole", "Oui ! Les marmottes l'ont construite, et tous les animaux de la montagne y vont !": "lapin_construite",
  "Et voilà ! Maintenant, vous habitez au village, avec nous !": "lapin_habitez", "Oh ! Qu'il est beau, ton sapin !": "lapin_sapin", "Je rentre dans mon terrier. À bientôt, les amis !": "lapin_terrier",
  "Moi Hector ! Moi fort !": "hector_fort", "Hector gentil !": "hector_gentil", "Moi froid aux pattes !": "hector_froid", "Moi aimer village !": "hector_village" };
const sons = new Map(); let voixPretes = null;
function chargerVoix() { return voixPretes = voixPretes || Promise.all([...new Set(Object.values(VOIX))].map(async (n) => { try { const r = await fetch("voix/" + n + ".mp3?v=1"); if (r.ok) sons.set(n, URL.createObjectURL(await r.blob())); } catch {} })); }
function vraieVoix(texte) { // vrai si on l'a entendue jusqu'au bout ; rien si on ne l'a pas (alors on laisse le temps de lire)
  const u = sons.get(VOIX[texte]); if (!u) return null; try { if (!voixDebloquee) return null; } catch { return null; }
  return new Promise((ok) => { const t = setTimeout(() => ok(true), 12000), fin = (bien) => { clearTimeout(t); ok(bien); }; lecteur.onended = () => fin(true); lecteur.onerror = () => fin(false); lecteur.src = u; lecteur.play().catch(() => fin(false)); });
}
const bruitage = (u, maxi = 1600) => new Promise((ok) => { const t = setTimeout(ok, maxi * vite()), fin = () => { clearTimeout(t); ok(); }; reveils.add(fin); try { if (!voixDebloquee) return; lecteur.onended = fin; lecteur.onerror = fin; lecteur.src = u; lecteur.play().catch(() => {}); } catch {} }); // un cri d'Hector, sans paroles
let quiParle = null; function placerBulle() { // la pointe de la bulle suit celui qui parle
  if (!quiParle) return; const b = $h("h-bulle"), w = b.offsetWidth, L = innerWidth, p = !quiParle.bas && tete(quiParle.qui), vu = p && p.x > -30 && p.x < L + 30; if (vu) b.lastElementChild.style.left = Math.min(w - 32, Math.max(32, p.x - (L - w) / 2)) + "px"; b.classList.toggle("bas", !vu); requestAnimationFrame(placerBulle);
}
async function dis(qui, texte, o = {}) {
  halte(); const b = $h("h-bulle"), [nom, c] = NOMS[qui]; b.firstElementChild.textContent = nom; b.firstElementChild.style.color = c; b.children[1].textContent = texte.replace(/ ([!?:;])/g, "\u00a0$1"); b.classList.remove("la"); void b.offsetWidth; const deja = !!quiParle; quiParle = { qui, bas: o.place === "bas" }; b.classList.add("la"); if (!deja) placerBulle(); const lu = (900 + texte.length * 72) * vite();
  let fini = false; const touche = new Promise((ok) => { setTimeout(() => { if (!fini) suite = ok; }, 700 * vite()); }), passe = new Promise((ok) => reveils.add(ok));
  if (qui === "marmotte") { if (!auVillage) marmotte3D.etat("parle"); const v = Promise.resolve(jouer(null, texte)).catch(() => {}); await Promise.race([Promise.all([v, attendre(560 + texte.length * 45)]), touche, passe]); try { speechSynthesis.cancel(); } catch {} if (!auVillage) marmotte3D.etat("repos"); }
  else { const lire = new Promise((ok) => setTimeout(ok, o.ms || lu)), v = vraieVoix(texte); await Promise.race([v ? v.then((bien) => bien ? attendre(260) : lire) : lire, touche, passe]); if (v) try { lecteur.onended = lecteur.onerror = null; lecteur.pause(); } catch {} }
  fini = true; suite = null; if (o.garde) { halte(); return; } taireBulle(); halte(); await attendre(180);
}
const taireBulle = () => { $h("h-bulle").classList.remove("la"); quiParle = null; };
const blanc = (oui, ms = 900) => new Promise((ok) => { const b = $h("h-blanc"); b.style.transitionDuration = ms * vite() + "ms"; b.classList.toggle("la", oui); b.style.opacity = oui ? 1 : 0; setTimeout(ok, ms * vite() + 60); });
$h("h-touche").addEventListener("pointerdown", (e) => { e.preventDefault(); if (sac) { const p = placeSac(); if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 105) sac(); else if (sac) boing(.02); return; } if (suite) { const f = suite; suite = null; f(); } });
$h("h-passer").onclick = () => passer();
let sac = null; const placeSac = () => { const s = W().sac(); if (!s) return null; const v = s.position.clone().project(W().cam), r = W().cv.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; };
async function toucherSac() { // Aaron touche le sac à dos : il passe sur le dos de Marmotte
  const c = $h("h-cible"); c.hidden = false; const suis = () => { if (c.hidden) return; const p = placeSac(); if (p) { c.style.left = p.x + "px"; c.style.top = p.y + "px"; } requestAnimationFrame(suis); }; suis();
  const ok = new Promise((r) => { sac = r; reveils.add(r); }); let pas = false; ok.then(() => { pas = true; sac = null; c.hidden = true; });
  for (let n = 0; !pas && !stop; n++) { await Promise.race([ok, dis("marmotte", n % 2 ? "Touche mon sac à dos, juste là !" : "Aaron, on y va ? Touche mon sac à dos !", { garde: true }).catch(() => {})]); if (!pas) await Promise.race([ok, attendre(Math.min(24000, 7000 + n * 4000))]); } taireBulle(); sac = null; c.hidden = true; halte();
}
// ---------- le sapin part avec eux : il tourne, il rapetisse et saute dans le sac à dos ; au village, il en ressort ----------
let bout = null, rangeS = false; // bout : la pointe du sapin qui dépasse du sac pendant le voyage
const sapinLa = () => { const t = W().sapin && W().sapin(); return t && t.parent ? t : null; };
function etincelles(v, n = 14) { // des petites étoiles autour d'un endroit de la scène
  const p = v.clone().project(W().cam), r = W().cv.getBoundingClientRect(), x = r.left + (p.x + 1) / 2 * r.width, y = r.top + (1 - p.y) / 2 * r.height;
  for (let i = 0; i < n; i++) { const e = document.createElement("span"), a = i / n * 6.28 + Math.random(), d = 45 + Math.random() * 60; e.textContent = i % 3 ? "✨" : "⭐"; e.style.cssText = `position:fixed;z-index:59;left:${x}px;top:${y}px;font-size:${16 + Math.random() * 14}px;pointer-events:none;translate:-50% -50%`; document.body.appendChild(e); e.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1.1)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d * 1.25}px,${Math.sin(a) * d * 1.25 + 24}px) scale(.6)`, opacity: 0 }], { duration: 900 + Math.random() * 400, easing: "ease-out" }).onfinish = () => e.remove(); }
}
function sauterSapin(dedans) { // dedans : de sa place vers le sac ; sinon, du sac vers sa place
  const t = W().sapin(), s = W().sac(), P = W().placeSapin; if (!t || !s) return Promise.resolve(); if (!t.parent) W().sc.add(t); t.visible = true; const S = s.position.clone(), B = S.clone(); B.y += .34; B.z -= .02; let u = 0; const T = 1.5 * vite(), sy = s.scale.y;
  const fin = (ok) => { rangeS = dedans; if (dedans) t.visible = false; t.position.copy(P); t.scale.setScalar(1); t.rotation.set(0, .3, 0); s.scale.y = sy; ok(); };
  return new Promise((ok) => { const f = (dt) => { if (stop) { W().chaque.delete(f); return fin(ok); } u = Math.min(1, u + dt / T); const k = dedans ? u : 1 - u, a = Math.min(1, k / .86), e = a * a * (3 - 2 * a), h = Math.max(0, (k - .86) / .14); t.position.lerpVectors(P, B, e); t.position.y += Math.sin(a * Math.PI) * .62 - h * .3; t.scale.setScalar(Math.max(.02, 1 - .86 * e - .1 * h)); t.rotation.y = .3 + k * Math.PI * 4; s.scale.y = sy * (1 + (h > 0 ? Math.sin(h * Math.PI) * -.16 : 0)); if (u >= 1) { W().chaque.delete(f); fin(ok); } }; W().chaque.add(f); });
}
async function boutDuSapin(oui) { // la pointe du sapin dépasse du sac, sur son dos : elle la suit partout, au village aussi
  if (!oui) { if (bout) { const b = bout; bout = null; if (b.parent) b.parent.remove(b); b.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); } return; }
  if (bout) return; const dos = W().dos; if (!dos) return; try { const m = await W().chargeur.loadAsync("village/sapin_noel.glb?v=1"); let sk = null; W().modele.scene.traverse((o) => { if (o.isSkinnedMesh && !sk) sk = o; }); const g = new THREE.Group(); sk.skeleton.boneInverses[sk.skeleton.bones.indexOf(dos)].decompose(g.position, g.quaternion, g.scale); const p = new THREE.Group(); p.position.set(.03, .13, -.53); p.rotation.set(-.2, 3.4, -.1, "XZY"); p.scale.setScalar(.5); p.add(m.scene); m.scene.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); g.add(p); if (stop || !enCours) return; bout = g; dos.add(g); } catch {}
}
const dosPret = () => { let n = 0; const d = W().modele.scene.getObjectByName("dos"); if (d) for (const x of d.children) if (!x.isBone && x.visible) n++; return n; };

// ---------- l'histoire ----------
async function raconter() {
  const M = marmotte3D, H = (l) => { try { M.dino.etapes(l); } catch {} }; await document.fonts?.ready; fetch("modeles/cartable_dos.glb?v=1").catch(() => {}); chargerVoix();
  if (window.decorVivant && decorVivant.actif()) decorVivant.fermer(); M.objet("cartable", true); M.cartableAuDos(false); M.etat("repos"); const L = await faireLapin(); halte(); L.g.position.set(-2.7, -.8, 1.9); L.g.visible = true; await W().vueLarge(true, 1500 * vite()); halte();
  // il arrive
  for (let i = 0; i < 3; i++) { boing(.03 + i * .012); await attendre(330); } H([{ joue: "alerte", cap: -1.1 }]); await dis("marmotte", "Chut ! Tu as entendu, Aaron ? Quelqu'un arrive !");
  await L.va([[-1.5, 1.75], [-.8, 1.35]]); halte(); L.cap = .62; await attendre(350); L.joue("coucou", 1); H([{ joue: "regarde", cap: -.95 }, { joue: "repos", ms: 60000, cap: -.95 }]); await dis("lapin", "Bonjour Marmotte ! Bonjour Hector ! Je suis Lapinouchou !");
  M.une("salut"); await dis("marmotte", "Bonjour Lapinouchou ! Comme tu es mignon !");
  H([{ va: [[.62, 1.45]], cap: -1 }, { joue: "rugit", cap: -1.05 }, { joue: "repos", ms: 60000, cap: -1.05 }]); await attendre(900); await dis("hector", "Moi Hector ! Moi fort !"); H([{ joue: "rugit", cap: -1.05 }, { joue: "repos", ms: 60000, cap: -1.05 }]); L.joue("peur", 1); await bruitage("hector/bruit_rugit.mp3?v=1"); halte(); bruit(900, 320, .4, .04, "triangle"); await attendre(200); await dis("lapin", "Oh ! Un dinosaure !");
  M.une("rit"); await dis("marmotte", "N'aie pas peur ! Hector est très gentil."); H([{ joue: "calin", cap: -1.05 }, { joue: "repos", ms: 60000, cap: -1.05 }]); await dis("hector", "Hector gentil !"); L.joue("rit", 1); await dis("lapin", "Hihihi ! Tu m'as fait une blague !");
  // l'invitation
  L.cap = .12; L.joue("coucou", 1); H([{ va: [[1.04, .7]], recule: true }, { joue: "repos", ms: 60000, cap: -.8 }]); await dis("lapin", "Et toi, tu es Aaron ! Tout mon village parle de toi !"); L.cap = .6; L.joue("parle"); await dis("lapin", "J'habite au pied de la grande montagne. C'est le village des marmottes !"); L.joue("content", 1); await dis("lapin", "Vous voulez venir habiter avec nous ?");
  M.une("joie"); await dis("marmotte", "Habiter au village des marmottes ? Oh oui !"); H([{ joue: "danse", ms: 3500, cap: -.8 }, { joue: "repos", ms: 60000, cap: -.8 }]); await dis("marmotte", "Alors c'est pour ça, mon sac à dos ! Le Père Noël le savait : c'est pour partir en voyage !");
  // elle range son sapin avant de partir
  const avecSapin = !!sapinLa(); if (avecSapin) { M.une("joie"); await dis("marmotte", "Attends ! J'emporte aussi mon sapin !"); H([{ joue: "regarde", cap: -1.2 }, { joue: "repos", ms: 60000, cap: -.8 }]); [523, 587, 659, 784, 880, 1047].forEach((f, i) => bruit(f, f * 1.02, .3, .04, "sine", i * .19 * vite())); await sauterSapin(true); halte(); const s = W().sac().position.clone(); s.y += .3; etincelles(s); bruit(520, 180, .22, .09, "triangle"); M.une("applaudit"); L.joue("content", 1); await dis("lapin", "Waouh ! Il est magique, ton sac à dos !"); }
  // Aaron donne le départ
  const n = dosPret(); await toucherSac(); [523, 659, 784, 1047].forEach((f, i) => bruit(f, f, .5, .06, "sine", i * .08)); M.cartableAuDos(true); for (let i = 0; i < 50 && dosPret() <= n && !stop; i++) await attendre(100 / vite()); if (avecSapin) await boutDuSapin(true); M.une("joie"); halte(); await dis("marmotte", "Voilà, je suis prête ! En route !"); L.joue("montre", 1); await dis("lapin", "Suivez-moi ! C'est par là !");
  L.va([[-1.7, 1.9], [-3.4, 2]], 1.4); H([{ va: [[.1, 1.95], [-1.6, 1.95], [-3.2, 1.9]], allure: "court" }]); vent(true); await attendre(700); await blanc(true, 1300); halte();
  // le voyage et l'arrivée, dans le vrai village
  auVillage = true; if (!(await villageJeu.ouvrir(null, true))) throw "village"; await villageJeu.filmPret(); halte(); setTimeout(() => vent(false), 9000 * vite()); await villageJeu.arrivee({ dis, blanc, attendre, arret: () => stop }); halte(); villageJeu.fermer(); auVillage = false;
  // retour : Marmotte habite maintenant au village
  installer(); if (avecSapin) { rangeS = true; W().sapin().visible = false; } L.g.position.set(-.8, -.8, 1.35); L.cap = L.g.rotation.y = .5; L.route = null; L.joue("repos"); W().vueLarge(true, 0); await attendre(500); await blanc(false, 1200); halte();
  L.joue("content", 1); await dis("lapin", "Et voilà ! Maintenant, vous habitez au village, avec nous !");
  if (avecSapin) { M.une("joie"); await dis("marmotte", "Et maintenant, mon sapin ! Hop, à sa place !"); H([{ joue: "regarde", cap: -1.2 }, { joue: "repos", ms: 60000, cap: -.6 }]); bruit(180, 620, .22, .09, "triangle"); const s = W().sac().position.clone(); s.y += .3; etincelles(s, 9); [1047, 880, 784, 659, 784, 1047].forEach((f, i) => bruit(f, f * 1.02, .3, .04, "sine", i * .19 * vite())); L.va([[-.62, 1.5]], 1); await sauterSapin(false); halte(); const h = W().placeSapin.clone(); h.y += 1; etincelles(h, 18); L.cap = -.9; L.joue("content", 1); await dis("lapin", "Oh ! Qu'il est beau, ton sapin !"); L.cap = .5; }
  M.une("applaudit"); await dis("marmotte", "Merci Lapinouchou ! Et merci Aaron, c'était un super voyage !"); L.cap = .15; L.joue("coucou", 1); H([{ joue: "coucou", cap: -.7 }]); await dis("lapin", "Je rentre dans mon terrier. À bientôt, les amis !"); L.va([[-1.7, 1.9], [-3.4, 2]], 1.3); await attendre(1500);
}
function installer() { // l'état final : le nouveau décor, le sac posé devant elle, Hector à sa place
  const M = marmotte3D, h = W().hector(); if (window.decorVivant && !decorVivant.actif()) decorVivant.ouvrir(); M.cartableAuDos(false); M.etat("repos"); boutDuSapin(false); { const t = W().sapin && W().sapin(); if (t && t.parent) { t.visible = true; t.position.copy(W().placeSapin); t.scale.setScalar(1); t.rotation.set(0, .3, 0); } rangeS = false; } if (h && h.o.parent) { h.o.position.set(Math.min(1.15, .97 + .35 * (h.o.scale.x - 1)), -.8, .7); h.o.rotation.y = -.45; } try { M.dino.etapes([{ joue: "repos", ms: 3500 }]); } catch {}
}
async function jouerHistoire() {
  if (enCours || !window.marmotte3D || !window.villageJeu) return false; enCours = true; stop = false; auVillage = false; reveils.clear(); videoEnCours = true; derniereActivite = Date.now(); try { speechSynthesis.cancel(); lecteur.pause(); } catch {} setEtat("parle"); document.body.classList.add("histoire"); $h("h-touche").hidden = false; $h("h-passer").hidden = !window.H_PASSER; let ok = true;
  try { await raconter(); } catch (e) { ok = false; if (e !== "passe") console.warn("histoire : " + (e && e.stack || e)); if (villageJeu.fermer && !$h("vil-jeu").hidden) villageJeu.fermer(); auVillage = false; installer(); }
  vent(false); sac = null; suite = null; quiParle = null; $h("h-bulle").classList.remove("la"); $h("h-cible").hidden = $h("h-touche").hidden = $h("h-passer").hidden = true; const b = $h("h-blanc"); b.style.opacity = 0; b.classList.remove("la"); try { await W().vueLarge(false, ok ? 1200 : 300); } catch {} rangerLapin(); document.body.classList.remove("histoire"); videoEnCours = false; derniereActivite = Date.now(); enCours = false; if (!(window.verifierDodo && verifierDodo())) { setEtat("repos"); dire("On est trop bien, au village des marmottes !"); } return ok;
}
function passer() { if (!enCours) return; stop = true; for (const f of [...reveils]) f(); reveils.clear(); if (suite) { const f = suite; suite = null; f(); } }
window.histoireLapin = { jouer: jouerHistoire, passer, enCours: () => enCours, _: { lapin: () => lapin, toucheSac: () => { if (sac) sac(); }, attendSac: () => !!sac, voix: () => [sons.size, new Set(Object.values(VOIX)).size], VOIX, texte: () => quiParle ? [quiParle.qui, $h("h-bulle").children[1].textContent] : null } };
