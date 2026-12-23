/* ===== L'armoire de Marmotte : Aaron choisit ses habits, une seule chose par endroit ===== */
(() => {
  const PLACES = [
    { id: "tete", ico: "🎩", nom: "Tête", l: ["bonnet", "couronne", "cache", "chapeau_soir"] },
    { id: "yeux", ico: "👓", nom: "Yeux", l: ["lunettes"] },
    { id: "cou", ico: "🧣", nom: "Cou", l: ["echarpe_bleue", "echarpe_rouge", "noeud", "noeud_dore"] },
    { id: "corps", ico: "🧥", nom: "Habits", l: ["veste_noel", "smoking"] }];
  const NOMS = { bonnet: "Bonnet de Noël", couronne: "Couronne", cache: "Cache-oreilles", chapeau_soir: "Chapeau de soirée", lunettes: "Lunettes", echarpe_bleue: "Écharpe bleue", echarpe_rouge: "Écharpe rouge", noeud: "Nœud rouge", noeud_dore: "Nœud doré", veste_noel: "Manteau de Noël", smoking: "Smoking" };
  const COFFRE = { couronne: "tete", lunettes: "yeux", noeud: "cou" }; // gagnés dans les coffres au trésor
  const FETES = [["2026-12-24T17:00", "2026-12-27T00:00"], ["2026-12-31T17:00", "2027-01-02T00:00"]]; // ces soirs-là, elle met sa belle tenue toute seule
  const st = document.createElement("style"); st.textContent = `
#armoire-b{position:fixed;z-index:3;left:21px;bottom:128px;width:60px;height:60px;border-radius:50%;border:4px solid #fff;padding:7px;background:radial-gradient(circle at 35% 30%,#ffe3b8,#d99a4e);box-shadow:0 5px 0 #9a6426}
#armoire-b svg{width:100%;height:100%;display:block}#armoire-b:active{transform:translateY(4px);box-shadow:0 1px 0 #9a6426}#armoire-b[hidden]{display:none}
.ecoute #armoire-b,.reflechit #armoire-b,.parle #armoire-b,.dodo #armoire-b,.prepare #armoire-b{opacity:.4}
#armoire-b.brille{animation:armBrille 1s ease-in-out 6;opacity:1!important}@keyframes armBrille{50%{transform:scale(1.25);box-shadow:0 0 0 12px rgba(255,214,120,.65)}}
#armoire{position:fixed;z-index:7;left:0;right:0;bottom:0;padding:16px 14px calc(env(safe-area-inset-bottom) + 14px);background:repeating-linear-gradient(90deg,#8a5427 0 46px,#7d4a20 46px 48px);border-top:10px solid #a96b35;border-radius:26px 26px 0 0;box-shadow:0 -8px 24px rgba(0,0,0,.3);transform:translateY(105%);transition:transform .35s ease-out;visibility:hidden;overflow:hidden;box-sizing:border-box;display:flex;flex-direction:column}
#armoire.ouverte{transform:none;visibility:visible}
#armoire .porte{position:absolute;z-index:3;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#b97a40,#a4662f);border:6px solid #8a5427;box-sizing:border-box;transition:transform .7s .25s ease-in,visibility 0s .95s;pointer-events:none}
#armoire .porte::before{content:"";position:absolute;inset:12px;border:4px solid #8a5427;border-radius:12px}#armoire .porte::after{content:"";position:absolute;top:50%;width:15px;height:15px;border-radius:50%;background:#ffd257;box-shadow:0 2px 3px rgba(0,0,0,.4)}
#armoire .g{left:0;transform-origin:left}.porte.g::after{right:14px}#armoire .d{right:0;transform-origin:right}.porte.d::after{left:14px}
#armoire.ouverte .g,#armoire.ouverte .d{transform:scaleX(0);visibility:hidden}
#armoire .rayons{display:flex;gap:8px;padding-right:54px}#armoire .rayons button{flex:1;min-width:0;border:0;border-radius:14px;padding:6px 0 5px;font:inherit;font-size:13px;font-weight:bold;color:#5a3412;background:#e6c193}#armoire .rayons b{display:block;font-size:24px;line-height:1.1}
#armoire .rayons button.la{background:#fff3dc;box-shadow:0 0 0 3px #ffd257}
#armoire .fermer{position:absolute;z-index:2;right:12px;top:18px;width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:#e0523f;color:#fff;font-size:22px;font-weight:bold;padding:0}
#armoire .etagere{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px;padding:10px 8px 12px;background:linear-gradient(#5b3414,#6d411c);border-radius:14px;border-bottom:9px solid #b97a40;flex:1;align-content:center}
#armoire .habit{position:relative;border:3px solid transparent;border-radius:16px;background:#fbf0dc;padding:3px 2px 6px;font:inherit;font-size:12.5px;line-height:1.1;font-weight:bold;color:#5a3412;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between}
#armoire .habit img{width:100%;max-width:92px;aspect-ratio:1;object-fit:contain;display:block}#armoire .habit span{min-height:2.2em;display:flex;align-items:center;text-align:center}
#armoire .habit.mis{border-color:#58b947;background:#eaffdf}#armoire .habit.mis::after{content:"✓";position:absolute;right:-5px;top:-7px;width:26px;height:26px;line-height:26px;border-radius:50%;background:#58b947;color:#fff;font-size:17px}
#armoire .habit.secret{background:#8f6137;color:#fbe6c6}#armoire .habit.secret i{font-style:normal;font-size:44px;aspect-ratio:1;display:flex;align-items:center;justify-content:center;width:100%;max-width:92px}`;
  document.head.appendChild(st);
  const bouton = document.createElement("button"); bouton.id = "armoire-b"; bouton.setAttribute("aria-label", "L'armoire de Marmotte");
  bouton.innerHTML = '<svg viewBox="0 0 40 40"><rect x="6" y="3" width="28" height="32" rx="3" fill="#8a5427"/><rect x="9" y="6" width="10.4" height="26" rx="1.5" fill="#c98a4b"/><rect x="20.6" y="6" width="10.4" height="26" rx="1.5" fill="#c98a4b"/><circle cx="17.2" cy="19.5" r="1.5" fill="#ffd257"/><circle cx="22.8" cy="19.5" r="1.5" fill="#ffd257"/><rect x="8" y="35" width="4" height="3" fill="#6d411c"/><rect x="28" y="35" width="4" height="3" fill="#6d411c"/></svg>';
  const pan = document.createElement("div"); pan.id = "armoire"; pan.innerHTML = '<div class="rayons"></div><button class="fermer" aria-label="Fermer l\'armoire">✕</button><div class="etagere"></div><div class="porte g"></div><div class="porte d"></div>';
  document.body.append(bouton, pan);
  const maintenant = () => { const q = quand(), h = Math.floor(q.h), m = Math.floor((q.h - h) * 60 + 1e-6); return `${q.j}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`; };
  let choix = {}, noelE = {}, place = "tete", ouverte = false, envoi = null, lu = false, enCours = false; // choix : { tete: { v: "bonnet", t: "2026-12-26T10:00" }, … } ; v = "rien" si Aaron l'a enlevé
  const coffre = (c) => !!(typeof coffres !== "undefined" && coffres && coffres.accessoires.some((a) => a.code === c));
  function gagne(id) {
    if (window.MODE_ATELIER && window.armoire && armoire.tout) return true; const m = maintenant();
    if (id === "lunettes") return coffre(id) || m >= FETES[1][0]; if (COFFRE[id]) return coffre(id);
    if (id === "echarpe_rouge") return !!noelE.echarpe; if (id === "veste_noel") return m >= FETES[0][0];
    if (id === "chapeau_soir" || id === "smoking" || id === "noeud_dore") return m >= FETES[1][0]; return true;
  }
  function appliquer() { // un choix fait avant la fête attend la fin de la fête
    if (!window.marmotte3D || !marmotte3D.habiller) return; const m = maintenant(), f = FETES.find(([a, b]) => m >= a && m < b), r = {};
    for (const [p, c] of Object.entries(choix)) if (c && c.v && (!f || c.t >= f[0]) && (c.v === "rien" || gagne(c.v))) r[p] = c.v;
    marmotte3D.habiller(r); if (ouverte) dessiner();
  }
  async function lire() {
    if (envoi) return; // un choix tout neuf va partir : on ne l'écrase pas
    try { const [a, b] = await Promise.all([rpcAvec("garde_robe", {}), rpcAvec("noel_etat", {})]); if (envoi) return; if (a && typeof a === "object") choix = a; if (b && typeof b === "object") noelE = b; lu = true; } catch {}
    appliquer();
  }
  function garder() { clearTimeout(envoi); envoi = setTimeout(async () => { try { await rpcAvec("garde_robe", { choix }); } catch {} envoi = null; }, 1200); }
  const porteCoffre = async (code, porte) => { const a = typeof coffres !== "undefined" && coffres && coffres.accessoires.find((x) => x.code === code); if (!a || !!a.porte === porte) return; try { const r = await appelCoffre({ action: "coffre_accessoire", code, porte }); majCoffres(r); } catch {} };
  function choisir(p, v) {
    choix = { ...choix, [p]: { v, t: maintenant() } }; appliquer(); garder();
    for (const [code, pl] of Object.entries(COFFRE)) if (pl === p) porteCoffre(code, code === v); // Marmotte sait ce qu'elle porte
  }
  function dessiner() {
    const act = window.marmotte3D && marmotte3D.tenueActuelle ? marmotte3D.tenueActuelle() : {};
    pan.querySelector(".rayons").innerHTML = PLACES.map((p) => `<button data-p="${p.id}" class="${p.id === place ? "la" : ""}"><b>${p.ico}</b>${p.nom}</button>`).join("");
    pan.querySelector(".etagere").innerHTML = PLACES.find((p) => p.id === place).l.map((h) => gagne(h)
      ? `<button class="habit ${act[place] === h ? "mis" : ""}" data-h="${h}"><img src="armoire/${h}.webp?v=1" alt=""><span>${NOMS[h]}</span></button>`
      : `<button class="habit secret" data-s="${h}" aria-label="Encore secret"><i>❓</i><span>Surprise !</span></button>`).join("");
  }
  const hasard = (l) => l[Math.floor(Math.random() * l.length)];
  function taille() { const r = document.getElementById("m3d").getBoundingClientRect(); pan.style.minHeight = Math.max(250, Math.min(innerHeight * .44, innerHeight - r.bottom + 14)) + "px"; }
  function ouvrir() {
    derniereActivite = Date.now(); if (etat !== "repos" || enCours || (typeof histoireEnCours !== "undefined" && histoireEnCours) || verifierDodo()) return;
    if (!voixDebloquee) { reveiller(); return; }
    bouton.classList.remove("brille"); ouverte = true; taille(); dessiner(); pan.classList.add("ouverte"); lire(); dire("Mon armoire ! Tu m'aides à choisir mes habits ?"); marmotte3D.une("joie");
  }
  function fermer(muet) { if (!ouverte) return; ouverte = false; pan.classList.remove("ouverte"); derniereActivite = Date.now(); if (!muet && etat === "repos") { dire("Merci Aaron ! Je suis toute belle !"); marmotte3D.une("danse"); } }
  bouton.addEventListener("click", ouvrir);
  pan.addEventListener("click", (e) => {
    derniereActivite = Date.now(); const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("fermer")) return fermer(); if (b.dataset.p) { place = b.dataset.p; dessiner(); return; }
    if (b.dataset.s) { dire(COFFRE[b.dataset.s] ? "Celui-là, il se cache dans un coffre au trésor !" : "Chut… Celui-là, c'est encore une surprise !"); marmotte3D.une("non"); return; }
    if (b.dataset.h) { const h = b.dataset.h, mis = marmotte3D.tenueActuelle()[place] === h; choisir(place, mis ? "rien" : h);
      if (mis) dire(hasard(["Hop, je l'enlève !", "Voilà, c'est rangé !"])); else { dire(hasard(["Oh, ça me va trop bien !", "J'adore ! Regarde comme je suis jolie !", "Tu as bon goût, Aaron !", "Trop chic !"])); marmotte3D.une(hasard(["joie", "applaudit", "danse"])); } }
  });
  setInterval(() => { if (ouverte && etat !== "repos") fermer(true); }, 500); // sieste, appel, histoire… l'armoire se referme
  // présentation, une seule fois
  window.annonceArmoire = async () => {
    if (enCours || ouverte || !voixDebloquee || document.hidden || damesEnCours || chronoEnCours || oeufEnCours || videoEnCours || !window.marmotte3D || !lu) return false;
    try { if ((await rpcAvec("annonce_a_faire", { nom: "armoire" })) !== true) return false; await rpcAvec("annonce_faite", { nom: "armoire" }); } catch { return false; }
    enCours = true; derniereActivite = Date.now(); bouton.classList.add("brille"); marmotte3D.une("joie"); const t = "Aaron, regarde ! J'ai une armoire à moi, maintenant ! Touche-la, et c'est toi qui choisis mes habits !";
    try { setEtat("parle"); dire(t); await jouer(null, t); } finally { enCours = false; } setTimeout(() => bouton.classList.remove("brille"), 9000); return true;
  };
  window.armoire = { ouvrir, fermer, choisir, lire, appliquer, gagne, choix: () => choix, reset: () => { choix = {}; noelE = {}; clearTimeout(envoi); envoi = null; fermer(true); }, noelEtat: (e) => { noelE = e || {}; appliquer(); },
    oublier: (p) => { if (choix[p]) { choix = { ...choix }; delete choix[p]; garder(); } appliquer(); }, // un cadeau vient d'être ouvert : elle le met tout de suite
    suit: (code, porte) => { if (COFFRE[code]) { choix = { ...choix, [COFFRE[code]]: { v: porte ? code : "rien", t: maintenant() } }; if (!porte) delete choix[COFFRE[code]]; garder(); appliquer(); } } }; // mis ou enlevé depuis le coffre au trésor
  (async () => { for (let i = 0; i < 100 && !(window.marmotte3D && marmotte3D.habiller); i++) await new Promise((r) => setTimeout(r, 150)); await lire(); })();
  setInterval(() => { if (!document.hidden) lire(); }, 60000); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") lire(); });
  for (const p of PLACES) for (const h of p.l) new Image().src = "armoire/" + h + ".webp?v=1";
})();
