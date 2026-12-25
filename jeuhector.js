/* ===== « Hector au village » dans le menu des jeux : le cadeau de Nouvel An, une fois qu'ils habitent au village ===== */
(function () {
  const ATELIER = !!window.MODE_ATELIER, CLE = (ATELIER ? "atelier." : "marmotte.") + "jeuHector", $ = (i) => document.getElementById(i), menu = $("jeux-menu"), z = () => { derniereActivite = Date.now(); };
  document.head.insertAdjacentHTML("beforeend", "<style>#hector-village{border-radius:50%;border:4px solid #fff;font-size:29px;line-height:1;padding:0;background:radial-gradient(circle at 35% 30%,#dcf7c6,#4fa85a);box-shadow:0 5px 0 #2f7a3c}#jeux-menu{max-height:calc(100dvh - 222px);overflow-y:auto;overscroll-behavior:contain}</style>");
  const l = document.createElement("div"), b = document.createElement("button"), s = document.createElement("span"); l.className = "ligne"; l.dataset.jeu = "village"; l.hidden = true; b.id = "hector-village"; b.textContent = "🦖"; b.setAttribute("aria-label", "Jouer avec Hector dans le village"); s.textContent = "Hector au village"; s.addEventListener("click", () => b.click()); l.append(b, s); menu.insertBefore(l, menu.querySelector('[data-jeu="devoirs"]'));
  const lis = () => { try { return localStorage.getItem(CLE); } catch { return null; } }, garde = (v) => { try { if (v) localStorage.setItem(CLE, v); else localStorage.removeItem(CLE); } catch {} };

  // ---------- on joue ----------
  let ouvre = false;
  async function ouvrir() {
    z(); if (ouvre || etat !== "repos" || damesEnCours || videoEnCours || verifierDodo()) return; ouvre = true; menu.hidden = true; debloquerVoix();
    try { if (!ctxAudio) ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); ctxAudio.resume(); } catch {} // pendant l'appui, sinon l'iPhone reste muet
    let ok = false; try { if (!window.villageJeu) { dire("Hector arrive !"); await voyage.jeu(); } ok = await villageJeu.ouvrir(); } catch (e) { console.warn("jeu d'Hector : " + e); }
    ouvre = false; if (ok) bulle.classList.add("vide"); else dire("Oh ! Il y a trop de neige sur le chemin… On réessaie dans un petit moment ?");
  }
  b.addEventListener("click", ouvrir);
  for (const n of ["pointerdown", "pointermove"]) addEventListener(n, () => { const v = $("vil-jeu"); if (v && !v.hidden) z(); }, { capture: true, passive: true }); // il joue : le temps compte
  addEventListener("village", async (e) => {
    if (e.detail === "ferme") { z(); try { if (!verifierDodo()) setEtat("repos"); } catch {} return; }
    if (e.detail !== "fini") return; const p = document.querySelector("#vil-fin p"); let t = "Hector a trouvé les 10 noisettes !"; p.textContent = t.replace(/ (\d|noisettes|!)/g, "\u00a0$1"); // une étoile, comme pour les autres jeux
    try { const r = await rpcAvec("jeux_fin", { jeu: "village", gagne: true }); if (r && r.etoile) { t += " Voilà une étoile pour toi ! ⭐"; if (r.etoiles != null) afficherEtoiles(r.etoiles); } else if (r) t += " Tu as déjà tes 3 étoiles des jeux pour aujourd'hui, mais bravo quand même !"; } catch {} p.textContent = t.replace(/ ([!⭐])/g, "\u00a0$1");
  });

  // ---------- Marmotte l'annonce une seule fois, puis il reste dans les jeux ----------
  const T1 = "Aaron ! Hector et moi, on a un cadeau de Nouvel An pour toi ! Maintenant, tu peux te promener dans tout le village avec Hector ! Regarde bien le bouton des jeux… Abracadabra !", T2 = "Voilà ! Hector court là où tu poses ton doigt, et il sait sauter ! Il cherche mes dix noisettes. Appuie dessus pour jouer avec lui !";
  let enCours = false; const ouverte = () => surprises.ouverte("jeu_hector") && voyage.fait() === true, grands = () => { try { return verrou.etat().qui === "papoume"; } catch { return false; } };
  async function regarder() { if (!l.hidden || enCours || !ouverte()) return; try { if (await rpcAvec("annonce_a_faire", { nom: "jeu_hector" }) === false && !enCours) { l.hidden = false; garde("1"); } } catch {} }
  window.annonceJeuHector = async () => {
    if ((ATELIER && !jeuHector.essai) || enCours || !l.hidden || !ouverte() || grands() || !voixDebloquee || document.hidden || damesEnCours || chronoEnCours || oeufEnCours || videoEnCours || histoireEnCours) return false;
    let r = null; try { r = await rpcAvec("annonce_a_faire", { nom: "jeu_hector" }); } catch { return false; } if (r === false) { l.hidden = false; garde("1"); } if (r !== true || enCours) return false;
    enCours = true; z(); voyage.preparer().catch(() => {}); try { marmotte3D.une("joie"); } catch {} setEtat("parle"); dire(T1); await jouer(null, T1); // pendant qu'elle parle, le jeu se charge
    try { await rpcAvec("annonce_faite", { nom: "jeu_hector" }); } catch {} garde("1"); montrerJeu("village"); try { marmotte3D.une("applaudit"); } catch {} dire(T2); await jouer(null, T2); z(); enCours = false; return true;
  };
  window.jeuHector = { essai: false, ouvrir, encore: () => !verifierDodo(), visible: () => !l.hidden, regarder, reset: () => { l.hidden = true; enCours = false; garde(null); } };
  if (ATELIER || lis() === "1") l.hidden = false; setTimeout(regarder, 5000); setInterval(regarder, 60000);
})();
