/* ===== Le voyage : le 28 décembre, Lapinouchou vient chercher Marmotte et Hector. Ensuite, ils habitent au village des marmottes ===== */
(function () {
  const MATIN = 8, SOIR = 19.4, ECOLE = "2027-01-04", JEU = "./village4.js?v=1", FILM = "./histoire8.js?v=4"; // la date est gardée dans la base (surprises) ; les jours d'école, on attend la fin de la classe
  const ATELIER = !!window.MODE_ATELIER, cle = (k) => (ATELIER ? "atelier." : "marmotte.") + k, lis = (k) => { try { return localStorage.getItem(cle(k)); } catch { return null; } }, garde = (k, v) => { try { if (v === null) localStorage.removeItem(cle(k)); else localStorage.setItem(cle(k), v); } catch {} };
  let fait = null, enCours = false, pretes = false, chargement = null, rate = 0; // fait : vrai, faux, ou rien tant qu'on ne sait pas
  const auto = () => !ATELIER || voyage.essai, pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const emmenage = async () => { try { if (window.decorVivant && !decorVivant.actif()) await decorVivant.ouvrir(); } catch {} };
  if (!ATELIER && lis("village") === "1") emmenage(); // ils y habitent déjà : tout de suite le bon décor

  async function regarder() { // la base le sait, pour tous les téléphones
    if (fait || enCours) return fait; try { if (!surprises.prete()) await surprises.lire(); const r = await rpcAvec("annonce_a_faire", { nom: "voyage" }); if (typeof r !== "boolean" || enCours || !surprises.prete()) return fait; fait = !r && surprises.ouverte("village"); } catch { return fait; }
    if (fait) { garde("village", "1"); emmenage(); } else if (!ATELIER && lis("village") === "1") { garde("village", null); try { decorVivant.fermer(); } catch {} } return fait;
  }
  // tout est rangé d'avance dans le téléphone : l'histoire ne s'arrête jamais pour charger
  const FICHIERS = ["modeles/lapin.glb?v=1", "modeles/hector.glb?v=1", "modeles/cartable_dos.glb?v=1", "modeles/cartable.glb?v=1", "village/sapin_noel.glb?v=1", "decor/hiver_jour.webp?v=1", "decor/hiver_nuit.webp?v=1", "decor/masque.webp?v=1", "decor/masque2.webp?v=1", "decor/nuages.webp?v=1", "decor/enfants.webp?v=1", "decor/enfants.json?v=1"];
  function preparer() {
    if (pretes) return Promise.resolve(true); if (chargement) return chargement;
    return chargement = (async () => {
      try {
        await Promise.all([import(JEU), import(FILM)]); for (let i = 0; i < 40 && !(window.villageJeu && window.histoireLapin); i++) await pause(50);
        const l = [...new Set(FICHIERS.concat(villageJeu.fichiers(), histoireLapin.fichiers()))]; let bon = 0;
        for (let i = 0; i < l.length; i += 4) bon += (await Promise.all(l.slice(i, i + 4).map(async (f) => { try { const r = await fetch(f); if (!r.ok) return 0; await r.arrayBuffer(); return 1; } catch { return 0; } }))).reduce((a, b) => a + b, 0);
        return pretes = bon === l.length;
      } catch (e) { console.warn("voyage : " + e); return false; } finally { chargement = null; }
    })();
  }
  const ferme = () => { try { return verrou.etat().visible; } catch { return false; } }, grands = () => { try { return verrou.etat().qui === "papoume"; } catch { return false; } }; // avec le code des grands, l'histoire attend Aaron
  const libre = () => { try { return voixDebloquee && !document.hidden && !ferme() && !grands() && !damesEnCours && !chronoEnCours && !oeufEnCours && !videoEnCours && !histoireEnCours; } catch { return false; } };
  function moment() { const { j, h } = quand(); return surprises.ouverte("village") && h >= (j >= ECOLE && ![0, 6].includes(new Date(j + "T12:00:00Z").getUTCDay()) ? 16.5 : MATIN) && h < SOIR; }

  // si l'histoire n'a pas pu aller au bout (téléphone éteint, panne), Marmotte la raconte simplement
  async function enCourt(partis) {
    const t = partis ? "Et voilà ! On a traversé toute la montagne, et nous voilà arrivés au village des marmottes ! C'est Lapinouchou qui nous a montré le chemin. Regarde comme c'est beau, ici ! C'est notre nouvelle maison !"
      : "Aaron ! Tu ne devineras jamais ! Un petit lapin est venu me chercher. Il s'appelle Lapinouchou ! Il m'a invitée à habiter dans son village, avec Hector. Voilà pourquoi le Père Noël m'a offert un sac à dos : c'était pour partir en voyage ! Regarde comme c'est beau, ici !";
    videoEnCours = true; try { setEtat("parle"); marmotte3D.une("joie"); await emmenage(); dire(t); await Promise.race([jouer(null, t), pause(40000)]); } finally { videoEnCours = false; }
  }
  function surveiller() { // si plus rien ne bouge pendant longtemps, on passe à la suite
    let vu = "", ou = "", t = Date.now(), b = t; const id = setInterval(() => {
      const H = window.histoireLapin, n = Date.now(); if (!H || !H.enCours()) return; const sac = H._.attendSac(), m = JSON.stringify(H._.texte()) + sac; let p = ""; try { const q = villageJeu.tete("marmotte"); p = q ? Math.round(q.x) + "/" + Math.round(q.y) : ""; } catch {}
      if (m !== vu || sac || document.hidden || ferme()) { vu = m; t = b = n; } if (p !== ou) { ou = p; b = n; }
      if (n - b > 45000 || n - t > 120000) { console.warn("voyage : histoire arrêtée, on passe à la suite"); t = b = n; H.passer(); }
    }, 2500); return () => clearInterval(id);
  }
  window.annonceVoyage = async () => {
    if (!auto() || enCours || fait || !moment() || !libre() || Date.now() - rate < 60000 || !window.marmotte3D || !marmotte3D.monde || !marmotte3D.dino.present()) return false;
    if (await regarder() !== false || !libre() || enCours) return false; const essais = +(lis("voyage_essais") || 0);
    if (essais < 2 && !pretes) { preparer(); return false; } // on finit de tout charger, et on part juste après
    enCours = true; derniereActivite = Date.now(); garde("voyage_essais", essais + 1); rpcAvec("annonce_faite", { nom: "voyage_debut" }).catch(() => {}); // Marmotte saura en parler tout de suite après
    const fin = surveiller(); try { if (essais >= 2) await enCourt(false); else if (!await histoireLapin.jouer()) await enCourt(true); } catch (e) { console.warn("voyage : " + e); rate = Date.now(); videoEnCours = enCours = false; return false; } finally { fin(); }
    fait = true; enCours = false; garde("village", "1"); garde("voyage_jour", quand().j); garde("voyage_essais", null); derniereActivite = Date.now(); emmenage();
    (async () => { for (let i = 0; i < 8; i++) { try { if (await rpcAvec("annonce_faite", { nom: "voyage" }) === true) return; } catch {} await pause(4000); } })();
    return true;
  };
  window.voyage = { essai: false, fait: () => fait, regarder, preparer, pretes: () => pretes, jeu: async () => { await import(JEU); for (let i = 0; i < 60 && !window.villageJeu; i++) await pause(50); },
    ecole: (j) => (ATELIER && !voyage.essai) || (fait === true && (lis("voyage_jour") !== j || j >= "2027-01-02")), // l'école : seulement après le voyage, et pas le même jour (sauf si la rentrée est tout près)
    reset: () => { fait = null; enCours = false; rate = 0; for (const k of ["village", "voyage_jour", "voyage_essais"]) garde(k, null); } };
  addEventListener("click", () => { if (fait || enCours || !auto() || !moment()) return; try { navigator.wakeLock.request("screen").then((v) => setTimeout(() => v.release().catch(() => {}), 60000)).catch(() => {}); } catch {} }, true); // l'iPhone n'accepte de garder l'écran allumé qu'après un vrai appui
  setTimeout(async () => { if (auto() && await regarder() === false && surprises.bientot("village")) setTimeout(preparer, 6000); }, 2500); // dès la veille
  setInterval(async () => { // il attend sagement qu'Aaron soit là, et qu'il ne joue pas
    if (!auto() || enCours) return; if (fait === null) await regarder(); if (fait !== false || !moment()) return; if (!pretes && +(lis("voyage_essais") || 0) < 2) { preparer(); return; }
    if (etat !== "repos" || reveilEnCours || !libre() || Date.now() - derniereActivite < 4000) return; if (await annonceVoyage() && !verifierDodo()) setEtat("repos");
  }, 6000);
})();
