/* ===== La magie de la télé, et le compte des dodos ===== */
(() => {
  const mode = window.MODE_ATELIER ? "essai" : "vrai", attendre = (ms) => new Promise((r) => setTimeout(r, ms));
  let enCours = false, dernier = 0;
  const pas = (vers, id) => rpcAvec("tele_pas", { mode, vers, id }).catch(() => null), lire = () => rpcAvec("tele_etat", { mode, qui: "marmotte" });
  async function parler(t) { setEtat("parle"); dire(t); await Promise.race([jouer(null, t).catch(() => {}), attendre(30000)]); }
  async function magie(ph) { // elle sent la magie, la télé démarre, elle regarde avec lui, puis elle saute de joie
    const id = await pas("go", 0); if (!id) return false; const geste = (g) => { try { marmotte3D.une(g); } catch {} };
    videoEnCours = true; let vu = false;
    try {
      geste("ecoute"); await parler(ph.avant); await pas("video", id); setEtat("prepare"); dire("Chut… regarde la télé !");
      const debut = Date.now(); let joue = false;
      while (Date.now() - debut < 260000) { await attendre(1500); derniereActivite = Date.now(); let e; try { e = await lire(); } catch { continue; } if (!e || e.id !== id) break; if (e.etape === "joue") joue = true; if (e.etape === "fini") { vu = true; break; } if (!joue && Date.now() - debut > 25000) break; if (joue && !e.tele && Date.now() - debut > 160000) { vu = true; break; } }
      if (vu) { await attendre(900); geste("joie"); await parler(ph.apres); geste("danse"); await attendre(1500); }
      else await parler("Oh… la magie s'est cachée ! Elle va sûrement revenir tout à l'heure.");
    } finally { videoEnCours = false; derniereActivite = Date.now(); } return true;
  }
  const libre = () => !enCours && voixDebloquee && !document.hidden && !damesEnCours && !chronoEnCours && !oeufEnCours && !videoEnCours && !!window.marmotte3D;
  window.annonceTele = async (forcer) => { // rien ne se passe tant que l'app de la télé n'est pas ouverte
    if (!libre() || (mode === "essai" && !forcer) || (!forcer && Date.now() - dernier < 4000)) return false; dernier = Date.now(); enCours = true;
    try {
      const r = await lire(); if (!r) return false;
      if (r.dodos) { await pas("dodos", 0); try { marmotte3D.une("joie"); } catch {} await parler(r.dodos.phrase); return true; }
      if (!r.tele || !r.phrases || (mode === "vrai" && r.etape === "fini")) return false;
      return await magie(mode === "vrai" ? r.phrases : { avant: "Essai ! Regarde bien la télé, il va se passer quelque chose !", apres: "Tu as vu passer l'étoile filante ? L'essai est réussi !" });
    } catch { return false; } finally { enCours = false; }
  };
  const matin = () => { const q = quand(); return q.j === "2026-12-25" && q.h >= 3; };
  setInterval(async () => { if (mode === "vrai" && matin() && etat === "repos" && libre() && await annonceTele() && !verifierDodo()) setEtat("repos"); }, 5000); // le 25 : dès que la télé est prête
})();
