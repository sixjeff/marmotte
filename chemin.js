/* ===== Le chemin des lunes : un calendrier à éteindre, une lune chaque matin. Les textes viennent du serveur. ===== */
(() => {
  const P = [[55.0,618.0],[75.5,600.9],[101.8,591.7],[128.6,584.4],[155.7,577.9],[182.9,571.7],[210.1,565.6],[237.3,559.4],[264.4,552.8],[291.2,545.4],[317.4,535.8],[334.4,517.0],[311.7,501.7],[285.3,492.9],[258.4,485.6],[231.2,479.2],[204.1,473.0],[176.9,466.9],[149.7,460.7],[122.6,454.1],[95.8,446.4],[69.8,436.5],[57.3,416.4],[81.2,402.6],[107.7,394.0],[134.7,386.9],[161.8,380.5],[189.0,374.3],[216.2,368.3],[243.3,362.0],[270.3,355.3],[297.1,347.5],[322.9,337.1],[330.6,316.1],[305.9,303.5],[279.3,295.2],[252.3,288.2],[225.2,281.8],[198.0,275.7],[170.8,269.6],[143.7,263.3],[116.7,256.5],[90.0,248.5],[64.4,237.5],[61.8,216.2],[87.0,204.5],[113.7,196.3],[140.7,189.4],[167.8,183.1],[195.0,177.0]]; // 0 : le départ, 2 à 48 : les 47 lunes, 49 : l'arrivée (décor de 390 × 720, plus 170 de ciel et 45 de forêt de chaque côté)
  const LUNES = 47, M = (k) => P[k + 1], attendre = (ms) => new Promise((r) => setTimeout(r, ms)), CLE = window.MODE_ATELIER ? "essai" : "vrai";
  const LUNE = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" fill="#1d3b80" stroke="#fff" stroke-width="2.4"/><path d="M25.6 28.6A11.6 11.6 0 1 1 21.4 8.3 9.4 9.4 0 0 0 25.6 28.6Z" fill="#ffe08a"/></svg>';
  const ETOILE = '<svg viewBox="0 0 40 40"><path d="M20 2.6l5.2 11.2 12.2 1.5-9 8.4 2.4 12.1L20 29.8 9.2 35.8l2.4-12.1-9-8.4 12.2-1.5Z" fill="#ffcf3f" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/></svg>';
  const st = document.createElement("style"); st.textContent = `
#lunes-b{position:fixed;z-index:3;left:12px;bottom:200px;width:84px;height:88px;padding:0;border:0;background:none;font:inherit;filter:drop-shadow(0 4px 4px rgba(40,60,110,.35));transform-origin:50% 100%}
#lunes-b[hidden]{display:none}#lunes-b svg{width:100%;height:100%;display:block;overflow:visible}#lunes-b:active{transform:scale(.94)}
.ecoute #lunes-b,.reflechit #lunes-b,.parle #lunes-b,.dodo #lunes-b,.prepare #lunes-b{opacity:.5}
#lunes-b.brille{animation:lunBal 1.5s ease-in-out infinite;opacity:1!important}@keyframes lunBal{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) scale(1.08)}}
#lunes-b i{position:absolute;right:-7px;top:-7px;width:30px;height:30px;display:none}#lunes-b.brille i{display:block;animation:lunHalo 1.2s ease-in-out infinite}
@media (max-height:700px){#lunes-b{left:5px;bottom:194px;width:66px;height:69px}}
body:has(#lunes-b:not([hidden])) #vocal-btn{left:auto;right:14px;bottom:214px} /* la pancarte a pris sa place : le message vocal passe à droite */
#lunes{position:fixed;z-index:30;inset:0;overflow:hidden;background:#0a1740 center bottom/cover;opacity:0;visibility:hidden;transition:opacity .35s,visibility 0s .35s;touch-action:manipulation}
#lunes.ouvert{opacity:1;visibility:visible;transition:opacity .35s}
#lunes .cadre{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:calc(var(--u)*390);height:calc(var(--u)*720)}
#lunes .decor{position:absolute;left:calc(var(--u)*-45);bottom:0;width:calc(var(--u)*480);max-width:none;height:calc(var(--u)*890);display:block}
#lunes .titre{position:absolute;z-index:6;left:14px;right:76px;top:calc(env(safe-area-inset-top) + 12px);padding:9px 14px 10px;border-radius:20px;background:#fff;color:#1d3b80;box-shadow:0 4px 0 #b9c9ec;text-align:center}
#lunes .titre b{display:block;font-size:27px;line-height:1.1}#lunes .titre b.saute{animation:lunSaut .6s}#lunes .titre span{display:block;font-size:14.5px;line-height:1.2;margin-top:3px;color:#4a62a0}@keyframes lunSaut{40%{transform:scale(1.22)}}
#lunes .fermer{position:absolute;z-index:6;right:14px;top:calc(env(safe-area-inset-top) + 16px);width:50px;height:50px;border-radius:50%;border:3px solid #fff;background:#e0523f;color:#fff;font-size:23px;font-weight:bold;padding:0}
#lunes .lune{position:absolute;width:calc(var(--u)*25);height:calc(var(--u)*25);margin:calc(var(--u)*-12.5);padding:0;border:0;background:none;transition:transform .25s}
#lunes .lune svg{width:100%;height:100%;display:block;pointer-events:none}#lunes .lune.fait{transform:scale(1.02)}
#lunes .lune.vive{z-index:3;transform:scale(1.75)}#lunes .lune.vive::before{content:"";position:absolute;inset:-9px;border-radius:50%;background:radial-gradient(circle,rgba(255,224,120,.95),rgba(255,224,120,0) 70%);animation:lunHalo 1.2s ease-in-out infinite}
#lunes .lune.vive svg{position:relative}#lunes .lune.souffle svg{animation:lunSouffle .55s ease-in forwards}@keyframes lunHalo{50%{transform:scale(1.35);opacity:.65}}@keyframes lunSouffle{40%{transform:scale(1.25)}100%{transform:scale(0) rotate(200deg)}}
#lunes .lune.neuf svg{animation:lunNeuf .7s cubic-bezier(.2,1.8,.5,1)}@keyframes lunNeuf{0%{transform:scale(0) rotate(-160deg)}}#lunes .lune.non{animation:lunNon .4s}@keyframes lunNon{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
#lunes .auto{position:absolute;z-index:4;width:calc(var(--u)*56);margin:calc(var(--u)*-34) 0 0 calc(var(--u)*-28);pointer-events:none;filter:drop-shadow(0 3px 2px rgba(40,60,110,.4))}
#lunes .eclat{position:absolute;z-index:5;width:12px;height:12px;margin:-6px;pointer-events:none;font-size:15px;line-height:12px;color:#ffcf3f;animation:lunEclat .9s ease-out forwards}@keyframes lunEclat{to{transform:translate(var(--x),var(--y)) scale(.2) rotate(180deg);opacity:0}}
#lunes .dit{position:absolute;z-index:6;left:calc(50% - var(--u)*88);width:calc(var(--u)*266);bottom:calc(env(safe-area-inset-bottom) + 14px);padding:11px 14px;box-sizing:border-box;border-radius:20px;background:#fff;color:#28324f;font-size:17px;line-height:1.28;text-align:center;box-shadow:0 4px 0 #b9c9ec;opacity:0;transition:opacity .25s;pointer-events:none}#lunes .dit.vu{opacity:1}
#lunes.fete .lune.fait svg{animation:lunFete 1s ease-in-out infinite}@keyframes lunFete{50%{transform:scale(1.3)}}`;
  document.head.appendChild(st);
  const b = document.createElement("button"); b.id = "lunes-b"; b.hidden = true; b.setAttribute("aria-label", "Le calendrier");
  b.innerHTML = '<svg viewBox="0 0 84 88"><rect x="37" y="46" width="10" height="40" rx="3" fill="#7d4a20"/><ellipse cx="42" cy="85" rx="24" ry="5.5" fill="#fff"/><rect x="3" y="13" width="78" height="47" rx="9" fill="#a96b35"/><rect x="6" y="16" width="72" height="41" rx="7" fill="#c98a4b"/><path d="M8 29h68M8 44h68" stroke="#b5773b" stroke-width="1.6"/><path d="M1 19C2 8 14 10 19 9s10-5 20-3 14-2 23 1 20 2 21 12c-5 4-8-1-13 1s-8-3-13-1-9-2-14 0-8-2-14 1-9-4-14-1-10 4-14 0Z" fill="#fff"/><text class="n" x="42" y="43" text-anchor="middle" font-size="25" font-weight="bold" fill="#fff" stroke="#5a3412" stroke-width="4" paint-order="stroke"></text><text class="m" x="42" y="54.5" text-anchor="middle" font-size="11.5" font-weight="bold" fill="#fff" stroke="#5a3412" stroke-width="3" paint-order="stroke"></text></svg><i>' + LUNE + "</i>";
  const p = document.createElement("div"); p.id = "lunes"; p.innerHTML = '<div class="cadre"><img class="decor" alt=""><img class="auto" alt=""></div><div class="titre"><b></b><span></span></div><button class="fermer" aria-label="Fermer">✕</button><div class="dit"></div>';
  document.body.append(b, p); const cadre = p.querySelector(".cadre"), auto = p.querySelector(".auto"), titre = p.querySelector(".titre b"), sous = p.querySelector(".titre span"), dit = p.querySelector(".dit"), cases = [];
  let E = null, ouvert = false, occupe = false, place = 0, sens = 1, tour = 0, voulu = 0, annonce = 0, cible = 0, roule = null, fete = false;
  const garde = window.MODE_ATELIER ? { get: () => 0, set: () => {} } : { get: () => +store.get("lunes", 0) || 0, set: (k) => store.set("lunes", k) }; // si Internet manque, la lune éteinte n'est pas perdue
  const T = (k, n) => ((E && E.textes && E.textes[k]) || "").replace("{n}", n), aFaire = () => E ? Math.max(0, E.total - E.reste - E.eteintes) : 0, restant = () => E.total - E.eteintes;
  const poser = (el, x, y) => { el.style.left = x / 3.9 + "%"; el.style.top = y / 7.2 + "%"; };
  for (let k = 1; k <= LUNES; k++) { const c = document.createElement("button"); c.className = "lune"; c.dataset.k = k; poser(c, ...M(k)); cadre.insertBefore(c, auto); cases.push(c); }
  function taille() { p.style.setProperty("--u", Math.min(innerWidth / 390, (innerHeight - 14) / 720) + "px"); }
  function voiture(q) { const i = Math.max(0, Math.min(P.length - 2, Math.floor(q))), f = q - i, [a, c] = [P[i], P[i + 1]]; place = q; if (Math.abs(c[0] - a[0]) > 6) sens = c[0] > a[0] ? 1 : -1; poser(auto, a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f); auto.style.transform = `scaleX(${sens}) translateY(${-Math.abs(Math.sin(q * 9.4)) * 4 * (q % 1 ? 1 : 0)}px)`; }
  function dessiner() {
    if (!E) return; const n = restant(), pret = aFaire();
    b.hidden = E.reste < 0; b.querySelector(".n").textContent = n; b.querySelector(".m").textContent = n < 2 ? T("un") : T("plusieurs"); b.classList.toggle("brille", pret > 0 && !ouvert);
    titre.textContent = n === 0 ? T("titre0") : n === 1 ? T("titre1") : T("titre", n); sous.textContent = T("sous");
    cases.forEach((c, i) => { const k = i + 1, f = k <= E.eteintes; if (c.classList.contains("fait") !== f || !c.firstChild) c.innerHTML = f ? ETOILE : LUNE; c.classList.toggle("fait", f); c.classList.toggle("vive", k === E.eteintes + 1 && pret > 0); });
  }
  function tinter(notes) { // petites clochettes
    try { if (typeof ctxAudio !== "undefined" && !ctxAudio) ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); const a = ctxAudio; if (a.state === "suspended") a.resume();
      notes.forEach((f, i) => [[1, .13], [2.76, .035]].forEach(([m, v]) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + .02 + i * .11; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + 1.3 / m ** .5); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.4); })); } catch {} }
  function eclats(x, y, n) { for (let i = 0; i < n; i++) { const e = document.createElement("span"), a = i / n * 6.283, r = 34 + Math.random() * 46; e.className = "eclat"; e.textContent = i % 3 ? "✦" : "★"; poser(e, x, y); e.style.setProperty("--x", Math.cos(a) * r + "px"); e.style.setProperty("--y", Math.sin(a) * r + "px"); cadre.append(e); setTimeout(() => e.remove(), 950); } }
  async function parler(t) { // la voix, et le même texte écrit en bas du calendrier
    if (!t) return; const moi = ++tour; setEtat("parle"); dire(t); dit.textContent = t.replace(/ ([!?:;])/g, "\u00a0$1"); dit.classList.add("vu");
    try { await Promise.race([jouer(null, t).catch(() => {}), attendre(25000)]); } finally { if (moi === tour) { if (etat === "parle") setEtat("repos"); setTimeout(() => { if (moi === tour) dit.classList.remove("vu"); }, 1800); } derniereActivite = Date.now(); }
  }
  function chut() { try { speechSynthesis.cancel(); } catch {} }
  function rouler(q) { // la voiture avance vers la case voulue, même si on en éteint plusieurs de suite
    cible = q; if (!roule) roule = new Promise((ok) => { let av = performance.now(); const f = (t) => {
      const dt = Math.max(0, Math.min(200, t - av)) / 1000, reste = cible - place, v = Math.min(3, .35 + reste * 1.3); av = t;
      if (!ouvert || reste <= v * dt) { voiture(cible); roule = null; ok(); return; } voiture(place + v * dt); requestAnimationFrame(f); }; requestAnimationFrame(f); }); return roule;
  }
  async function eteindre(c) {
    const k = +c.dataset.k; occupe = true; fete = true; derniereActivite = Date.now(); chut();
    c.classList.add("souffle"); tinter([1568, 1319, 1047]); await attendre(480); c.classList.remove("souffle", "vive"); E.eteintes = k; garde.set(k); dessiner(); c.classList.add("neuf"); eclats(...M(k), 16); tinter([1047, 1319, 1568, 2093]); setTimeout(() => c.classList.remove("neuf"), 800);
    titre.classList.remove("saute"); void titre.offsetWidth; titre.classList.add("saute"); rpcAvec("chemin_eteindre", { mode: CLE, k }).catch(() => {}); const arrivee = rouler(k); occupe = false;
    if (aFaire() > 0) { parler(T("encore")); return; } // il en reste d'autres à éteindre
    await arrivee; if (!ouvert) return;
    if (E.reste === 0) { await rouler(P.length - 1); if (!ouvert) return; p.classList.add("fete"); eclats(...P[P.length - 1], 30); tinter([1047, 1319, 1568, 2093, 2637, 3136]); }
    await parler(E.reste === 0 ? T("fin") : restant() === 1 ? T("bravo1") : T("bravo", restant()));
  }
  async function ouvrir() {
    derniereActivite = Date.now(); if (!E || ouvert || etat !== "repos" || damesEnCours || videoEnCours || chronoEnCours || (typeof histoireEnCours !== "undefined" && histoireEnCours) || verifierDodo()) return;
    voulu = 0; if (!voixDebloquee) { voulu = Date.now(); reveiller(); return; }
    const n = aFaire(), jour = E.reste === 0 && !n; ouvert = damesEnCours = true; fete = false; taille(); dessiner(); voiture(cible = jour ? P.length - 1 : E.eteintes); p.classList.toggle("fete", jour); p.classList.add("ouvert");
    await parler(n > 1 ? T("retard") : n === 1 ? T("touche") : jour ? T("fin") : T("deja"));
  }
  function fermer() { if (!ouvert) return; ouvert = damesEnCours = false; tour++; chut(); p.classList.remove("ouvert", "fete"); dit.classList.remove("vu"); derniereActivite = Date.now(); if (etat === "parle") setEtat("repos"); bulle.classList.add("vide"); dessiner(); if (fete && window.marmotte3D) marmotte3D.une("danse"); }
  function toucher() { // s'il touche la pancarte pendant qu'elle parle ou qu'elle écoute, elle s'ouvre juste après
    if (!E) return; if (etat === "repos") return ouvrir(); if (["ecoute", "prepare", "parle", "reflechit"].includes(etat)) { voulu = Date.now(); if (etat === "ecoute") bouton.click(); }
  }
  setInterval(() => { if (voulu && Date.now() - voulu > 60000) voulu = 0; if (voulu && etat === "repos" && !ouvert) ouvrir(); }, 200);
  b.addEventListener("click", toucher); p.querySelector(".fermer").addEventListener("click", fermer);
  cadre.addEventListener("click", (e) => {
    const c = e.target.closest(".lune"); if (!c || !E) return; derniereActivite = Date.now(); const k = +c.dataset.k;
    if (c.classList.contains("vive")) { if (!occupe && !c.classList.contains("souffle")) eteindre(c); return; }
    if (c.classList.contains("fait")) { eclats(...M(k), 8); tinter([2093, 2637]); } else { c.classList.remove("non"); void c.offsetWidth; c.classList.add("non"); if (!occupe && etat === "repos") parler("Celle-là, c'est pour un autre matin !"); }
  });
  function charger() { const d = p.querySelector(".decor"); if (!d.src) { d.src = "chemin/decor.webp?v=1"; p.style.backgroundImage = "url(chemin/decor.webp?v=1)"; auto.src = "chemin/voiture.webp?v=1"; } }
  async function lire(force) {
    if (ouvert || occupe) return; let r = null; try { r = await rpcAvec("chemin_etat", { mode: CLE }); } catch { return; }
    if (!r || !r.textes || (window.MODE_ATELIER && !force)) { if (!force) { E = null; b.hidden = true; } return; }
    const l = force ? 0 : Math.min(garde.get(), r.total - r.reste); if (l > r.eteintes) { r.eteintes = l; rpcAvec("chemin_eteindre", { mode: CLE, k: l }).catch(() => {}); }
    E = force ? { ...r, ...force } : r; charger(); dessiner();
  }
  addEventListener("resize", () => { if (ouvert) taille(); }); setInterval(() => { if (!document.hidden && !window.MODE_ATELIER) lire(); }, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !window.MODE_ATELIER) lire(); }); if (!window.MODE_ATELIER) setTimeout(lire, 2500);
  const phrase = window.annonceTele; if (phrase) window.annonceTele = async (f) => { const r = await phrase(f); if (r && !f && aFaire() > 0) annonce = Date.now(); return r; };
  window.chemin = { lire, ouvrir, fermer, cacher: () => { fermer(); E = null; b.hidden = true; }, etat: () => E && { ...E, aFaire: aFaire() }, attend: () => !!E && (voulu > 0 || Date.now() - annonce < 3000), // elle vient de dire « touche la pancarte » : le micro ne s'ouvre pas tout seul
    premier: async () => { b.classList.add("brille"); if (window.marmotte3D) marmotte3D.une("joie"); await parler(T("premier")); } };
})();
