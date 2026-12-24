/* ===== La magie de la télé, et le compte des dodos ===== */
(() => {
  const mode = window.MODE_ATELIER ? "essai" : "vrai", attendre = (ms) => new Promise((r) => setTimeout(r, ms));
  let enCours = false, dernier = 0;
  const pas = (vers, id) => rpcAvec("tele_pas", { mode, vers, id }).catch(() => null), lire = () => rpcAvec("tele_etat", { mode, qui: "marmotte" });
  async function parler(t) { setEtat("parle"); dire(t); await Promise.race([jouer(null, t).catch(() => {}), attendre(30000)]); }
  const voile = document.createElement("div"); voile.style.cssText = "position:fixed;inset:0;z-index:2147482000;display:none;touch-action:none"; document.body.appendChild(voile); // pendant le message, rien ne se touche
  async function magie(apres, film, duree) { // la poussière d'étoiles devient un message du Père Noël, elle l'envoie sur la télé, et elle écoute avec lui
    const id = await pas("go", film ? 1 : 0); if (!id) return false; const geste = (g) => { try { marmotte3D.une(g); } catch {} }, poudre = (oui) => { try { noelLien.poussiere(oui); } catch {} };
    videoEnCours = true; voile.style.display = "block"; let vu = false, veille = null, ecoute = 0; try { veille = await navigator.wakeLock.request("screen"); } catch {}
    try {
      poudre(true); geste("ramasse"); await parler("Aaron, regarde ! Il reste de la poussière d'étoiles !");
      geste("applaudit"); await parler("Oh ! La poussière d'étoiles vient de se transformer… en message du Père Noël !");
      geste("joie"); await parler("J'ai une super idée, Aaron ! Regarde la télé !");
      poudre(false); await pas("video", id); await parler("Je t'envoie le message directement dessus ! Ça va être super !"); setEtat("prepare"); dire("Chut… j'écoute avec toi !"); libelle.textContent = "J'écoute…"; // la télé s'ouvre juste après « Regarde la télé ! »
      geste("ecoute"); ecoute = setInterval(() => geste("ecoute"), 6000);
      const debut = Date.now(); let tJoue = 0;
      while (Date.now() - debut < (duree + 135) * 1000) {
        await attendre(1500); derniereActivite = Date.now(); let e = null; try { e = await lire(); } catch {}
        if (e) { if (e.id !== id || e.etape === "rate") break; if (e.etape === "fini") { vu = true; break; } if (e.etape === "joue" && !tJoue) tJoue = Date.now(); }
        if (tJoue && Date.now() - tJoue > (duree + 18) * 1000) { vu = true; await pas("fini", id); break; } // même si la télé n'a pas pu dire « fini »
        if (!tJoue && Date.now() - debut > 30000) break;
      }
      clearInterval(ecoute);
      if (vu) { await attendre(900); geste("joie"); for (const t of apres.split("|")) await parler(t); geste("danse"); await attendre(1800); }
      else await parler("Oh… le message s'est envolé ! Il va sûrement revenir tout à l'heure.");
    } finally { clearInterval(ecoute); poudre(false); try { veille && veille.release(); } catch {} voile.style.display = "none"; videoEnCours = false; derniereActivite = Date.now(); } return true;
  }
  const libre = () => !enCours && voixDebloquee && !document.hidden && !damesEnCours && !chronoEnCours && !oeufEnCours && !videoEnCours && !!window.marmotte3D;
  const APRES_ESSAI = "Tu as vu passer l'étoile filante ? L'essai est réussi !";
  async function envoyer(patient) { let r = await lire(); for (let i = 0; patient && r && !r.tele && r.recente && i < 5; i++) { await attendre(2000); r = await lire(); } if (!r || !r.tele || !r.phrases || (mode === "vrai" && r.etape === "fini")) return false; const film = mode === "essai" && !!window.teleFilm; return magie(mode === "vrai" || film ? r.phrases.apres : APRES_ESSAI, film, +r.phrases.duree || 127); }
  window.messageEtoiles = async () => { // juste après le jeu des échelles (rien si l'app de la télé n'est pas ouverte)
    if (!libre()) return false; enCours = true; try { return await envoyer(true); } catch { return false; } finally { enCours = false; } };
  window.annonceTele = async (forcer) => { // rattrapage si la télé n'était pas prête, et le compte des dodos chaque matin
    if (!libre() || (mode === "essai" && !forcer) || (!forcer && Date.now() - dernier < 4000)) return false; dernier = Date.now(); enCours = true;
    try {
      if (!forcer && !matin()) { const r = await lire(); if (!r || !r.dodos) return false; await pas("dodos", 0); try { marmotte3D.une("joie"); } catch {} await parler(r.dodos.phrase); return true; }
      if (!forcer && !(window.noelLien && noelLien.magieFaite())) return false; // seulement quand les paquets et la magie sont passés
      return await envoyer();
    } catch { return false; } finally { enCours = false; }
  };
  const matin = () => { const q = quand(); return q.j === "2026-12-25" && q.h >= 3; };
  setInterval(async () => { if (mode === "vrai" && matin() && etat === "repos" && libre() && await annonceTele() && !verifierDodo()) setEtat("repos"); }, 5000); // le 25 : dès que la télé est prête
})();
