/* ===== Noël de Marmotte : le lait et la carotte le 24 au soir, les paquets au pied du sapin à partir du 25 ===== */
(function () {
  // l'heure de Paris (l'Atelier peut choisir une autre date pour les essais)
  window.quand = () => {
    const f = window.atelier && atelier.force.date; if (f) return { j: f.slice(0, 10), h: +f.slice(11, 13) + +f.slice(14, 16) / 60 };
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { j: p.year + "-" + p.month + "-" + p.day, h: (+p.hour % 24) + +p.minute / 60 };
  };
  const CADEAUX = [
    { id: "echarpe", img: "rouge", pour: "Marmotte", x: -1.08, z: 1.05, t: .34, ico: "🧣", titre: "Une écharpe rouge !",
      avant: "Oh ! Celui-là, c'est écrit Marmotte ! Il est pour moi ! Tu veux bien m'aider à l'ouvrir ?", apres: "Une belle écharpe rouge ! Elle est toute douce ! Regarde, je la mets tout de suite. Comment tu me trouves ?" },
    { id: "cartable", img: "bleu", pour: "Marmotte", x: -.72, z: 1.05, t: .48, ico: "🎒", titre: "Un cartable tout neuf !",
      avant: "Encore un pour moi ? Il est tout en hauteur, celui-là… Ouvre vite !", apres: "Un cartable ? Mais… pourquoi le Père Noël m'a apporté un cartable ? C'est un vrai mystère ! Je vais le garder à côté de moi, on trouvera bien pourquoi !" },
    { id: "bonnet", img: "vert", pour: "Hector", x: -.36, z: 1.05, t: .34, ico: "🎅", titre: "Un mini bonnet de Noël !",
      avant: "Celui-là, il est pour Hector ! Regarde, il trépigne ! Ouvre-le pour lui !", apres: "Un mini bonnet de Noël, juste à la taille d'Hector ! Oh, regarde comme il est mignon !" },
    { id: "jeu", img: "dore", pour: "Aaron", x: .06, z: 1.05, t: .42, ico: "🪜", titre: "Le jeu des échelles de la montagne magique !",
      avant: "Et le paquet doré, le plus beau de tous… il est pour toi, Aaron ! Vas-y, ouvre-le !", apres: "Waouh ! Le jeu des échelles de la montagne magique ! On peut y jouer tous les deux, et même à quatre avec papa et maman ! Regarde bien le bouton des jeux !" },
  ];
  document.head.insertAdjacentHTML("beforeend", `<style>
#pied{position:absolute;inset:0;pointer-events:none;z-index:2}#pied>*{position:absolute;transform:translate(-50%,-100%)}
#pied .pq{pointer-events:auto;border:0;background:none;padding:0;filter:drop-shadow(0 4px 4px rgba(30,40,70,.35))}#pied .pq img{display:block;height:100%}
#pied .pq span{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);background:#fffbe9;border:1.5px solid #e0b64a;border-radius:8px;padding:1px 6px;font-size:12px;font-weight:bold;color:#7a4a1f;white-space:nowrap}
#pied .pq:nth-child(even) span{bottom:-31px}#pied .pq.vite{animation:pqSaute 1.1s ease-in-out infinite}@keyframes pqSaute{0%,60%,100%{transform:translate(-50%,-100%)}20%{transform:translate(-50%,-116%) rotate(-5deg)}40%{transform:translate(-50%,-103%) rotate(5deg)}}
#pied .lait{font-size:34px;line-height:1;filter:drop-shadow(0 3px 3px rgba(30,40,70,.3))}
.dodo #pied .pq,.ecoute #pied .pq{pointer-events:none}
#ouvre{position:fixed;inset:0;z-index:50;background:radial-gradient(circle at 50% 45%,rgba(255,226,140,.96),rgba(190,40,40,.96));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:20px;box-sizing:border-box}#ouvre[hidden]{display:none}
#ouvre .b{width:min(70vw,300px);height:min(70vw,300px);display:flex;align-items:center;justify-content:center;border:0;background:none;padding:0;position:relative}
#ouvre .b img{max-width:100%;max-height:100%;filter:drop-shadow(0 14px 16px rgba(80,20,0,.4))}#ouvre .b.s img{animation:secoue .45s}@keyframes secoue{25%{transform:rotate(-9deg) scale(1.06)}75%{transform:rotate(9deg) scale(1.06)}}
#ouvre .b .c{font-size:150px;line-height:1;animation:sort .8s cubic-bezier(.2,1.7,.4,1)}@keyframes sort{0%{transform:scale(0) rotate(-40deg)}}
#ouvre .b .plat{width:190px;height:290px;border-radius:18px;border:7px solid #fff;object-fit:cover;object-position:top;animation:sort .8s cubic-bezier(.2,1.7,.4,1)}
#ouvre h3{margin:0;font-size:26px;color:#fff;text-shadow:0 2px 6px rgba(90,20,0,.6)}#ouvre p{margin:0;font-size:18px;color:#fff;max-width:340px;line-height:1.35;text-shadow:0 1px 4px rgba(90,20,0,.6)}
#ouvre .ok{min-width:200px;min-height:58px;border:0;border-radius:30px;background:#6cc36c;color:#fff;font-size:20px;font-weight:bold;font-family:inherit;box-shadow:0 5px 0 #3f8f3f}#ouvre .ok[hidden]{display:none}
#ouvre i{position:absolute;font-style:normal;font-size:26px;pointer-events:none}</style>`);
  const pied = document.createElement("div"); pied.id = "pied"; document.getElementById("scene").appendChild(pied);
  const ov = document.createElement("div"); ov.id = "ouvre"; ov.hidden = true;
  ov.innerHTML = '<h3></h3><button class="b" aria-label="Ouvrir le paquet"></button><p></p><button class="ok" hidden>Super !</button>'; document.body.appendChild(ov);
  const q = (c) => ov.querySelector(c), attendre = (ms) => new Promise((r) => setTimeout(r, ms));
  let etatN = null, enCours = false; // etatN : { lait, paquets, echarpe, cartable, bonnet, jeu }
  const montre = {};
  async function lire() { try { const r = await rpcAvec("noel_etat", {}); if (r && typeof r === "object") etatN = r; } catch {} return etatN; }
  const phase = () => { const { j, h } = quand(); return j === "2026-12-24" && h >= 17 ? "veille" : (j === "2026-12-25" ? h >= 5 : j > "2026-12-25") ? (j <= "2027-01-06" ? "matin" : "apres") : null; };
  const reste = () => CADEAUX.filter((c) => !etatN[c.id]);
  function dessiner() {
    pied.innerHTML = ""; if (!etatN || !window.marmotte3D || !marmotte3D.ecranDe) return;
    const ph = phase(), pose = (el, x, z, taille) => { const a = marmotte3D.ecranDe(x, -.8, z), b = marmotte3D.ecranDe(x, -.8 + (taille || .3), z); el.style.left = a.x + "px"; el.style.top = a.y + "px"; if (taille) el.style.height = Math.abs(a.y - b.y) + "px"; pied.appendChild(el); };
    if (ph === "veille" && etatN.lait) for (const [e, x] of [["🥛", -.95], ["🥕", -.62]]) { const s = document.createElement("div"); s.className = "lait"; s.textContent = e; pose(s, x, .7); }
    if (ph === "matin" && etatN.paquets) for (const c of reste()) {
      const b = document.createElement("button"); b.className = "pq" + (c.id === "jeu" && reste().length > 1 ? "" : " vite"); b.style.animationDelay = CADEAUX.indexOf(c) * .25 + "s"; b.setAttribute("aria-label", "Paquet pour " + c.pour);
      b.innerHTML = `<img src="noel/${c.img}.webp?v=1" alt=""><span>${c.pour}</span>`; b.onclick = () => ouvrirPaquet(c); pose(b, c.x, c.z, c.t);
    }
    if (marmotte3D.objet) for (const o of ["echarpe", "cartable", "bonnet"]) { const oui = !!etatN[o] && !(o === "bonnet" && ph === "apres"); if (oui !== !!montre[o]) { marmotte3D.objet(o, oui); montre[o] = oui; } }
  }
  async function parle(t) { setEtat("parle"); dire(t); await jouer(null, t); }
  async function ouvrirPaquet(c) {
    if (enCours || etat !== "repos" || verifierDodo()) return; if (!voixDebloquee) { reveiller(); return; }
    derniereActivite = Date.now(); enCours = true;
    if (c.id === "jeu" && reste().length > 1) { await parle("Hihi, le paquet doré, c'est le plus beau : on le garde pour la fin ! Ouvre d'abord les autres !"); setEtat("repos"); enCours = false; return; }
    videoEnCours = true; // les autres annonces attendent
    ov.hidden = false; q("h3").textContent = "Pour " + c.pour; q("p").textContent = "Touche le paquet pour déchirer le papier !"; q(".ok").hidden = true;
    const b = q(".b"); b.className = "b"; b.innerHTML = `<img src="noel/${c.img}.webp?v=1" alt="">`;
    const dit = jouer(null, c.avant); let n = 0;
    await new Promise((ok) => { b.onclick = () => {
      n++; b.classList.remove("s"); void b.offsetWidth; b.classList.add("s"); eclats(n < 3 ? 6 : 26); if (n === 3) { b.onclick = null; setTimeout(ok, 450); } else q("p").textContent = n === 1 ? "Encore !" : "Encore une fois !";
    }; });
    try { speechSynthesis.cancel(); lecteur.pause(); } catch {}
    b.innerHTML = c.id === "jeu" ? '<img class="plat" src="echelles/fond.jpg?v=1" alt="">' : `<span class="c">${c.ico}</span>`; q("h3").textContent = c.titre; q("p").textContent = c.apres;
    etatN[c.id] = true; rpcAvec("noel_ouvert", { nom: c.id }).catch(() => {}); dessiner();
    const fin = new Promise((ok) => { q(".ok").onclick = ok; }); q(".ok").hidden = false;
    await Promise.race([dit, attendre(300)]); jouer(null, c.apres).catch(() => {}); await fin;
    try { speechSynthesis.cancel(); lecteur.pause(); } catch {}
    ov.hidden = true; videoEnCours = false; derniereActivite = Date.now(); marmotte3D.une("joie");
    if (c.id === "bonnet" && window.hectorDit) { try { marmotte3D.dino.saute(3); hectorDit(["merci", "content"]); } catch {} }
    if (c.id === "jeu") { if (window.montrerJeu) montrerJeu("echelles"); rpcAvec("nouveau_jeu_fait", { nom: "echelles" }).catch(() => {}); await parle("Appuie sur Les échelles, et on fait notre première partie ! Joyeux Noël, mon copain !"); }
    else { const r = reste(); if (r.length === 1) await parle("Il ne reste plus que le paquet doré ! Celui-là, il est pour toi !"); }
    if (!verifierDodo()) setEtat("repos"); enCours = false;
  }
  function eclats(n) { for (let i = 0; i < n; i++) { const e = document.createElement("i"); e.textContent = ["✨", "⭐", "🎉", "❄️"][i % 4]; e.style.left = "45%"; e.style.top = "45%"; q(".b").appendChild(e); const a = Math.random() * 6.28, d = 90 + Math.random() * 130; e.animate([{ transform: "scale(.4)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1.3)`, opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => e.remove(); } }
  // dans la chaîne des annonces
  window.annonceNoel = async () => {
    if (enCours || !voixDebloquee || document.hidden || damesEnCours || chronoEnCours || oeufEnCours || videoEnCours || !window.marmotte3D) return false;
    const ph = phase(); if (ph !== "veille" && ph !== "matin") return false;
    if (!(await lire())) return false;
    if (ph === "veille" && !etatN.lait) {
      enCours = true; derniereActivite = Date.now(); rpcAvec("noel_ouvert", { nom: "lait" }).catch(() => {}); marmotte3D.une("joie");
      await parle("Aaron, c'est ce soir ! Le Père Noël va passer ! Regarde, j'ai préparé quelque chose au pied de mon sapin…"); etatN.lait = true; dessiner();
      await parle("Un verre de lait pour le Père Noël, et une carotte pour ses rennes ! Ce soir, il faut aller au dodo bien vite, sinon il ne passera pas ! Je suis trop excitée !"); enCours = false; return true;
    }
    if (ph === "matin" && !etatN.paquets) {
      enCours = true; derniereActivite = Date.now(); rpcAvec("noel_ouvert", { nom: "paquets" }).catch(() => {}); marmotte3D.une("joie");
      await parle("Aaron ! Aaron ! Il est passé ! Le Père Noël est passé aussi chez moi !" + (etatN.lait ? " Le verre de lait est tout vide, et les rennes ont mangé toute la carotte !" : "") + " Regarde au pied de mon sapin…"); etatN.paquets = true; dessiner();
      marmotte3D.une("joie"); await parle("Des cadeaux ! Il y en a quatre ! Touche un paquet, et on l'ouvre ensemble !"); enCours = false; return true;
    }
    return false;
  };
  async function regarder() { if (enCours || !phase()) { return; } await lire(); dessiner(); }
  setTimeout(regarder, 6000); setInterval(regarder, 60000); addEventListener("resize", dessiner);
  setInterval(async () => { if (etat !== "repos") return; if (await annonceNoel() && !verifierDodo()) setEtat("repos"); }, 30000);
  window.noelTest = { reset: () => { etatN = null; enCours = false; ov.hidden = true; videoEnCours = false; pied.innerHTML = ""; for (const o of Object.keys(montre)) { marmotte3D.objet(o, false); delete montre[o]; } }, regarder, ouvrir: (id) => ouvrirPaquet(CADEAUX.find((c) => c.id === id)), etat: () => etatN };
})();
