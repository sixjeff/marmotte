/* ===== L'école des marmottes : emploi du temps, cartable, leçon du soir, devoirs, carnet de Mademoiselle Douceplume, photo de classe ===== */
(function () {
  const attendre = (ms) => new Promise((r) => setTimeout(r, ms)), melange = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"], MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const hTxt = (m) => Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : ""), hVoix = (m) => Math.floor(m / 60) + " heures" + (m % 60 ? " " + (m % 60) : "");
  const dJour = (j) => new Date(j + "T12:00:00Z"), plus = (j, n) => new Date(dJour(j).getTime() + n * 864e5).toISOString().slice(0, 10), jTxt = (j) => JOURS[dJour(j).getUTCDay()] + " " + dJour(j).getUTCDate() + " " + MOIS[dJour(j).getUTCMonth()];

  // ---------- le calendrier 2026-2027 (vacances selon la zone, jours fériés) ----------
  const RENTREE = "2027-01-04", FIN = "2027-07-02", FERIES = ["2027-03-29", "2027-05-06", "2027-05-07", "2027-05-17"];
  const VAC = { A: [["2027-02-13", "2027-02-28"], ["2027-04-10", "2027-04-25"]], B: [["2027-02-20", "2027-03-07"], ["2027-04-17", "2027-05-02"]], C: [["2027-02-06", "2027-02-21"], ["2027-04-03", "2027-04-18"]] };
  let E = null, enCours = false, sorti = 0; // E : { horaires, zone, faits }
  const fait = (n) => !!(E && E.faits && E.faits[n]);
  async function lire() { try { const r = await rpcAvec("ecole_etat", {}); if (r && r.faits) E = r; } catch {} return E; }
  const noter = (n) => { if (!E) return; E.faits[n] = quand().j; rpcAvec("ecole_fait", { nom: n }).catch(() => {}); };
  function classe(j) { // les heures de classe de ce jour, ou null
    const H = E && E.horaires; if (!H || j < RENTREE || j > FIN || FERIES.includes(j)) return null;
    if ((VAC[E.zone] || []).some(([a, b]) => j >= a && j <= b)) return null;
    const d = dJour(j).getUTCDay(); if (!H.jours.includes(d)) return null;
    const matin = [H.m1, H.m2], aprem = [H.a1, H.a2]; return d === 3 && H.mercredi === "matin" ? [matin] : [matin, aprem];
  }
  function ou() { // où est Marmotte en ce moment ?
    const { j, h } = quand(), c = classe(j), m = h * 60; if (!c || !fait("ok")) return null;
    if (fait("matin_" + j) && m >= c[0][0] - 60 && m < c[0][0]) return "matin";
    if (c.some(([a, b]) => m >= a && m < b)) return m < c[0][1] ? "matin" : c[1] ? "aprem" : "matin";
    if (c[1] && m >= c[0][1] && m < c[1][0] && E.horaires.cantine) return "cantine"; return null;
  }
  const finClasse = (j) => { const c = classe(j); return c ? c[c.length - 1][1] : null; };

  // ---------- les écrans ----------
  document.head.insertAdjacentHTML("beforeend", `<style>
.rondecole{position:fixed;border-radius:50%;border:4px solid #fff;font-size:28px;padding:0;background:radial-gradient(circle at 35% 30%,#d9f7c8,#5fae4b);box-shadow:0 5px 0 #3d7a2e}
.ec{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;gap:14px;overflow:auto;box-sizing:border-box;padding:calc(env(safe-area-inset-top) + 26px) 18px calc(env(safe-area-inset-bottom) + 24px);text-align:center;font-size:18px;color:#3b2b1b}.ec[hidden]{display:none}
.ec>h2:first-child{max-width:calc(100% - 104px)}.ec>p:first-child{max-width:calc(100% - 104px)}#ec-lecon,#ec-devoirs,#ec-sac{justify-content:safe center}.ec h2{margin:0;font-size:24px;line-height:1.2}.ec p{margin:0;line-height:1.35}.ec button{font-family:inherit}
.ec .x{position:absolute;right:14px;top:calc(env(safe-area-inset-top) + 22px);width:42px;height:42px;border:0;border-radius:50%;background:rgba(255,255,255,.92);font-size:20px;color:#555;box-shadow:0 2px 8px #0003}
.ec .go{min-width:220px;min-height:60px;border:0;border-radius:32px;background:#6cc36c;color:#fff;font-size:21px;font-weight:bold;box-shadow:0 5px 0 #3f8f3f;padding:0 22px}.ec .go:disabled{opacity:.45}
.ec .rep{display:grid;gap:12px;width:min(100%,360px)}.ec .rep button{min-height:60px;border-radius:20px;border:3px solid #dbe6f3;background:#fff;font-size:20px;font-weight:bold;color:#2b4a6f;padding:8px 12px}
.ec .rep button.o{background:#fff3c9;border-color:#f0b429}.ec .rep button.oui{background:#d6f5d0;border-color:#5fae4b}.ec .rep button.non{opacity:.45}
.cahier{background:#fdfbf3 repeating-linear-gradient(transparent 0 31px,#cfe0f2 31px 32px)}.cahier::before{content:"";position:absolute;left:12px;top:0;bottom:0;width:2px;background:#f2a5a5}
.cahier .h{display:flex;align-items:center;gap:14px}.cahier .h button{width:68px;height:68px;border-radius:50%;border:0;background:#5b8fe0;color:#fff;font-size:34px;font-weight:bold;box-shadow:0 4px 0 #36609f}.cahier .h b{min-width:134px;font-size:36px;color:#2b4a6f;background:#fff;border-radius:18px;padding:8px 6px;box-shadow:0 2px 8px #0002}
.cahier table{border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden;font-size:17px}.cahier td{border:1.5px solid #cfe0f2;padding:9px 12px}
#ec-classe{inset:auto 0 0 0;z-index:7;background:none;justify-content:flex-end;gap:16px;overflow:visible;padding-top:0}#ec-classe .t{background:#2f6b4a;border:10px solid #b98148;border-radius:14px;color:#fff;padding:18px 14px;width:min(100%,350px);box-sizing:border-box;box-shadow:0 8px 20px #0003}#ec-classe .t h2{color:#fff}
#ec-classe .t p{font-size:17px}
#ecole-loin{position:fixed;z-index:0;pointer-events:none;opacity:0;transition:opacity 1.2s;filter:saturate(.86) brightness(1.03)}#ecole-loin.la{opacity:1}#ecole-loin img{display:block;width:100%}#ecole-loin .nuit{position:absolute;inset:0;opacity:0;transition:opacity 1.2s}#ecole-loin.allumee .nuit{opacity:1}
#ecole-loin::after{content:"";position:absolute;left:-14%;right:-14%;bottom:-9px;height:18px;border-radius:50%;background:radial-gradient(closest-side,#fff 45%,#fff0)}
body.en-classe>#bouton,body.en-classe>#repas,body.en-classe>#jeux,body.en-classe>#coffre,body.en-classe>#armoire-b,body.en-classe #bulle{visibility:hidden}
#ec-sac{background:linear-gradient(#ffe8c9,#ffd0a0)}#ec-sac .obj{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:min(100%,350px)}#ec-sac .obj button{height:92px;border-radius:20px;border:3px solid #fff;background:#fffaf0;font-size:42px;line-height:1}#ec-sac .obj small{display:block;font-size:13px;font-weight:bold;color:#7a4a1f;margin-top:4px}#ec-sac .obj button.d{visibility:hidden}
#ec-sac .sac{font-size:120px;line-height:1;position:relative}#ec-sac .sac b{display:block}#ec-sac .sac b img{height:170px;display:block;margin:auto}#ec-sac .sac.b{animation:secoue .4s}#ec-sac .sac span{position:absolute;left:calc(50% - 33px);top:-44px;font-size:66px;animation:sort .7s cubic-bezier(.2,1.7,.4,1)}
#ec-lecon,#ec-devoirs{background:linear-gradient(#e4f5d8,#cfe9ff)}.ec .gros{font-size:80px;line-height:1.1}.ec .calc{font-size:52px;font-weight:bold;color:#2b4a6f}.ec .bul{background:#fff;border-radius:20px;padding:14px 16px;box-shadow:0 4px 12px #0002;width:min(100%,370px);box-sizing:border-box;line-height:1.4}
#ec-carnet .page{background:#fff;border-radius:16px;padding:16px;box-shadow:0 4px 14px #0003;width:min(100%,350px);box-sizing:border-box;display:flex;flex-direction:column;gap:10px;align-items:center}#ec-carnet .mot{font-size:19px;color:#b0305a;font-style:italic}#ec-carnet .nav{display:flex;gap:16px}#ec-carnet .nav button{width:64px;height:54px;border:0;border-radius:18px;background:#5b8fe0;color:#fff;font-size:24px}#ec-carnet .nav button:disabled{opacity:.3}
#photoc{position:relative;width:min(92vw,360px);height:300px;border:10px solid #fff;box-shadow:0 8px 22px #0005;background:linear-gradient(#bfe3ff 0 55%,#d9b98a 55%);overflow:hidden;border-radius:4px}#photoc .tab{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:#2f6b4a;border:5px solid #b98148;color:#fff;border-radius:6px;padding:5px 12px;font-size:14px;font-weight:bold;white-space:nowrap}#photoc div.e{position:absolute;text-align:center;font-size:12px;font-weight:bold;transform:translateX(-50%)}#photoc div.e img{display:block;width:100%}#photoc div.e span{position:absolute;left:50%;top:-6%;transform:translateX(-50%);font-size:24px}#photoc div.e em{font-style:normal;background:#fffc;border-radius:6px;padding:0 5px;position:relative;top:-8px}</style>`);
  const ecran = (id, cl) => { const d = document.createElement("div"); d.id = id; d.className = "ec " + (cl || ""); d.hidden = true; document.body.appendChild(d); return d; };
  const fiche = ecran("ec-fiche", "cahier"), cl = ecran("ec-classe"), sac = ecran("ec-sac"), lecon = ecran("ec-lecon"), dev = ecran("ec-devoirs"), carnet = ecran("ec-carnet", "cahier");
  const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstChild; };
  const taire = () => { try { speechSynthesis.cancel(); lecteur.pause(); } catch {} };
  const voix = (t) => { taire(); return jouer(null, t).catch(() => {}); };
  async function parle(t) { setEtat("parle"); dire(t); await jouer(null, t); }
  const occuper = (oui) => { videoEnCours = oui; derniereActivite = Date.now(); };
  function croix(d, f) { const x = el('<button class="x" aria-label="Fermer">✕</button>'); x.onclick = f; d.appendChild(x); }

  // ---------- 1. la fiche « emploi du temps de Marmotte » ----------
  function remplirFiche() {
    return new Promise((fin) => {
      const R = { jours: [], m1: 510, m2: 690, a1: 810, a2: 990, cantine: null, mercredi: null }; let n = 0;
      const heure = (cle, min, max) => (z) => { const b = el(`<div class="h"><button aria-label="Plus tôt">−</button><b></b><button aria-label="Plus tard">+</button></div>`), m = () => { b.children[1].textContent = hTxt(R[cle]); }; b.children[0].onclick = () => { R[cle] = Math.max(min, R[cle] - 5); m(); }; b.children[2].onclick = () => { R[cle] = Math.min(max, R[cle] + 5); m(); }; m(); z.appendChild(b); return () => true; };
      const choix = (cle, l) => (z, maj) => { const g = el('<div class="rep"></div>'); for (const [v, t] of l) { const b = el(`<button>${t}</button>`); if (R[cle] === v) b.className = "o"; b.onclick = () => { R[cle] = v; [...g.children].forEach((x) => x.classList.toggle("o", x === b)); maj(); }; g.appendChild(b); } z.appendChild(g); return () => R[cle] !== null; };
      const Q = [
        ["Quels jours tu vas à l'école ?", (z, maj) => { const g = el('<div class="rep"></div>'); for (const d of [1, 2, 3, 4, 5]) { const b = el(`<button>${JOURS[d][0].toUpperCase() + JOURS[d].slice(1)}</button>`); b.classList.toggle("o", R.jours.includes(d)); b.onclick = () => { R.jours = R.jours.includes(d) ? R.jours.filter((x) => x !== d) : R.jours.concat(d).sort(); b.classList.toggle("o"); maj(); }; g.appendChild(b); } z.appendChild(g); return () => R.jours.length > 0; }],
        ["Le mercredi, tu y vas toute la journée ?", choix("mercredi", [["matin", "Seulement le matin"], ["journee", "Toute la journée"]]), () => R.jours.includes(3)],
        ["À quelle heure tu commences le matin ?", heure("m1", 420, 600)], ["À quelle heure tu finis le matin ?", heure("m2", 660, 780)],
        ["Tu manges à la cantine ?", choix("cantine", [[true, "Oui 🍽️"], [false, "Non, à la maison 🏠"]])],
        ["À quelle heure tu recommences l'après-midi ?", heure("a1", 780, 900)], ["Et à quelle heure tu finis l'école ?", heure("a2", 900, 1110)],
      ];
      const vues = () => Q.filter((q) => !q[2] || q[2]());
      const partir = (r) => { taire(); fiche.hidden = true; fin(r); };
      function page() {
        fiche.innerHTML = ""; const V = vues();
        if (n >= V.length) {
          fiche.append(el("<h2>📋 L'emploi du temps de Marmotte</h2>"), el(`<table><tr><td>Jours</td><td>${R.jours.map((d) => JOURS[d]).join(", ")}</td></tr><tr><td>Matin</td><td>${hTxt(R.m1)} → ${hTxt(R.m2)}</td></tr><tr><td>Midi</td><td>${R.cantine ? "cantine 🍽️" : "maison 🏠"}</td></tr><tr><td>Après-midi</td><td>${hTxt(R.a1)} → ${hTxt(R.a2)}</td></tr>${R.jours.includes(3) ? `<tr><td>Mercredi</td><td>${R.mercredi === "matin" ? "le matin" : "la journée"}</td></tr>` : ""}</table>`), el("<p>C'est bien ça ?</p>"));
          const g = el('<div class="rep"></div>'), o = el('<button class="go">Oui, envoie-le ! ✉️</button>'), c = el("<button>Je veux corriger</button>"); o.onclick = () => partir(R); c.onclick = () => { n = 0; page(); }; g.append(c); fiche.append(o, g); voix("Regarde bien. C'est bien ton emploi du temps ? Tu peux demander à papa ou à maman de vérifier avec toi !");
        } else {
          const [t, f] = V[n]; fiche.append(el(`<p>📋 L'emploi du temps de Marmotte · ${n + 1}/${V.length}</p>`), el(`<h2>${t}</h2>`)); const z = el('<div style="display:contents"></div>'); fiche.appendChild(z);
          const b = el('<button class="go">Suivant ➜</button>'); let bon = () => true; const maj = () => { b.disabled = !bon(); }; bon = f(z, maj); maj(); b.onclick = () => { n++; page(); }; fiche.appendChild(b);
          if (n) { const r = el('<div class="rep"><button>← Retour</button></div>'); r.firstChild.onclick = () => { n--; page(); }; fiche.appendChild(r); } voix(t);
        }
        croix(fiche, () => partir(null));
      }
      fiche.hidden = false; page();
    });
  }
  async function demanderHoraires() {
    occuper(true); const R = await remplirFiche(); occuper(false);
    if (!R) { await parle("D'accord, on finira plus tard ! Je te le redemanderai demain."); return; }
    E.horaires = R; E.faits.horaires = quand().j; rpcAvec("ecole_horaires", { h: R }).catch(() => {});
    marmotte3D.une("joie"); await parle("Merci Aaron, tu m'as trop bien aidée ! J'envoie tout ça à la maîtresse, Mademoiselle Douceplume. Je te dirai demain ce qu'elle a répondu !");
  }

  // ---------- l'école au loin, et le chemin ----------
  const batiment = el('<div id="ecole-loin" aria-hidden="true"><img src="ecole/ecole.webp?v=1" alt=""><img class="nuit" src="ecole/ecole_allumee.webp?v=1" alt=""></div>'); document.body.insertBefore(batiment, document.body.firstChild);
const repereBox = el('<div style="position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:-1"></div>'); document.body.appendChild(repereBox);
  const repere = () => { const W = repereBox.offsetWidth, H = repereBox.offsetHeight, k = Math.max(W / 864, H / 1536); return { k, x: (W - 864 * k) / 2, y: (H - 1536 * k) * .58 }; }; // où est l'image du décor à l'écran (« cover », 58 %)
  const poserEcole = () => { const p = repere(); batiment.style.left = p.x + 516 * p.k + "px"; batiment.style.top = p.y + 603 * p.k + "px"; batiment.style.width = 212 * p.k + "px"; }; poserEcole(); addEventListener("resize", poserEcole);
  const CARTE = { repere, pres: [[531, 984], [590, 902], [630, 891], [686, 832], [726, 811], [751, 808], [860, 800]], loin: [[850, 728], [751, 732], [726, 737], [679, 742], [656, 721]], sapin: [[826,561],[814,571],[810,589],[805,605],[792,627],[796,636],[777,670],[780,676],[764,704],[763,723],[771,725],[753,750],[755,757],[770,754],[742,779],[737,798],[739,809],[751,808],[728,843],[733,848],[735,859],[699,866],[692,881],[667,893],[664,925],[662,928],[721,928],[771,938],[880,941],[880,627],[860,627],[846,602],[839,568]] };
  // le même chemin dans le village : le sentier, les marches, la porte (points mesurés dans l'image du décor)
  const auVillage = () => !!(window.decorVivant && decorVivant.actif()), R0 = () => decorVivant.repere();
  const eclat = el('<div id="ecole-eclat" aria-hidden="true"><i class="porte"></i>' + [[13, 70, 5.5, 21], [22.7, 70, 7.5, 21], [40.4, 69.5, 9.5, 24], [86.9, 69.5, 9.5, 24]].map(([x, y, l, h]) => `<i class="feu" style="left:${x}%;top:${y}%;width:${l}%;height:${h}%"></i>`).join("") + '<i class="feu rond" style="left:62%;top:15%;width:9%;height:16.5%"></i></div>');
  document.head.insertAdjacentHTML("beforeend", `<style>#ecole-eclat{position:fixed;z-index:0;pointer-events:none;display:none}body.village #ecole-eclat{display:block}body.en-classe #lunes-b{visibility:hidden}#ecole-eclat i{position:absolute;opacity:0;transition:opacity .9s}
#ecole-eclat .porte{left:51.5%;top:58.5%;width:17.5%;height:37.5%;border-radius:50% 50% 0 0/34% 34% 0 0;background:radial-gradient(ellipse at 50% 85%,#fff3c4,#ffc35a 48%,#b9641c);box-shadow:0 0 9px 3px #ffcf7299;transition-duration:.35s}#ecole-eclat.ouverte .porte{opacity:1}
#ecole-eclat .feu{transform:translate(-50%,-50%);border-radius:48% 48% 8% 8%/36% 36% 6% 6%;background:linear-gradient(#ffdf8acc,#ffbe4ccc);box-shadow:0 0 7px 2px #ffc75fb0}#ecole-eclat .rond{border-radius:50%}#ecole-eclat.allumee .feu{opacity:.85}</style>`); { const d = document.getElementById("decor-vivant"); document.body.insertBefore(eclat, d ? d.nextSibling : document.body.firstChild); }
  const poserEclat = () => { if (!auVillage()) return; const p = R0(), d = document.getElementById("decor-vivant"); if (d && d.nextSibling !== eclat) d.after(eclat); eclat.style.left = p.x + 497 * p.k + "px"; eclat.style.top = p.y + 600 * p.k + "px"; eclat.style.width = 255 * p.k + "px"; eclat.style.height = 142 * p.k + "px"; }; addEventListener("resize", () => setTimeout(poserEclat, 120));
  const SENTIER = { direct: true, repere: R0, porte: 766, taille: .073, ms: 15500, battant: (oui) => { poserEclat(); eclat.classList.toggle("ouverte", oui); }, pres: [[486, 1112], [560, 1012], [618, 962], [652, 938], [682, 912], [726, 888], [747, 862], [744, 838], [718, 817], [688, 799], [668, 782], [663, 768], [666, 758, .0712], [661, 748, .0692], [655, 738, .0672]] };
  document.head.insertAdjacentHTML("beforeend", "<style>#ecole-ici{position:fixed;z-index:2;pointer-events:none;border-radius:50%;border:6px solid #ffd23f;box-shadow:0 0 26px 9px #ffd23fb0,inset 0 0 26px #ffd23f90;animation:eIci .7s infinite alternate}#ecole-ici[hidden]{display:none}@keyframes eIci{to{transform:scale(1.1)}}</style>"); const ici = el('<div id="ecole-ici" hidden aria-hidden="true"></div>'); document.body.appendChild(ici);
  function montrer(oui) { try { poserEclat(); const r = (auVillage() ? eclat : batiment).getBoundingClientRect(); if (!r.width) return; Object.assign(ici.style, { left: r.left - r.width * .09 + "px", top: r.top - r.height * .06 + "px", width: r.width * 1.18 + "px", height: r.height * 1.16 + "px" }); ici.hidden = !oui; } catch { ici.hidden = true; } }
  let absente = false, enChemin = false;
  function decor() { const { j } = quand(); batiment.classList.toggle("la", !!(E && fait("annonce") && j >= "2026-12-28" && j <= FIN)); batiment.classList.toggle("allumee", absente); poserEclat(); eclat.classList.toggle("allumee", absente); window.decorEveille = absente || enChemin; document.body.classList.toggle("en-classe", absente && !enChemin); try { enfantsDecor.classe(absente || !!(E && fait("ok") && ou())); } catch {} } // les enfants du village sont en classe aussi
  async function partir(phrase) { // au revoir, puis elle s'éloigne
    if (absente || enChemin) return; enChemin = window.decorEveille = true; occuper(true); try {
      if (marmotte3D.cartableAuDos) marmotte3D.cartableAuDos(true); if (phrase) { marmotte3D.une("salut"); await parle(phrase); } setEtat("prepare"); dire("À tout à l'heure, Aaron !"); await marmotte3D.versEcole(auVillage() ? SENTIER : CARTE);
    } catch { marmotte3D.absente(true); } absente = true; enChemin = false; decor(); setEtat("repos");
  }
  async function revenir() { // elle sort de l'école et revient s'asseoir
    if (!absente || enChemin) return; enChemin = window.decorEveille = true; occuper(true); cl.hidden = true; document.body.classList.remove("en-classe"); setEtat("prepare"); dire("Oh ! Regarde, là-bas…");
    try { if (marmotte3D.cartableAuDos) marmotte3D.cartableAuDos(true); await marmotte3D.reviensEcole(auVillage() ? SENTIER : CARTE); } catch { marmotte3D.absente(false); } absente = false; enChemin = false; if (marmotte3D.cartableAuDos) marmotte3D.cartableAuDos(sacAuDos()); decor(); occuper(false); setEtat("repos");
  }
  function dejaLaBas() { absente = true; if (marmotte3D.cartableAuDos) marmotte3D.cartableAuDos(true); marmotte3D.absente(true); decor(); } // l'app s'ouvre pendant la classe
  // ---------- 2. pendant la classe ----------
  function dessinerClasse(o) {
    const c = classe(quand().j), retour = o === "matin" && !E.horaires.cantine ? c[0][1] : c[c.length - 1][1];
    cl.innerHTML = ""; cl.append(el(`<div class="t"><h2>École des marmottes</h2><p>${o === "cantine" ? "Marmotte mange à la cantine 🍽️<br>Miam, de la purée de noisettes !" : "Marmotte est en classe 🎒"}</p><p style="margin-top:8px">Elle revient à <b>${hTxt(retour)}</b>, et elle pense à toi !</p></div>`));
    const b = el('<button class="go">🔔 Appeler Marmotte</button>'); cl.appendChild(b);
    b.onclick = async () => { sorti = Date.now(); cl.hidden = true; if (!voixDebloquee) { try { debloquerVoix(); } catch {} } await revenir(); if (verifierDodo()) return; await parle("Coucou Aaron ! Mademoiselle Douceplume m'a laissée sortir un petit moment pour te voir ! Tout va bien ?"); if (!verifierDodo()) setEtat("repos"); };
  }
  const sacAuDos = () => { const { j, h } = quand(), c = classe(j); return !!(c && fait("ok") && h >= 6.5 && h * 60 < c[0][0]); }; // le matin, prête à partir ; en classe il est posé à côté d'elle
  async function surveiller() {
    if (!E || !window.marmotte3D || !marmotte3D.versEcole || enChemin) return; decor(); if (!absente && marmotte3D.cartableAuDos) marmotte3D.cartableAuDos(sacAuDos());
    const o = ou(), libre = Date.now() - sorti < 45 * 60000 || etat !== "repos" || damesEnCours || enCours || (videoEnCours && cl.hidden && !absente);
    if (o && (absente || !libre)) {
      if (!absente) { if (voixDebloquee && !document.hidden && true) await partir(sorti ? "Je retourne en classe ! À tout à l'heure, Aaron !" : "C'est l'heure ! Je file à l'école ! À tout à l'heure, mon copain !"); else dejaLaBas(); }
      if (cl.hidden || cl.dataset.o !== o) { cl.dataset.o = o; dessinerClasse(o); cl.hidden = false; occuper(true); }
    } else if (!o && absente) { cl.hidden = true; await revenir(); }
  }

  // ---------- 3. le cartable, la veille au soir ----------
  const BON = [["✏️", "les crayons"], ["📓", "le cahier"], ["📖", "le livre"], ["📏", "la règle"], ["🍎", "le goûter"], ["🥤", "la gourde"], ["🖍️", "les feutres"], ["✂️", "les ciseaux"]], RIGOLO = [["🧦", "une chaussette"], ["🍕", "une pizza"], ["🛁", "la baignoire"], ["🐟", "un poisson"], ["🎺", "une trompette"], ["🍝", "des spaghettis"]];
  function jeuSac() {
    return new Promise((fin) => {
      const bons = melange(BON).slice(0, 4), rig = melange(RIGOLO).slice(0, 2), partir = () => { taire(); sac.hidden = true; fin(); }; let reste = 4;
      sac.innerHTML = ""; const p = el("<p>Mets dans le cartable ce qu'il faut pour l'école !</p>"), g = el('<div class="obj"></div>'), s = el('<div class="sac"><b><img src="noel/cartable.webp?v=1" alt="Le cartable de Marmotte"></b></div>'); sac.append(el("<h2>Le cartable de Marmotte</h2>"), p, g, s); croix(sac, partir);
      for (const [e, t] of melange(bons.concat(rig))) { const b = el(`<button>${e}<small>${t}</small></button>`); b.onclick = async () => {
        if (rig.some((x) => x[0] === e)) { const r = "Hihi ! " + t[0].toUpperCase() + t.slice(1) + " à l'école ? Mais non !"; p.textContent = r; voix(r); return; }
        b.className = "d"; b.disabled = true; s.classList.remove("b"); void s.offsetWidth; s.classList.add("b"); reste--;
        if (reste) { const r = "Hop, " + t + " !"; p.textContent = r; voix(r); return; }
        [...g.children].forEach((x) => { x.className = "d"; }); s.appendChild(el("<span>🦖</span>")); const r = "Oh ! Hector ! Qu'est-ce que tu fais dans mon cartable ? Tu veux venir à l'école, toi aussi ?"; p.textContent = r; try { if (window.hectorDit) hectorDit(["bruit_hihi", "content"]); } catch {}
        const o = el('<button class="go">Hector, sors de là !</button>'); sac.appendChild(o); voix(r);
        o.onclick = async () => { o.remove(); s.querySelector("span").remove(); const f = "Voilà, mon cartable est prêt ! Et toi, tu as préparé le tien ?"; p.textContent = f; const k = el('<button class="go">Oui, il est prêt ! 🎒</button>'); k.onclick = partir; sac.appendChild(k); voix(f); };
      }; g.appendChild(b); }
      sac.hidden = false; voix("Demain, il y a école ! Tu m'aides à préparer mon cartable ?");
    });
  }

  // ---------- 4. la leçon du soir ----------
  const LECONS = [
    ["🐙", "Aujourd'hui, j'ai appris que la pieuvre a trois cœurs !", "Combien de cœurs a la pieuvre ?", ["Trois", "Un", "Dix"]],
    ["🌍", "Mademoiselle Douceplume nous a dit que la Terre met un an pour faire le tour du Soleil !", "La Terre tourne autour de quoi ?", ["Du Soleil", "De la Lune", "D'une étoile de mer"]],
    ["🦒", "La girafe a une langue presque noire, longue comme un bras d'enfant !", "Quel animal a une langue presque noire ?", ["La girafe", "Le lapin", "La poule"]],
    ["🐝", "Les abeilles fabriquent le miel avec le nectar des fleurs !", "Avec quoi les abeilles font-elles le miel ?", ["Le nectar des fleurs", "Du sucre en poudre", "De la neige"]],
    ["🦇", "La chauve-souris n'est pas un oiseau, c'est un mammifère, comme moi !", "La chauve-souris, c'est quoi ?", ["Un mammifère", "Un oiseau", "Un poisson"]],
    ["🌈", "Un arc-en-ciel apparaît quand il y a de la pluie et du soleil en même temps !", "Que faut-il pour un arc-en-ciel ?", ["De la pluie et du soleil", "De la neige et du vent", "La nuit et la lune"]],
    ["🐧", "Les manchots vivent près du pôle Sud, et ils ne savent pas voler ! Mais ils nagent très bien.", "Que font très bien les manchots ?", ["Nager", "Voler", "Grimper aux arbres"]],
    ["🦷", "Vers six ou sept ans, les dents de lait tombent pour laisser la place aux grandes dents !", "Comment s'appellent les premières dents ?", ["Les dents de lait", "Les dents de miel", "Les dents de lion"]],
    ["🐌", "L'escargot porte sa coquille sur son dos toute sa vie, et elle grandit avec lui !", "Que porte l'escargot sur son dos ?", ["Sa coquille", "Son cartable", "Une fleur"]],
    ["🌙", "La Lune ne fait pas de lumière toute seule : c'est le Soleil qui l'éclaire !", "Qui éclaire la Lune ?", ["Le Soleil", "Les étoiles filantes", "Une lampe"]],
    ["🦖", "Le nom tyrannosaure veut dire lézard tyran ! Et il mangeait de la viande !", "Le tyrannosaure mangeait quoi ?", ["De la viande", "Des nuages", "Du chocolat"]],
    ["🐘", "L'éléphant boit en aspirant l'eau avec sa trompe, puis il la verse dans sa bouche !", "Avec quoi l'éléphant aspire-t-il l'eau ?", ["Sa trompe", "Ses oreilles", "Sa queue"]],
    ["🍂", "En automne, beaucoup d'arbres perdent leurs feuilles, et au printemps, elles repoussent !", "Quand les feuilles repoussent-elles ?", ["Au printemps", "À Noël", "Jamais"]],
    ["🕷️", "L'araignée a huit pattes, et les insectes en ont six !", "Combien de pattes a l'araignée ?", ["Huit", "Six", "Quatre"]],
    ["🐋", "La baleine bleue est le plus gros animal du monde, plus grosse encore que les dinosaures !", "Quel est le plus gros animal du monde ?", ["La baleine bleue", "L'éléphant", "Le requin"]],
    ["🧊", "Quand l'eau devient très froide, à zéro degré, elle se transforme en glace !", "Que devient l'eau quand il fait très froid ?", ["De la glace", "Du sable", "Du feu"]],
    ["🦉", "Le hibou dort le jour et chasse la nuit !", "Quand le hibou chasse-t-il ?", ["La nuit", "À midi", "Au goûter"]],
    ["🐨", "Le koala dort presque toute la journée, encore plus que moi !", "Que fait le koala presque toute la journée ?", ["Il dort", "Il court", "Il nage"]],
    ["🌻", "Une toute petite graine de tournesol peut devenir une fleur plus grande qu'un papa !", "D'où vient le tournesol ?", ["D'une graine", "D'un œuf", "D'un caillou"]],
    ["🐢", "Certaines tortues géantes vivent plus de cent ans !", "Combien de temps peuvent vivre ces tortues ?", ["Plus de cent ans", "Un an", "Une semaine"]],
    ["🗼", "La tour Eiffel est à Paris, la capitale de la France !", "Quelle est la capitale de la France ?", ["Paris", "Londres", "Le pôle Nord"]],
    ["🐟", "Les poissons respirent sous l'eau grâce à leurs branchies !", "Avec quoi les poissons respirent-ils ?", ["Leurs branchies", "Leur nez", "Une paille"]],
    ["⛰️", "Le mont Blanc est la plus haute montagne de France ! J'aimerais y habiter.", "Quelle est la plus haute montagne de France ?", ["Le mont Blanc", "La colline du parc", "La dune du Pilat"]],
    ["🦋", "Le papillon est d'abord une chenille ! Ensuite, il se transforme.", "Avant d'être un papillon, c'était quoi ?", ["Une chenille", "Une abeille", "Un têtard"]],
    ["🐸", "Le têtard vit dans l'eau, et quand il grandit, il devient une grenouille !", "Que devient le têtard ?", ["Une grenouille", "Un poisson rouge", "Un canard"]],
    ["❤️", "Notre cœur bat tout le temps, même quand on dort ! C'est un muscle très courageux.", "Que fait le cœur quand on dort ?", ["Il continue de battre", "Il s'arrête", "Il chante"]],
    ["🦘", "Le bébé kangourou grandit bien au chaud dans la poche de sa maman !", "Où grandit le bébé kangourou ?", ["Dans la poche de sa maman", "Dans un nid", "Sous la terre"]],
    ["🌧️", "Les nuages sont faits de minuscules gouttes d'eau !", "De quoi sont faits les nuages ?", ["De gouttes d'eau", "De coton", "De barbe à papa"]],
    ["🐿️", "Les marmottes dorment tout l'hiver dans leur terrier. Ça s'appelle hiberner ! Moi, je suis magique, alors je reste réveillée avec toi.", "Comment dit-on dormir tout l'hiver ?", ["Hiberner", "Bricoler", "Voyager"]],
    ["🎨", "Quand on mélange du bleu et du jaune, on obtient du vert !", "Bleu et jaune, ça fait quoi ?", ["Du vert", "Du rouge", "Du noir"]],
  ];
  const MOTS = [["😴", "Marmotte s'est endormie pendant le calcul. On l'a entendue ronfler !"], ["🌰", "Marmotte a partagé ses noisettes avec tout le monde. Bravo !"], ["🦖", "Hector s'était caché dans le cartable. Toute la classe a bien ri !"], ["🎨", "Marmotte a peint une montagne… et aussi le bout de son nez."], ["🎶", "Marmotte a chanté très fort. Les vitres ont tremblé !"], ["📖", "Marmotte a lu une page toute seule. Quel progrès !"], ["⛄", "Marmotte a fait un bonhomme de neige avec un chapeau de maîtresse."], ["🏃", "Marmotte est arrivée deuxième à la course, juste derrière Filou !"], ["🤫", "Marmotte a un peu bavardé avec Praline. Mais elle a dit pardon."], ["✂️", "Marmotte a découpé une étoile pour son ami Aaron."], ["🥕", "Marmotte a mangé trois assiettes de carottes à la cantine !"], ["🐌", "Marmotte a trouvé un escargot dans la cour et l'a appelé Turbo."], ["💃", "Marmotte a appris à danser. Attention aux pieds des copains !"], ["🧮", "Marmotte sait compter jusqu'à cent noisettes !"], ["💤", "Marmotte a demandé si la sieste était une matière. J'ai dit non."], ["🌟", "Marmotte a consolé Piquou, qui était tombé dans la neige. Je suis fière d'elle !"]];
  const numero = (j) => { let n = 0; for (let d = RENTREE; d < j; d = plus(d, 1)) if (classe(d)) n++; return n; }; // numéro du jour de classe
  const poser = (zone, rep, bravo) => new Promise((ok) => { const g = el('<div class="rep"></div>'); for (const t of melange(rep)) { const b = el(`<button>${t}</button>`); b.onclick = () => { if (t === rep[0]) { b.classList.add("oui"); [...g.children].forEach((x) => { x.disabled = true; }); ok(); } else { b.classList.add("non"); b.disabled = true; voix("Presque ! Essaie encore."); } }; g.appendChild(b); } zone.appendChild(g); });
  function faireLecon(j) {
    return new Promise(async (fin) => {
      const [e, t, qu, rep] = LECONS[numero(j) % LECONS.length], partir = () => { taire(); lecon.hidden = true; fin(); };
      lecon.innerHTML = ""; lecon.append(el("<h2>Ce que j'ai appris aujourd'hui</h2>"), el(`<div class="gros">${e}</div>`), el(`<div class="bul">${t}</div>`)); croix(lecon, partir); lecon.hidden = false;
      const b = el('<button class="go">Pose-moi une question !</button>'); lecon.appendChild(b); voix(t); await new Promise((ok) => { b.onclick = ok; }); b.remove();
      lecon.appendChild(el(`<h2>${qu}</h2>`)); voix("À ton tour ! " + qu); await poser(lecon, rep); marmotte3D.une("joie"); voix("Bravo ! Tu as tout retenu, tu es un champion !");
      const k = el('<button class="go">Super ! 🎉</button>'); k.onclick = partir; lecon.appendChild(k); k.scrollIntoView({ behavior: "smooth" });
    });
  }

  // ---------- 5. les devoirs ----------
  const LECTURES = [["Hector a caché son bonnet sous le sapin. Marmotte le cherche partout.", "Où est le bonnet ?", ["Sous le sapin", "Dans le coffre", "Sur la table"]], ["Il neige depuis ce matin. Les lutins font une grande bataille de boules de neige.", "Que font les lutins ?", ["Une bataille de boules de neige", "La sieste", "Un gâteau"]], ["Marmotte prépare une soupe. Elle met deux carottes et une pomme de terre.", "Combien de carottes met-elle ?", ["Deux", "Une", "Cinq"]], ["Le petit renard a froid. Son amie la souris lui prête une écharpe bleue.", "Qui prête l'écharpe ?", ["La souris", "Le renard", "Le loup"]], ["Samedi, Pépin va à la piscine avec sa maman. Il plonge et il rit.", "Où va Pépin ?", ["À la piscine", "À l'école", "Au cinéma"]], ["Le chat gris dort sur le toit. Il rêve d'un énorme poisson.", "De quoi rêve le chat ?", ["D'un poisson", "D'une souris", "D'un chien"]], ["Flocon a perdu une dent. Ce soir, elle la mettra sous son oreiller.", "Qu'a perdu Flocon ?", ["Une dent", "Un gant", "Un livre"]], ["Dans le jardin, une petite graine a poussé. C'est maintenant une grande fleur jaune.", "De quelle couleur est la fleur ?", ["Jaune", "Rouge", "Bleue"]], ["Hector veut attraper un papillon. Mais le papillon est trop rapide pour lui.", "Pourquoi Hector ne l'attrape pas ?", ["Le papillon est trop rapide", "Hector dort", "Il pleut"]], ["Marmotte écrit une lettre à son amie. Elle dessine un cœur en bas de la page.", "Que dessine Marmotte ?", ["Un cœur", "Un soleil", "Une maison"]]];
  function calcul() {
    const a = (x, y) => x + Math.floor(Math.random() * (y - x + 1)), t = Math.floor(Math.random() * 3); let q, r, aide;
    if (t === 0) { const x = a(5, 40), y = a(2, 20); q = `${x} + ${y}`; r = x + y; aide = `Pars de ${x}, et avance de ${y}.`; } else if (t === 1) { const x = a(8, 20), y = a(1, 7); q = `${x} − ${y}`; r = x - y; aide = `Pars de ${x}, et recule de ${y}.`; }
    else { const x = [2, 5, 10, 3][a(0, 3)], y = a(2, 9); q = `${y} × ${x}`; r = x * y; aide = `C'est ${y} paquets de ${x}. Compte de ${x} en ${x} !`; }
    const f = new Set([r]); while (f.size < 4) f.add(Math.max(0, r + [-10, -3, -2, -1, 1, 2, 3, 10][a(0, 7)])); return { q, r, aide, f: melange([...f]) };
  }
  async function devoirs() {
    if (etat !== "repos" || verifierDodo()) return; if (!voixDebloquee) { reveiller(); return; }
    occuper(true); dev.hidden = false; let ouvertD = true; const fermer = () => { ouvertD = false; taire(); dev.hidden = true; occuper(false); };
    const tete = (t) => { dev.innerHTML = ""; dev.append(el(`<h2>${t}</h2>`)); croix(dev, fermer); };
    tete("Les devoirs avec Marmotte ✏️"); voix("On travaille ensemble ? Choisis !"); const g = el('<div class="rep"><button>🔢 Du calcul</button><button>📖 De la lecture</button></div>'); dev.append(el('<div class="gros">🦉</div>'), g);
    const type = await new Promise((ok) => { g.children[0].onclick = () => ok("c"); g.children[1].onclick = () => ok("l"); });
    if (type === "c") for (let i = 1; i <= 5 && ouvertD; i++) {
      const c = calcul(); tete(`Calcul ${i} sur 5`); const p = el('<div class="bul">Combien ça fait ?</div>'), r = el('<div class="rep" style="grid-template-columns:1fr 1fr"></div>'); dev.append(el(`<div class="calc">${c.q} = ?</div>`), p, r); voix(c.q.replace("−", "moins").replace("×", "fois").replace("+", "plus") + ", combien ça fait ?");
      await new Promise((ok) => { for (const v of c.f) { const b = el(`<button>${v}</button>`); b.onclick = () => { if (v === c.r) { b.className = "oui"; p.textContent = "Bravo ! " + c.q + " = " + c.r; voix("Bravo !"); setTimeout(ok, 1100); } else { b.className = "non"; b.disabled = true; p.textContent = "Presque ! " + c.aide; voix("Presque ! " + c.aide); } }; r.appendChild(b); } });
    } else for (const [i, [t, q, rep]] of melange(LECTURES).slice(0, 2).entries()) {
      if (!ouvertD) break; tete(`Lecture ${i + 1} sur 2`); const b = el('<button class="go">J\'ai lu !</button>'); dev.append(el(`<div class="bul" style="font-size:25px">${t}</div>`), b); voix("Lis ce petit texte à voix haute. Prends ton temps !"); await new Promise((ok) => { b.onclick = ok; }); b.remove(); dev.append(el(`<h2>${q}</h2>`)); voix(q); await poser(dev, rep); voix("Bravo, bien lu !"); await attendre(1300);
    }
    if (!ouvertD) return; let r = null; try { r = await rpcAvec("jeux_fin", { jeu: "devoirs", gagne: true }); } catch {}
    fermer(); if (r && r.etoile && r.etoiles != null) afficherEtoiles(r.etoiles); marmotte3D.une("joie");
    await parle("Bravo Aaron, tu as super bien travaillé !" + (r && r.etoile ? " Voilà une étoile pour toi !" : "")); if (!verifierDodo()) setEtat("repos");
  }

  // ---------- 6. le carnet et la photo de classe ----------
  const pages = () => Object.keys((E && E.faits) || {}).filter((k) => k.startsWith("lecon_")).map((k) => k.slice(6)).sort();
  const photoClasse = () => el('<div style="padding:10px 10px 6px;background:#fff;border-radius:6px;box-shadow:0 6px 18px #0004;width:min(84vw,330px);box-sizing:border-box"><img src="ecole/photo_classe.webp?v=1" alt="La photo de classe de Marmotte" style="width:100%;display:block;border-radius:3px"><p style="margin:7px 0 0;font-size:17px;color:#7a4b1f">La classe de Mademoiselle Douceplume</p></div>');
  function ouvrirCarnet(a) {
    if (etat !== "repos" && etat !== "parle") return Promise.resolve(); occuper(true);
    return new Promise((fin) => {
      const P = pages(), T = P.concat(fait("photo") ? ["photo"] : []); let n = a === "photo" ? T.length - 1 : P.length - 1; const partir = () => { taire(); carnet.hidden = true; occuper(false); fin(); };
      (function page() {
        carnet.innerHTML = ""; carnet.append(el("<h2>📒 Le carnet de Marmotte</h2>")); croix(carnet, partir); const j = T[n], z = el('<div class="page"></div>');
        if (j === "photo") { z.style.padding = "0"; z.append(photoClasse()); carnet.append(z, el('<p class="mot" style="color:#b0305a">Notre belle photo de classe !</p>')); voix("Regarde, c'est la photo de ma classe ! Devant, il y a Praline, Flocon, Piquou et Filou ! Derrière, il y a Lapinouchou, la maîtresse et moi. Et Hector s'est glissé sur la photo, ce coquin !"); }
        else if (j) { const k = numero(j), [e, m] = MOTS[k % MOTS.length], l = LECONS[k % LECONS.length]; z.append(el(`<b>${jTxt(j)}</b>`), el(`<div class="gros">${e}</div>`), el(`<p class="mot">« ${m} »</p>`), el("<small>Mademoiselle Douceplume</small>"), el(`<p>${l[0]} ${l[1].replace(/^(Aujourd'hui, j'ai appris que|Mademoiselle Douceplume nous a dit que) (.)/, (x, y, c) => c.toUpperCase())}</p>`)); carnet.append(z); voix("Mademoiselle Douceplume a écrit : " + m); }
        else carnet.append(el("<p>Le carnet est encore vide !</p>"));
        const v = el(`<div class="nav"><button aria-label="Page d'avant" ${n <= 0 ? "disabled" : ""}>◀︎</button><button aria-label="Page d'après" ${n >= T.length - 1 ? "disabled" : ""}>▶︎</button></div>`); v.children[0].onclick = () => { n--; page(); }; v.children[1].onclick = () => { n++; page(); }; carnet.append(v);
      })(); carnet.hidden = false;
    });
  }
  document.getElementById("devoirs").addEventListener("click", devoirs);
  document.getElementById("carnet").addEventListener("click", () => { if (etat === "repos" && !verifierDodo()) ouvrirCarnet(); });
  function menus() { const m = (id, o) => { const l = document.querySelector(`#jeux-menu [data-jeu="${id}"]`); if (l) l.hidden = !o; }; m("devoirs", fait("ok") && quand().j >= RENTREE); m("carnet", pages().length > 0); }

  // ---------- la suite des événements, dans la chaîne des annonces ----------
  window.annonceEcole = async () => {
    if (enCours || !voixDebloquee || document.hidden || damesEnCours || chronoEnCours || oeufEnCours || videoEnCours || !window.marmotte3D) return false;
    const { j, h } = quand(); if (j < "2026-12-28" || j > FIN) return false; if (!(await lire())) return false; const m = h * 60;
    const go = async (f) => { enCours = true; derniereActivite = Date.now(); try { await f(); } finally { enCours = false; if (!absente) occuper(false); menus(); decor(); } return true; };
    if (!E.horaires) {
      if (E.faits["demande_" + j] || h < 9 || h >= 20) return false; if (!fait("annonce") && window.voyage && !voyage.ecole(j)) return false; // d'abord le voyage au village, l'école un autre jour
      return go(async () => { noter("demande_" + j); marmotte3D.une("joie");
        if (!fait("annonce")) { noter("annonce"); decor(); await parle("Aaron, j'ai une grande nouvelle ! Lapinouchou m'a demandé si je voulais aller à l'école avec lui, et j'ai dit oui !"); montrer(true); await parle("Regarde, là-bas : c'est mon école !"); await attendre(1600); montrer(false); await parle("Je vais apprendre plein de choses ! Et mon sac à dos va me servir de cartable !"); await parle("Et j'aimerais avoir les mêmes horaires que toi ! Tu veux bien m'aider ? Je les donnerai à ma maîtresse. Elle s'appelle Mademoiselle Douceplume !"); }
        else await parle("Aaron, on finit mon emploi du temps ? Mademoiselle Douceplume l'attend !");
        await demanderHoraires(); });
    }
    if (!fait("ok")) {
      if (E.faits.horaires >= j || h < 9) return false;
      return go(async () => { noter("ok"); marmotte3D.une("joie"); await parle("Aaron ! Mademoiselle Douceplume a répondu ! Elle a dit oui ! J'ai le même emploi du temps que toi ! Quand tu seras à l'école, moi aussi je serai à l'école."); 
        await parle("Et surtout, ne t'inquiète pas pour moi ! Si un jour j'ai un problème, j'envoie tout de suite un email à Papoume, et il saura quoi faire. Toi, tu peux travailler et jouer tranquille !"); });
    }
    const c = classe(j), dem = plus(j, 1);
    if (c && m < c[0][0] && h >= 6 && !fait("matin_" + j)) return go(async () => { noter("matin_" + j); await parle(j === RENTREE ? "Bonjour Aaron ! C'est le grand jour ! C'est ma première journée à l'école des marmottes ! J'ai mon cartable, et je n'ai même pas peur, parce que toi aussi tu y vas. Bonne journée, mon copain !" : "Bonjour Aaron ! Moi aussi, je file à l'école ! Bonne journée, et on se raconte tout ce soir !"); if (m >= c[0][0] - 60) { await partir(null); enCours = false; await surveiller(); } });
    if (c && m >= finClasse(j) && h < 20.5 && !fait("lecon_" + j)) return go(async () => { noter("lecon_" + j); if (m < finClasse(j) + 180 && marmotte3D.reviensEcole) { if (!absente) dejaLaBas(); await revenir(); } marmotte3D.une("salut"); await parle(["Tu es rentré ! Moi aussi, je reviens de l'école ! J'ai appris quelque chose, je te raconte ?", "Coucou Aaron ! L'école est finie ! Viens voir ce que j'ai appris aujourd'hui !", "Te voilà ! J'ai passé une super journée à l'école des marmottes ! Écoute ça !"][numero(j) % 3]); occuper(true); await faireLecon(j); occuper(false); menus();
      if (j >= "2027-01-08" && !fait("photo")) { noter("photo"); await parle("Oh, et j'allais oublier ! Aujourd'hui, le photographe est venu à l'école ! Regarde notre photo de classe !"); await ouvrirCarnet("photo"); await parle("Elle est rangée dans mon carnet, avec les jeux. Et toi, raconte-moi ta journée !"); }
      else await parle((numero(j) === 0 ? "Et Mademoiselle Douceplume a écrit un petit mot dans mon carnet ! Il est rangé avec les jeux. " : "") + "Et toi, raconte-moi : c'était comment, ta journée ?"); });
    if (classe(dem) && h >= 17 && h < 20.5 && !fait("sac_" + j)) return go(async () => { noter("sac_" + j); await parle(dem === RENTREE ? "Aaron, demain c'est la rentrée ! Il faut préparer mon cartable ! Tu m'aides ?" : "Demain, il y a école ! On prépare mon cartable ?"); occuper(true); await jeuSac(); occuper(false); await parle("Merci mon copain ! On est prêts tous les deux pour demain !"); });
    return false;
  };
  async function regarder() { const { j } = quand(); if (j < "2026-12-28" || j > FIN || enCours) return; await lire(); menus(); decor(); surveiller(); }
  setTimeout(regarder, 6500); setInterval(regarder, 120000); setInterval(surveiller, 15000);
  setInterval(async () => { if (etat !== "repos" || document.hidden) return; const { h } = quand(); if (h < 6) return; if (await annonceEcole() && !verifierDodo()) setEtat("repos"); }, 60000);
  window.ecoleTest = { partir, revenir, absente: () => absente, regarder, lire, classe, ou, surveiller, devoirs, carnet: ouvrirCarnet, sac: jeuSac, etat: () => E, numero, reset: () => { E = null; enCours = false; sorti = 0; absente = false; enChemin = false; try { marmotte3D.absente(false); } catch {} decor(); for (const d of [fiche, cl, sac, lecon, dev, carnet]) d.hidden = true; occuper(false); }, N: [LECONS.length, MOTS.length], verif: () => LECONS.concat(LECTURES.map((x) => ["", ...x])).every((l) => l[3].length === 3 && new Set(l[3]).size === 3) };
})();
