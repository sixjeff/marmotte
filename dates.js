/* ===== La vraie heure et les dates des surprises : c'est la base qui les garde, pas l'horloge du téléphone ===== */
(function () {
  const CLE = (window.MODE_ATELIER ? "atelier." : "marmotte.") + "ecart", avant = window.quand, F = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
  let garde = 0, memo = null, t = 0, S = null, vu = 0; try { garde = Number(localStorage.getItem(CLE)) || 0; } catch {}
  const ecart = () => { // de combien ce téléphone avance ou retarde (la dernière valeur connue, le temps que la base réponde)
    let e = 0; try { e = decalageHorloge; } catch {} if (!e) return garde; if (Math.abs(e - garde) > 30000) { garde = e; try { localStorage.setItem(CLE, String(Math.round(e))); } catch {} } return e;
  };
  window.quand = () => {
    if (window.atelier && atelier.force.date) return avant(); const n = Date.now() - ecart(); if (memo && Math.abs(n - t) < 1000) return memo; t = n;
    const p = Object.fromEntries(F.formatToParts(new Date(n)).map((x) => [x.type, x.value])); return memo = { j: p.year + "-" + p.month + "-" + p.day, h: (+p.hour % 24) + +p.minute / 60 };
  };
  async function lire() { vu = Date.now(); try { const r = await rpcAvec("surprises", {}); if (r && Array.isArray(r.ouvertes)) S = r; } catch {} return S; }
  window.surprises = { lire, prete: () => !!S, ouverte: (nom) => !!S && S.ouvertes.includes(nom), bientot: (nom) => !!S && (S.ouvertes.includes(nom) || (S.bientot || []).includes(nom)), oublier: () => { S = null; } };
  setTimeout(lire, 1200); setInterval(() => { if (!document.hidden) lire(); }, 120000); document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - vu > 20000) lire(); });
})();
