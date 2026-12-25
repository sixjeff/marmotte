/* ===== Une lettre reçue : une enveloppe apparaît, on l'ouvre, et la lettre est lue à voix haute. Les textes viennent du serveur. ===== */
(() => {
  const CLE = window.MODE_ATELIER ? "essai" : "vrai", attendre = (ms) => new Promise((r) => setTimeout(r, ms)), joli = (t) => t.replace(/ ([!?:;…])/g, "\u00a0$1");
  const st = document.createElement("style"); st.textContent = `
#pli-voile{position:fixed;inset:0;z-index:28}#pli-voile[hidden]{display:none}#pli{position:fixed;z-index:29;left:50%;bottom:196px;width:148px;height:112px;margin-left:-74px;padding:0;border:0;background:none;filter:drop-shadow(0 7px 8px rgba(30,45,90,.45));transform-origin:50% 90%;animation:pliArrive .8s cubic-bezier(.2,1.7,.5,1) both,pliBal 1.6s ease-in-out .9s infinite}
#pli[hidden]{display:none}#pli svg{width:100%;height:100%;display:block;overflow:visible}@keyframes pliArrive{0%{transform:translateY(-70vh) rotate(-30deg)}}@keyframes pliBal{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) scale(1.07)}}
#lettre-l{position:fixed;z-index:30;inset:0;display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 70px) 14px calc(env(safe-area-inset-bottom) + 84px);box-sizing:border-box;background:radial-gradient(circle at 50% 32%,#35589c,#0a1740 78%);opacity:0;visibility:hidden;transition:opacity .35s,visibility 0s .35s}
#lettre-l.ouvert{opacity:1;visibility:visible;transition:opacity .35s}
#lettre-l .bord{position:relative;width:100%;max-width:410px;max-height:100%;display:flex;padding:9px;box-sizing:border-box;border-radius:22px;background:repeating-linear-gradient(45deg,#d3283a 0 13px,#fff 13px 26px);box-shadow:0 12px 30px rgba(0,0,0,.4);transform:translateY(46vh) scale(.6)}
#lettre-l.ouvert .bord{transform:none;transition:transform .8s cubic-bezier(.2,1.25,.4,1)}
#lettre-l .papier{flex:1;min-width:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:18px 17px 16px;border-radius:14px;background:linear-gradient(#fffaf0,#fdf1d8);color:#43311f;font-size:18.5px;line-height:1.42}
#lettre-l .papier b{display:block;font-size:23px;color:#a81f2e;margin-bottom:6px;padding:0 7px}#lettre-l .papier p{margin:0 0 10px;padding:3px 7px;border-radius:10px;transition:background .3s}#lettre-l .papier p.lu{background:#ffe08a}
#lettre-l .fin{display:flex;align-items:flex-end;justify-content:space-between;gap:8px}#lettre-l .fin em{display:block;font-size:21px;font-weight:bold;color:#a81f2e;padding:0 7px}#lettre-l .fin i{display:block;font-size:15.5px;padding:6px 7px 0}#lettre-l .fin img{width:88px;flex:none;margin:-34px 4px -4px 0;transform-origin:50% 100%;animation:pliHop 1.1s ease-in-out infinite}@keyframes pliHop{50%{transform:translateY(-9px) rotate(3deg)}}
#lettre-l button{position:absolute;z-index:2;border:3px solid #fff;color:#fff;font:bold 18px system-ui}#lettre-l .fermer{right:14px;top:calc(env(safe-area-inset-top) + 12px);width:50px;height:50px;border-radius:50%;background:#e0523f;font-size:23px;padding:0}
#lettre-l .relire{left:50%;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translateX(-50%);padding:12px 24px;border-radius:26px;background:#2f8f5b;white-space:nowrap}#lettre-l.lit .relire{opacity:.35;pointer-events:none}
#pli-relire{width:100%;margin-top:12px;padding:12px;border-radius:16px;border:none;background:linear-gradient(#ffd9d3,#ef9a8e);font:700 16px system-ui;color:#8a1c12}#pli-relire[hidden]{display:none}
.pli-poudre{position:fixed;z-index:31;pointer-events:none;font-size:18px;color:#ffd95a;animation:pliPoudre 1s ease-out forwards}@keyframes pliPoudre{to{transform:translate(var(--x),var(--y)) scale(.2) rotate(180deg);opacity:0}}`;
  document.head.appendChild(st);
  const pli = document.createElement("button"); pli.id = "pli"; pli.hidden = true; pli.setAttribute("aria-label", "Une lettre");
  pli.innerHTML = '<svg viewBox="0 0 148 112"><rect x="4" y="12" width="140" height="96" rx="10" fill="#fff6e2" stroke="#e2c999" stroke-width="2"/><path d="M6 104 58 58M142 104 90 58" stroke="#e2c999" stroke-width="2"/><path d="M5 17Q74 96 143 17Q142 12 134 12H14Q6 12 5 17Z" fill="#fffdf6" stroke="#e2c999" stroke-width="2"/><path d="M4 20C4 8 16 5 25 8s12-6 24-3 18-3 28 0 18-3 27 0 17-1 24 3 16 1 16 12c-8 5-11-2-18 1s-10-4-17-1-12-3-19 0-11-3-18 0-12-4-19-1-11-3-17 0-10 3-17-1-8 5-15 2Z" fill="#fff" stroke="#dfe9fb"/><circle cx="74" cy="64" r="19" fill="#c3273a"/><circle cx="74" cy="64" r="14.5" fill="none" stroke="#e8798a" stroke-width="2"/><path d="M74 54.5l2.9 6.3 6.8.8-5 4.7 1.3 6.8-6-3.4-6 3.4 1.3-6.8-5-4.7 6.8-.8Z" fill="#ffd95a"/></svg>';
  const L = document.createElement("div"); L.id = "lettre-l"; L.innerHTML = '<div class="bord"><div class="papier"></div></div><button class="fermer" aria-label="Fermer">✕</button><button class="relire">🔊 Relire</button>';
  const voileP = document.createElement("div"); voileP.id = "pli-voile"; voileP.hidden = true; document.body.append(voileP, pli, L); const papier = L.querySelector(".papier"), relire = document.createElement("button"); relire.id = "pli-relire"; relire.hidden = true; const apres = document.getElementById("revoir-liste"); if (apres) apres.after(relire);
  let C = null, ouvert = false, tour = 0, nouvelle = false, vu = 0, finie = false, enScene = false, touche = null;
  const libre = () => etat === "repos" && voixDebloquee && !document.hidden && !damesEnCours && !videoEnCours && !chronoEnCours && !oeufEnCours && !(typeof histoireEnCours !== "undefined" && histoireEnCours) && !!window.marmotte3D;
  const lireEtat = async () => { try { const r = await rpcAvec("courrier_etat", { mode: CLE }); if (r && r.lettre) { C = r.lettre; relire.textContent = C.bouton; if (!window.MODE_ATELIER) { relire.hidden = !!r.a_lire; finie = !r.a_lire; } return !!r.a_lire; } } catch {} return false; };
  function poudre(x, y, n) { for (let i = 0; i < n; i++) { const e = document.createElement("span"), a = i / n * 6.283, r = 60 + Math.random() * 70; e.className = "pli-poudre"; e.textContent = i % 3 ? "✦" : "★"; e.style.left = x + "px"; e.style.top = y + "px"; e.style.setProperty("--x", Math.cos(a) * r + "px"); e.style.setProperty("--y", Math.sin(a) * r + "px"); document.body.append(e); setTimeout(() => e.remove(), 1050); } }
  function tinter(notes) { try { if (!ctxAudio) ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); const a = ctxAudio; if (a.state === "suspended") a.resume(); notes.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + .02 + i * .1; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + 1.2); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.3); }); } catch {} }
  async function parler(t) { setEtat("parle"); dire(t); derniereActivite = Date.now(); try { await Promise.race([jouer(null, t).catch(() => {}), attendre(30000)]); } finally { derniereActivite = Date.now(); } }
  function ecrire() {
    papier.innerHTML = ""; const b = document.createElement("b"); b.textContent = C.debut; papier.append(b);
    for (const t of C.texte) { const p = document.createElement("p"); p.textContent = joli(t); papier.append(p); }
    const f = document.createElement("div"); f.className = "fin"; f.innerHTML = '<div><em></em><i></i></div><img alt="" src="lettre/lutin.webp?v=1">'; f.querySelector("em").textContent = C.signature; f.querySelector("i").textContent = joli(C.ps || ""); papier.append(f); papier.scrollTop = 0;
  }
  async function lire() { // paragraphe par paragraphe, celui qui est lu est surligné
    const moi = ++tour; L.classList.add("lit"); const suivant = () => ouvert && moi === tour;
    await parler(C.debut); for (const p of papier.querySelectorAll("p")) { if (!suivant()) return false; p.classList.add("lu"); papier.scrollTo({ top: Math.max(0, p.offsetTop - papier.offsetTop - 60), behavior: "smooth" });
      for (const ph of p.textContent.replace(/\u00a0/g, " ").match(/[^.!?…]+[.!?…]+\s*/g) || [p.textContent]) { await parler(ph.trim()); if (!suivant()) { p.classList.remove("lu"); return false; } } p.classList.remove("lu"); await attendre(250); }
    if (!suivant()) return false; papier.scrollTo({ top: papier.scrollHeight, behavior: "smooth" }); await parler(C.signature + "."); if (suivant() && C.ps) await parler(C.ps.replace(/^P\.-S\.\s*:\s*/, "Et il a ajouté : "));
    if (!suivant()) return false; setEtat("repos"); L.classList.remove("lit"); return true;
  }
  async function ouvrir(premiere) {
    if (ouvert || !C) return; ouvert = damesEnCours = true; nouvelle = !!premiere; ecrire(); L.classList.add("ouvert"); tinter([1047, 1319, 1568, 2093]); await attendre(950); if (!ouvert) return;
    const fini = await lire(); if (fini && nouvelle) { finie = true; rpcAvec("courrier_lu", { mode: CLE }).catch(() => {}); }
    if (fini && nouvelle) { nouvelle = false; relire.hidden = false; await attendre(1400); if (ouvert) { fermer(true); } }
  }
  async function fermer(suite) {
    if (!ouvert) return; ouvert = damesEnCours = false; tour++; try { speechSynthesis.cancel(); } catch {} L.classList.remove("ouvert", "lit"); setEtat(enScene ? "parle" : "repos"); derniereActivite = Date.now();
    if (suite === true && C.suite) { encore = true; try { marmotte3D.une("joie"); } catch {} try { await parler(C.suite); } finally { encore = false; } if (etat === "parle" && !enScene) setEtat("repos"); } else if (nouvelle && !enScene) pli.hidden = false; // fermée avant la fin : l'enveloppe revient
  }
  async function annoncer() { // elle montre l'enveloppe
    if (!C || !pli.hidden || ouvert) return false; const mj = document.getElementById("jeux-menu"); if (mj) mj.hidden = true; vu = Date.now(); pli.hidden = false; tinter([1568, 2093, 2637]); try { marmotte3D.une("joie"); } catch {} await parler(C.annonce); if (etat === "parle" && !enScene && !ouvert) setEtat("repos"); return true;
  }
  // le matin de Noël : juste après le message, dans la même scène. Elle ne bloque jamais la suite.
  async function scene() {
    if (enScene || ouvert || finie || window.MODE_ATELIER) return false; let ok = false;
    try {
      if (!await Promise.race([lireEtat(), attendre(6000).then(() => false)])) return false; enScene = true; voileP.hidden = false; const doigt = new Promise((r) => { touche = r; }); await annoncer();
      let pris = !pli.hidden ? await Promise.race([doigt.then(() => true), attendre(14000).then(() => false)]) : true;
      if (!pris) { await parler("Touche l'enveloppe, mon copain !"); pris = !pli.hidden ? await Promise.race([doigt.then(() => true), attendre(14000).then(() => false)]) : true; }
      if (!pris && !pli.hidden) { await parler("Je l'ouvre pour toi !"); if (!pli.hidden) decacheter(); }
      const t0 = Date.now(); while ((ouvert || encore) && Date.now() - t0 < 150000) await attendre(300); ok = true;
    } catch {} finally { enScene = false; touche = null; voileP.hidden = true; pli.hidden = true; setEtat("parle"); derniereActivite = Date.now(); }
    return ok;
  }
  let encore = false; // la lettre est lue, elle dit encore un mot
  function decacheter() { const r = pli.getBoundingClientRect(); poudre(r.x + r.width / 2, r.y + r.height / 2, 22); pli.hidden = true; if (touche) touche(); ouvrir(true); }
  voileP.addEventListener("click", () => { if (!pli.hidden) pli.animate([{ transform: "scale(1)" }, { transform: "scale(1.25) rotate(6deg)" }, { transform: "scale(1)" }], { duration: 450 }); });
  pli.addEventListener("click", () => { if (ouvert || !["repos", "parle", "ecoute"].includes(etat)) return; if (etat === "ecoute") bouton.click(); try { speechSynthesis.cancel(); } catch {} decacheter(); });
  L.querySelector(".fermer").addEventListener("click", () => fermer()); L.querySelector(".relire").addEventListener("click", () => { if (!L.classList.contains("lit")) { papier.scrollTop = 0; lire(); } });
  relire.addEventListener("click", () => { document.getElementById("tresor").classList.remove("ouvert"); if (etat === "repos") ouvrir(false); });
  // au réveil et après chaque échange, comme les autres annonces ; le micro ne s'ouvre pas tant que l'enveloppe attend
  const avant = window.annonceTele; let demande = 0;
  window.annonceTele = async (f) => { const r = avant ? await avant(f) : false; if (r || f || window.MODE_ATELIER || finie || !libre() || !pli.hidden || Date.now() - demande < (quand().j === "2026-12-25" ? 12000 : 60000)) return r; demande = Date.now(); return await lireEtat() ? annoncer() : r; };
  if (!window.chemin) window.chemin = { attend: () => false }; const a = chemin.attend; chemin.attend = () => a() || (!pli.hidden && Date.now() - vu < 90000);
  if (!window.MODE_ATELIER) { setTimeout(lireEtat, 4000); }
  window.courrier = { scene, essai: async () => { fermer(); pli.hidden = true; await lireEtat(); return C ? annoncer() : false; }, etat: () => ({ enveloppe: !pli.hidden, ouvert, lit: L.classList.contains("lit"), relire: !relire.hidden }) };
})();
