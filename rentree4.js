/* ===== La pré-rentrée : la veille de l'école, Lapinouchou emmène Marmotte, Hector et Aaron visiter l'école des marmottes ===== */
(function () {
  const MATIN = 8, SOIR = 19.4, ECOLE = "2027-01-04", SCENE = "./visite4.js?v=5"; // la date est gardée dans la base (surprises)
  const ATELIER = !!window.MODE_ATELIER, cle = (k) => (ATELIER ? "atelier." : "marmotte.") + k, lis = (k) => { try { return localStorage.getItem(cle(k)); } catch { return null; } }, garde = (k, v) => { try { if (v === null) localStorage.removeItem(cle(k)); else localStorage.setItem(cle(k), v); } catch {} };
  let fait = null, enCours = false, pretes = false, chargement = null, rate = 0; // fait : vrai, faux, ou rien tant qu'on ne sait pas
  const auto = () => !ATELIER || rentree.essai, pause = (ms) => new Promise((r) => setTimeout(r, ms));

  async function regarder() { // la base le sait, pour tous les téléphones
    if (fait || enCours) return fait; try { if (!surprises.prete()) await surprises.lire(); const r = await rpcAvec("annonce_a_faire", { nom: "rentree" }); if (typeof r === "boolean" && !enCours && surprises.prete()) fait = !r; } catch {} return fait;
  }
  function preparer() { // tout est rangé d'avance dans le téléphone, dès la veille
    if (pretes) return Promise.resolve(true); if (chargement) return chargement;
    return chargement = (async () => {
      try {
        if (!await voyage.preparer()) return false; await import(SCENE); for (let i = 0; i < 40 && !window.visite; i++) await pause(50); const l = visite.fichiers(); let bon = 0;
        for (let i = 0; i < l.length; i += 4) bon += (await Promise.all(l.slice(i, i + 4).map(async (f) => { try { const r = await fetch(f); if (!r.ok) return 0; await r.arrayBuffer(); return 1; } catch { return 0; } }))).reduce((a, b) => a + b, 0);
        return pretes = bon === l.length;
      } catch (e) { console.warn("rentrée : " + e); return false; } finally { chargement = null; }
    })();
  }
  const ferme = () => { try { return verrou.etat().visible; } catch { return false; } }, grands = () => { try { return verrou.etat().qui === "papoume"; } catch { return false; } }; // avec le code des grands, la visite attend Aaron
  const libre = () => { try { return voixDebloquee && !document.hidden && !ferme() && !grands() && !damesEnCours && !chronoEnCours && !oeufEnCours && !videoEnCours && !histoireEnCours; } catch { return false; } };
  function moment() { // le dimanche dès 8 h ; s'il n'est pas venu, un soir après l'école, quand Marmotte est rentrée et a raconté sa leçon
    const { j, h } = quand(); if (!surprises.ouverte("rentree") || voyage.fait() !== true || h < MATIN || h >= SOIR) return false; const E = window.ecoleTest && ecoleTest.etat(); if (!E || !E.faits || !E.faits.annonce || ecoleTest.absente()) return false;
    if (j >= ECOLE && h < 16.5 && ![0, 6].includes(new Date(j + "T12:00:00Z").getUTCDay())) return false; return !ecoleTest.classe(j) || !!E.faits["lecon_" + j];
  }
  // si la visite n'a pas pu aller au bout (téléphone éteint, panne), Marmotte la raconte simplement
  async function enCourt(veille) {
    const t = veille ? "Aaron ! Lapinouchou m'a fait visiter l'école ! J'ai quatre nouveaux copains : Praline, Flocon, Piquou et Filou ! Et tu sais quoi ? Ma maîtresse est une chouette ! Elle s'appelle Mademoiselle Douceplume, et elle est très gentille. Maintenant, je n'ai plus peur du tout pour demain !"
      : "Aaron, tu sais quoi ? À l'école, j'ai quatre nouveaux copains : Praline, Flocon, Piquou et Filou ! Et ma maîtresse est une chouette ! Elle s'appelle Mademoiselle Douceplume, et elle est très gentille !";
    videoEnCours = true; try { setEtat("parle"); marmotte3D.une("joie"); dire(t); await Promise.race([jouer(null, t), pause(40000)]); } finally { videoEnCours = false; }
  }
  function surveiller() { // si plus rien ne bouge pendant longtemps, on passe à la suite
    let vu = "", ou = "", t = Date.now(), b = t; const id = setInterval(() => {
      const H = window.histoireLapin, n = Date.now(); if (!H || !H.enCours()) return; const sac = H._.attendSac(), m = JSON.stringify(H._.texte()) + sac; let p = ""; try { const q = villageJeu.tete("marmotte"); p = q ? Math.round(q.x) + "/" + Math.round(q.y) : ""; } catch {}
      if (m !== vu || sac || document.hidden || ferme()) { vu = m; t = b = n; } if (p !== ou) { ou = p; b = n; }
      if (n - b > 45000 || n - t > 120000) { console.warn("rentrée : visite arrêtée, on passe à la suite"); t = b = n; H.passer(); }
    }, 2500); return () => clearInterval(id);
  }
  window.annonceRentree = async () => {
    if (!auto() || enCours || fait || !libre() || Date.now() - rate < 60000 || !window.marmotte3D || !marmotte3D.monde || !marmotte3D.dino.present()) return false;
    try { if (window.ecoleTest && !ecoleTest.etat() && surprises.ouverte("rentree")) await ecoleTest.lire(); } catch {} if (!moment()) return false;
    if (await regarder() !== false || !libre() || enCours) return false; const essais = +(lis("rentree_essais") || 0);
    if (essais < 2 && !pretes) { preparer(); return false; } // on finit de tout charger, et on part juste après
    enCours = true; derniereActivite = Date.now(); garde("rentree_essais", essais + 1); rpcAvec("annonce_faite", { nom: "rentree_debut" }).catch(() => {}); // Marmotte saura en parler tout de suite après
    const veille = quand().j < ECOLE, fin = surveiller(); try { if (essais >= 2 || !await visite.jouer(veille)) await enCourt(veille); } catch (e) { console.warn("rentrée : " + e); rate = Date.now(); videoEnCours = enCours = false; return false; } finally { fin(); }
    fait = true; enCours = false; garde("rentree_essais", null); derniereActivite = Date.now();
    (async () => { for (let i = 0; i < 8; i++) { try { if (await rpcAvec("annonce_faite", { nom: "rentree" }) === true) return; } catch {} await pause(4000); } })();
    return true;
  };
  const ecole = window.annonceEcole; let depuis = 0; // le soir : la visite d'abord, le sac à préparer ensuite (mais il ne l'attend pas plus de 4 minutes)
  if (ecole) window.annonceEcole = async () => { if (auto() && !fait && moment()) { depuis = depuis || Date.now(); if (Date.now() - depuis < 240000) return false; } return ecole(); };
  window.rentree = { essai: false, fait: () => fait, regarder, preparer, pretes: () => pretes, moment, reset: () => { fait = null; enCours = false; rate = 0; garde("rentree_essais", null); } };
  addEventListener("click", () => { if (fait || enCours || !auto() || !surprises.ouverte("rentree") || !moment()) return; try { navigator.wakeLock.request("screen").then((v) => setTimeout(() => v.release().catch(() => {}), 60000)).catch(() => {}); } catch {} }, true); // l'iPhone n'accepte de garder l'écran allumé qu'après un vrai appui
  setTimeout(async () => { if (auto() && surprises.bientot("rentree") && await regarder() === false) preparer(); }, 9000); // dès la veille
  setInterval(async () => { // Lapinouchou attend sagement qu'Aaron soit là, et qu'il ne joue pas
    if (!auto() || enCours || fait || !surprises.ouverte("rentree")) return; if (fait === null) await regarder(); if (fait !== false || !moment()) return; if (!pretes && +(lis("rentree_essais") || 0) < 2) { preparer(); return; }
    if (etat !== "repos" || reveilEnCours || !libre() || Date.now() - derniereActivite < (quand().j < ECOLE ? 4000 : 20000)) return; if (await annonceRentree() && !verifierDodo()) setEtat("repos");
  }, 6000);
})();
