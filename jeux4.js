/* ===== Jouer à 3 ou 4 : choisir qui joue, et faire parler Marmotte à chacun ===== */
(function () {
  const st = document.createElement("style");
  st.textContent = `#qui{position:fixed;inset:0;z-index:60;background:rgba(20,40,80,.55);display:flex;align-items:center;justify-content:center}#qui[hidden]{display:none}
#qui .c{background:#fff;border-radius:26px;padding:20px 18px;width:min(90vw,380px);text-align:center;box-shadow:0 12px 40px #0006}
#qui h3{margin:0 0 4px;font-size:22px;color:#2b4a6f}#qui p{margin:0 0 14px;font-size:16px;color:#5b6b80}
#qui .g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}
#qui .g button{min-height:58px;border-radius:18px;border:3px solid #dbe6f3;background:#f4f8fd;font-size:18px;font-weight:bold;font-family:inherit;color:#2b4a6f}
#qui .g button.o{background:#fff3c9;border-color:#f0b429}
#qui .go{width:100%;min-height:60px;border:0;border-radius:32px;background:#6cc36c;color:#fff;font-size:21px;font-weight:bold;font-family:inherit;box-shadow:0 5px 0 #3f8f3f}
.plus4{position:absolute;left:12px;width:auto;height:42px;padding:0 12px;border:none;border-radius:21px;background:rgba(255,255,255,.92);font-size:18px;box-shadow:0 2px 8px rgba(0,0,0,.15)}`;
  document.head.appendChild(st);
  const ov = document.createElement("div"); ov.id = "qui"; ov.hidden = true;
  ov.innerHTML = '<div class="c"><h3>Qui joue avec nous ?</h3><p>Touche 1 ou 2 personnes, ou aucune pour jouer à deux.</p><div class="g"></div><button class="go"></button></div>';
  document.body.appendChild(ov);
  const NOMS = ["Papa", "Maman", "Papoume", "Mamoune", "Un copain", "Une copine"], g = ov.querySelector(".g"), go = ov.querySelector(".go");
  let choix = [];
  const maj = () => { [...g.children].forEach((b) => b.classList.toggle("o", choix.includes(b.dataset.n))); go.textContent = "Jouer à " + (2 + choix.length) + " !"; };
  for (const n of NOMS) { const b = document.createElement("button"); b.dataset.n = n; b.textContent = n; b.onclick = () => { choix = choix.includes(n) ? choix.filter((x) => x !== n) : choix.concat(n).slice(-2); maj(); }; g.appendChild(b); }
  // renvoie la liste des personnes en plus (0, 1 ou 2)
  window.choisirJoueurs = () => new Promise((ok) => { choix = []; maj(); ov.hidden = false; try { jouer(null, "Qui joue avec nous ?"); } catch {} go.onclick = () => { ov.hidden = true; ok(choix.slice()); }; });
  // « Hector avance » devient « Le lutin avance » (3e joueur) ou « Le bonhomme de neige avance » (4e joueur)
  window.PIONS4 = { c: { nom: "le lutin", ico: "🧝" }, d: { nom: "le bonhomme de neige", ico: "⛄" } };
  window.textePion = (t, q, prenom) => t.replace(/(Allez|Vas-y) Hector/g, "$1 " + prenom.toLowerCase().replace(/^(papa|maman|papoume|mamoune)$/, (m) => m[0].toUpperCase() + m.slice(1)).replace(/^une? /, ""))
    .replace(/(^|[.!?…] +)Hector/g, (m, a) => a + PIONS4[q].nom[0].toUpperCase() + PIONS4[q].nom.slice(1)).replace(/Hector/g, PIONS4[q].nom);
  window.appelJoueur = (n) => /^Une? /.test(n) ? "À toi, " + n.replace(/^Une? /, "") + " !" : "À toi, " + n + " !";
})();
