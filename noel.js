/* ===== Noël de Marmotte : le lait et la carotte le 24 au soir, les paquets au pied du sapin à partir du 25 ===== */
(function () {
  // l'heure de Paris (l'Atelier peut choisir une autre date pour les essais)
  window.quand = () => {
    const f = window.atelier && atelier.force.date; if (f) return { j: f.slice(0, 10), h: +f.slice(11, 13) + +f.slice(14, 16) / 60 };
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { j: p.year + "-" + p.month + "-" + p.day, h: (+p.hour % 24) + +p.minute / 60 };
  };
  const CADEAUX = [
    { id: "echarpe", img: "rouge", pour: "Marmotte", x: -1.33, z: .02, t: .27, ico: "🧣", titre: "Une écharpe rouge !",
      avant: "Oh ! Celui-là, c'est écrit Marmotte ! Il est pour moi ! Tu veux bien m'aider à l'ouvrir ?", apres: "Une belle écharpe rouge ! Elle est toute douce ! Regarde, je la mets tout de suite. Comment tu me trouves ?" },
    { id: "cartable", img: "bleu", pour: "Marmotte", x: -1.1, z: -.06, t: .4, ico: "🎒", titre: "Un cartable tout neuf !",
      avant: "Encore un pour moi ? Il est tout en hauteur, celui-là… Ouvre vite !", apres: "Un cartable ? Mais… pourquoi le Père Noël m'a apporté un cartable ? C'est un vrai mystère ! Je vais le garder à côté de moi, on trouvera bien pourquoi !" },
    { id: "bonnet", img: "vert", pour: "Hector", x: -.88, z: .06, t: .25, ico: "🎅", titre: "Un mini bonnet de Noël !",
      avant: "Celui-là, il est pour Hector ! Regarde, il trépigne ! Ouvre-le pour lui !", apres: "Un mini bonnet de Noël, juste à la taille d'Hector ! Oh, regarde comme il est mignon !" },
    { id: "jeu", img: "dore", pour: "Aaron", x: -.65, z: 0, t: .31, ico: "🪜", titre: "Le jeu des échelles de la montagne magique !",
      avant: "Et le paquet doré, le plus beau de tous… il est pour toi, Aaron ! Vas-y, ouvre-le !", apres: "Waouh ! Le jeu des échelles de la montagne magique ! On peut y jouer tous les deux, et même à quatre avec papa et maman ! Regarde bien le bouton des jeux !" },
  ];
  document.head.insertAdjacentHTML("beforeend", `<style>
#pied{position:absolute;inset:0;pointer-events:none;z-index:2}#pied>*{position:absolute;transform:translate(-50%,-100%)}
#pied .pq{pointer-events:auto;border:0;background:none;padding:0;filter:drop-shadow(0 4px 4px rgba(30,40,70,.35))}#pied .pq img{display:block;height:100%}
#pied .pq span{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);background:#fffbe9;border:2px solid #e0b64a;border-radius:10px;padding:2px 7px;font-size:14px;font-weight:bold;color:#7a4a1f;white-space:nowrap;opacity:0;transition:opacity .4s}
.zsapin.pret #pied .pq span{opacity:1}.zsapin.pret #pied .pq:nth-of-type(even) span{bottom:-36px}
#pied .pq.vite{animation:pqSaute 1.9s ease-in-out infinite}@keyframes pqSaute{0%,55%,100%{transform:translate(-50%,-100%)}18%{transform:translate(-50%,-109%) rotate(-4deg)}36%{transform:translate(-50%,-102%) rotate(4deg)}}
#pied .zone{pointer-events:auto;border:0;background:none;padding:0}
#pied .lait{line-height:1;filter:drop-shadow(0 3px 3px rgba(30,40,70,.3))}
#pied .lum{border-radius:50%;pointer-events:none;opacity:0;transform:translate(-50%,-50%);animation:lum 1.5s ease-in-out infinite}@keyframes lum{0%,100%{opacity:.1}50%{opacity:1}}
body>*{transition:opacity .5s}body.zsapin>*:not(#scene):not(#ouvre):not(#sapin-retour):not([id^="atl"]){opacity:0!important;pointer-events:none!important}
body::before{transition:transform 1.5s cubic-bezier(.65,0,.35,1);transform-origin:22% 64%}body.zsapin::before{transform:scale(1.9)}
#m3d.plein{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;transform:none!important}.zsapin #bulle{z-index:3;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 100px);width:max-content;max-width:86vw;box-sizing:border-box;min-height:0;font-size:18px}.zsapin #bulle::after,.zsapin #bulle::before{display:none}
#sapin-retour{position:fixed;left:16px;bottom:calc(env(safe-area-inset-bottom) + 26px);z-index:40;min-height:58px;padding:0 24px;border:0;border-radius:30px;background:#fff;color:#2b4a6f;font-size:19px;font-weight:bold;font-family:inherit;box-shadow:0 4px 14px #0004}#sapin-retour[hidden]{display:none}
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
  const retour = document.createElement("button"); retour.id = "sapin-retour"; retour.hidden = true; retour.textContent = "← Retour"; document.body.appendChild(retour);
  let zoom = false, bouge = false;
  const q = (c) => ov.querySelector(c), attendre = (ms) => new Promise((r) => setTimeout(r, ms));
  let etatN = null, enCours = false; // etatN : { lait, paquets, echarpe, cartable, bonnet, jeu }
  const montre = {};
  async function lire() { try { const r = await rpcAvec("noel_etat", {}); if (r && typeof r === "object") etatN = r; } catch {} return etatN; }
  const phase = () => { const { j, h } = quand(); return j === "2026-12-24" && h >= 17 ? "veille" : (j === "2026-12-25" ? h >= 5 : j > "2026-12-25") ? (j <= "2027-01-06" ? "matin" : "apres") : null; };
  const reste = () => CADEAUX.filter((c) => !etatN[c.id]);
  // les paquets suivent la caméra : place() les remet au bon endroit à chaque image du zoom
  const poses = [], LUM = Array.from({ length: 22 }, (_, i) => { const y = .12 + (i / 22) * .85, a = i * 2.4; return { x: -1 + Math.sin(a) * .42 * (1 - y / 1.5), y, c: ["#ffe27a", "#ff7a6b", "#8fd8ff", "#a6f08f"][i % 4], d: (i * .37) % 1.5 }; });
  function place() {
    for (const { el, x, y, z, t, l } of poses) { const a = marmotte3D.ecranDe(x, -.8 + (y || 0), z), b = marmotte3D.ecranDe(x, -.8 + (y || 0) + t, z), h = Math.abs(a.y - b.y); el.style.left = a.x + "px"; el.style.top = a.y + "px"; if (el.className === "lait") el.style.fontSize = h + "px"; else el.style.height = h + "px"; if (l) el.style.width = h * l + "px"; if (el.className === "lum") el.style.boxShadow = `0 0 ${h * 1.6}px ${h * .7}px ${el.dataset.c}`; }
  }
  window.apresCamera = place;
  function dessiner() {
    pied.innerHTML = ""; poses.length = 0; if (!etatN || !window.marmotte3D || !marmotte3D.ecranDe) return;
    const ph = phase(), pose = (el, o) => { poses.push(Object.assign({ el }, o)); pied.appendChild(el); }, el = (n, c) => { const e = document.createElement(n); e.className = c; return e; };
    const lait = ph === "veille" && etatN.lait, paquets = ph === "matin" && reste().length;
    if ((lait || paquets) && !zoom) { const z = el("button", "zone"); z.setAttribute("aria-label", "Regarder le sapin de près"); z.onclick = () => zoomer(true); pose(z, { x: -1, z: 0, t: 1.35, l: .62 }); }
    if (lait || paquets) for (const g of LUM) { const e = el("div", "lum"); e.style.background = g.c; e.dataset.c = g.c; e.style.animationDelay = -g.d + "s"; pose(e, { x: g.x, y: g.y + .1, z: .1, t: .018, l: 1 }); }
    if (lait) for (const [e, x] of [["🥛", -1.14], ["🥕", -.84]]) { const s = el("div", "lait"); s.textContent = e; pose(s, { x, z: .08, t: .24 }); }
    if (paquets) for (const c of reste()) {
      const b = el("button", "pq" + (c.id === "jeu" && reste().length > 1 ? "" : " vite")); b.style.animationDelay = CADEAUX.indexOf(c) * .35 + "s"; b.setAttribute("aria-label", "Paquet pour " + c.pour);
      b.innerHTML = `<img src="noel/${c.img}.webp?v=1" alt=""><span>${c.pour}</span>`; b.onclick = () => (zoom ? ouvrirPaquet(c, b) : zoomer(true)); pose(b, c);
    }
    place();
    if (marmotte3D.objet) for (const o of ["echarpe", "cartable", "bonnet"]) { const oui = !!etatN[o] && !(o === "bonnet" && ph === "apres"); if (oui !== !!montre[o]) { marmotte3D.objet(o, oui); montre[o] = oui; } }
  }
  async function parle(t) { setEtat("parle"); dire(t); await jouer(null, t); }
  const taire = () => { try { speechSynthesis.cancel(); lecteur.pause(); } catch {} };
  const voix = (t) => { taire(); dire(t); return jouer(null, t).catch(() => {}); };
  async function zoomer(oui, muet) { // la caméra glisse vers le pied du sapin (ou revient)
    if (bouge || zoom === oui) return; if (oui && !muet) { if (enCours || etat !== "repos" || verifierDodo()) return; if (!voixDebloquee) { reveiller(); return; } }
    bouge = true; zoom = oui; derniereActivite = Date.now(); videoEnCours = oui; document.body.classList.toggle("zsapin", oui); document.body.classList.remove("pret"); retour.hidden = true;
    if (!oui) taire(); dessiner(); const parole = oui && !muet ? voix(phase() === "veille" ? "Le lait pour le Père Noël, et la carotte pour les rennes ! Tout est prêt !" : reste().length === 1 ? "Le paquet doré ! Il est pour toi, touche-le !" : "Oh, comme ils sont beaux ! On ouvre lequel ?") : null;
    await marmotte3D.vueSapin(oui); bouge = false; if (zoom) { document.body.classList.add("pret"); retour.hidden = !!muet; } dessiner(); return parole;
  }
  retour.onclick = () => { if (!enCours) zoomer(false); };
  async function ouvrirPaquet(c, depuis) {
    if (enCours || bouge || etat !== "repos" || verifierDodo()) return; if (!voixDebloquee) { reveiller(); return; }
    if (!zoom) { await zoomer(true, true); }
    derniereActivite = Date.now(); enCours = true;
    if (c.id === "jeu" && reste().length > 1) { enCours = false; retour.hidden = false; voix("Hihi, le paquet doré, c'est le plus beau : on le garde pour la fin ! Ouvre d'abord les autres !"); return; }
    videoEnCours = true; // les autres annonces attendent
    ov.hidden = false; q("h3").textContent = "Pour " + c.pour; q("p").textContent = "Touche le paquet pour déchirer le papier !"; q(".ok").hidden = true;
    const b = q(".b"); b.className = "b"; b.innerHTML = `<img src="noel/${c.img}.webp?v=1" alt="">`;
    retour.hidden = true; taire(); if (depuis) { const a = depuis.getBoundingClientRect(), z = b.getBoundingClientRect(); b.animate([{ transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px,${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${a.height / z.height})` }, { transform: "translate(0,-40px) scale(1.12)", offset: .75 }, { transform: "none" }], { duration: 750, easing: "ease-out" }); ov.animate([{ backgroundColor: "transparent", opacity: .4 }, { opacity: 1 }], 500); }
    const dit = jouer(null, c.avant); let n = 0;
    await new Promise((ok) => { b.onclick = () => {
      n++; b.classList.remove("s"); void b.offsetWidth; b.classList.add("s"); eclats(n < 3 ? 6 : 26); if (n === 3) { b.onclick = null; setTimeout(ok, 450); } else q("p").textContent = n === 1 ? "Encore !" : "Encore une fois !";
    }; });
    try { speechSynthesis.cancel(); lecteur.pause(); } catch {}
    b.innerHTML = c.id === "jeu" ? '<img class="plat" src="echelles/fond.jpg?v=1" alt="">' : (c.id === "cartable" ? '<img src="noel/cartable.webp?v=1" alt="" style="animation:sort .8s cubic-bezier(.2,1.7,.4,1)">' : `<span class="c">${c.ico}</span>`); q("h3").textContent = c.titre; q("p").textContent = c.apres;
    etatN[c.id] = true; rpcAvec("noel_ouvert", { nom: c.id }).catch(() => {}); dessiner(); if (window.armoire) { armoire.noelEtat(etatN); if (c.id === "echarpe") armoire.oublier("cou"); }
    const fin = new Promise((ok) => { q(".ok").onclick = ok; }); q(".ok").hidden = false;
    await Promise.race([dit, attendre(300)]); jouer(null, c.apres).catch(() => {}); await fin;
    try { speechSynthesis.cancel(); lecteur.pause(); } catch {}
    ov.hidden = true; derniereActivite = Date.now();
    if (c.id !== "jeu") { enCours = false; retour.hidden = false; if (c.id === "bonnet" && window.hectorDit) { try { hectorDit(["merci", "content"]); } catch {} } voix(reste().length === 1 ? "Il ne reste plus que le paquet doré ! Celui-là, il est pour toi !" : "On en ouvre un autre ?"); return; }
    await zoomer(false, true); videoEnCours = false; marmotte3D.une("joie"); try { marmotte3D.dino.saute(3); } catch {}
    if (window.montrerJeu) montrerJeu("echelles"); rpcAvec("nouveau_jeu_fait", { nom: "echelles" }).catch(() => {}); if (window.messageEtoiles) await window.messageEtoiles(); if (window.courrier && courrier.scene) await courrier.scene(); if (!etatN.magie && marmotte3D.promenade) await magie(); if (window.montrerJeu) montrerJeu("echelles"); await parle("Et maintenant, appuie sur Les échelles, et on fait notre première partie ! Joyeux Noël, mon copain !");
    if (!verifierDodo()) setEtat("repos"); enCours = false;
  }
  function eclats(n) { for (let i = 0; i < n; i++) { const e = document.createElement("i"); e.textContent = ["✨", "⭐", "🎉", "❄️"][i % 4]; e.style.left = "45%"; e.style.top = "45%"; q(".b").appendChild(e); const a = Math.random() * 6.28, d = 90 + Math.random() * 130; e.animate([{ transform: "scale(.4)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(1.3)`, opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => e.remove(); } }
  // ---------- la magie du Père Noël : elle se lève, marche, rit et fait un vrai câlin ----------
  let pluie = null;
  function magieAutour(oui) { clearInterval(pluie); pluie = null; if (!oui) return; const sc = document.getElementById("scene");
    pluie = setInterval(() => { const e = document.createElement("i"); e.textContent = ["✨", "⭐", "💫", "❄️"][Math.floor(Math.random() * 4)]; e.style.cssText = `position:absolute;font-style:normal;pointer-events:none;z-index:4;font-size:${16 + Math.random() * 18}px;left:${15 + Math.random() * 70}%;top:${45 + Math.random() * 45}%`; sc.appendChild(e); e.animate([{ transform: "scale(.2)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "translateY(-120px) scale(1.2)", opacity: 0 }], { duration: 1500, easing: "ease-out" }).onfinish = () => e.remove(); }, 130); }
  window.noelLien = { marcher, poussiere: magieAutour, magieFaite: () => !!(etatN && etatN.magie), paquets: () => { const { j } = quand(); return !!etatN && phase() === "matin" && j <= "2026-12-26" && reste().length > 0; } }; // paquets : il en reste à ouvrir, le micro ne s'ouvre pas tout seul
  async function magie() {
    const M = marmotte3D; figerBulle(true); try { await magieScene(M); } finally { figerBulle(false); }
  }
  function figerBulle(oui) { // la bulle prend tout de suite la hauteur de la plus longue phrase : elle ne pousse plus Marmotte au milieu d'un mouvement
    const b = document.getElementById("bulle"); b.style.transition = "min-height .7s ease"; if (!oui) { b.style.minHeight = "64px"; setTimeout(() => { b.style.minHeight = b.style.transition = ""; }, 800); return; }
    b.style.minHeight = b.offsetHeight + "px"; void b.offsetHeight;
    const c = b.cloneNode(false); c.removeAttribute("id"); c.className = ""; const st = getComputedStyle(b); c.style.cssText = `position:absolute;visibility:hidden;box-sizing:${st.boxSizing};width:${b.parentNode.clientWidth * .92}px;padding:${st.padding};font:${st.font};line-height:${st.lineHeight}`;
    c.textContent = PLUS_LONGUE; b.parentNode.appendChild(c); const h = c.offsetHeight; c.remove(); b.style.minHeight = h + "px";
  }
  const PLUS_LONGUE = "Et le plus important… maintenant, je peux te faire un vrai câlin ! Viens dans mes bras !";
  async function magieScene(M) {
    dessiner(); rpcAvec("noel_ouvert", { nom: "magie" }).catch(() => {}); etatN.magie = true;
    await parle("Aaron, attends… Il y a encore quelque chose ! Je sens de la magie dans mes pattes !");
    magieAutour(true); setEtat("parle"); const t1 = "Regarde ce que le Père Noël me permet de faire maintenant !"; dire(t1); await jouer(null, t1);
    const marche = M.promenade([-.32, .32]); await attendre(1700); const t2 = "Je marche ! Aaron, je marche ! Regarde-moi !"; dire(t2); jouer(null, t2).catch(() => {}); await marche; magieAutour(false);
    const rit = M.faire("rit"), t3 = "Hihihi ! Ça chatouille, la magie !"; dire(t3); await Promise.all([jouer(null, t3).catch(() => {}), rit]);
    const t4 = PLUS_LONGUE; dire(t4); const v = jouer(null, t4).catch(() => {}); await attendre(2600); const co = document.createElement("div"); co.className = "coeur"; co.textContent = "❤️"; document.getElementById("scene").appendChild(co); setTimeout(() => co.remove(), 2500); await M.faire("calin"); await v;
    await parle("Merci, Père Noël ! C'est le plus beau Noël de ma vie !");
  }
  // ensuite, ses nouveaux gestes accompagnent ce qu'elle dit
  // « Marmotte, marche ! » : quand elle dit « je marche », elle se lève et se promène pour de vrai
  let balade = false, derniereBalade = 0;
  async function marcher() { // pendant la promenade, aucun autre geste ne la coupe
    const M = window.marmotte3D; if (balade || enCours || !M || !M.promenade || (M.estAbsente && M.estAbsente())) return false;
    const c = document.getElementById("m3d"), une = M.une, geste = M.geste; balade = true; derniereBalade = Date.now(); M.une = M.geste = () => {}; if (c) c.style.pointerEvents = "none";
    try { await Promise.race([M.promenade([-.32, .32]), attendre(30000)]); } catch {} finally { M.une = une; M.geste = geste; if (c) c.style.pointerEvents = ""; balade = false; } return true;
  }
  const direAvant = window.dire; let dernierGeste = "";
  window.dire = function (t) { const r = direAvant.apply(this, arguments);
    if (etatN && etatN.magie && etat === "parle" && t && /\bje (re)?marche\b|\bje me promène|petite promenade/i.test(t) && Date.now() - derniereBalade > 9000) { dernierGeste = t; marcher(); return r; }
    try { if (etatN && etatN.magie && !enCours && !balade && etat === "parle" && t && t !== dernierGeste) { dernierGeste = t; const g = /hihi|haha|ha ha|rigol|trop drôle/i.test(t) ? "rit" : /câlin|dans mes bras|serre fort/i.test(t) ? "calin" : /je ne sais pas|aucune idée|je me demande/i.test(t) ? "epaules" : /bâill|fatigué|bonne nuit/i.test(t) ? "etire" : null; if (g) setTimeout(() => marmotte3D.une(g), 250); } } catch {} return r; };
  // dans la chaîne des annonces
  window.annonceNoel = async () => {
    if (enCours || !voixDebloquee || document.hidden || damesEnCours || chronoEnCours || oeufEnCours || videoEnCours || !window.marmotte3D) return false;
    habiller(); const ph = phase(); if (ph !== "veille" && ph !== "matin") return false;
    if (!(await lire())) return false;
    if (ph === "veille" && !etatN.lait) {
      enCours = true; derniereActivite = Date.now(); rpcAvec("noel_ouvert", { nom: "lait" }).catch(() => {}); marmotte3D.une("joie");
      await parle("Aaron, c'est ce soir ! Le Père Noël va passer ! J'ai mis mon beau costume de Noël, tu as vu ? Et regarde, j'ai préparé quelque chose au pied de mon sapin…"); etatN.lait = true; dessiner(); await zoomer(true, true);
      await parle("Un verre de lait pour le Père Noël, et une carotte pour ses rennes ! Ce soir, il faut aller au dodo bien vite, sinon il ne passera pas ! Je suis trop excitée !"); await zoomer(false, true); enCours = false; return true;
    }
    if (costumeDuJour() === "nouvel_an" && !etatN.smoking) {
      enCours = true; derniereActivite = Date.now(); etatN.smoking = true; rpcAvec("noel_ouvert", { nom: "smoking" }).catch(() => {}); marmotte3D.une("danse");
      await parle(quand().j === "2027-01-01" ? "Bonne année Aaron ! Regarde comme je suis élégante ! J'ai mis mon smoking et mon nœud papillon doré, rien que pour toi !" : "Aaron, ce soir c'est le réveillon ! Regarde comme je suis élégante ! J'ai mis mon smoking et mon nœud papillon doré ! On va bientôt changer d'année !"); enCours = false; return true;
    }
    if (ph === "matin" && etatN.jeu && !etatN.magie && marmotte3D.promenade) { enCours = true; derniereActivite = Date.now(); try { await magie(); } finally { magieAutour(false); enCours = false; } return true; } // si la scène a été coupée
    if (ph === "matin" && !etatN.paquets) {
      enCours = true; derniereActivite = Date.now(); rpcAvec("noel_ouvert", { nom: "paquets" }).catch(() => {}); marmotte3D.une("joie");
      await parle("Aaron ! Aaron ! Il est passé ! Le Père Noël est passé aussi chez moi !" + (etatN.lait ? " Le verre de lait est tout vide, et les rennes ont mangé toute la carotte !" : "") + " Regarde au pied de mon sapin…"); etatN.paquets = true; dessiner();
      marmotte3D.une("joie"); await parle("Des cadeaux ! Il y en a quatre ! Touche les cadeaux, on va les voir de tout près !"); enCours = false; return true;
    }
    return false;
  };
  const costumeDuJour = () => { const { j, h } = quand(); return (j === "2026-12-24" && h >= 17) || j === "2026-12-25" || j === "2026-12-26" ? "noel" : (j === "2026-12-31" && h >= 17) || j === "2027-01-01" ? "nouvel_an" : null; };
  function habiller() { if (window.marmotte3D && marmotte3D.costume) marmotte3D.costume(costumeDuJour()); }
  async function regarder() { habiller(); if (enCours || !phase()) { return; } if (zoom && verifierDodo()) { await zoomer(false); } await lire(); if (!enCours && !bouge) dessiner(); }
  new Image().src = "noel/cartable.webp?v=1"; for (const c of CADEAUX) new Image().src = "noel/" + c.img + ".webp?v=1"; // prêts avant qu'on les voie
  (async () => { for (let i = 0; i < 100; i++) { if (window.marmotte3D && marmotte3D.ecranDe && document.getElementById("scene").clientHeight) break; await attendre(150); } await regarder(); setTimeout(dessiner, 1500); setTimeout(dessiner, 4000); })(); // les paquets sont là dès l'ouverture
  setInterval(regarder, 60000); addEventListener("resize", dessiner);
  setInterval(async () => { if (etat !== "repos") return; if (await annonceNoel() && !verifierDodo()) setEtat("repos"); }, 30000);
  window.noelTest = { magie, zoomer, zoom: () => zoom, reset: () => { etatN = null; enCours = false; bouge = false; if (zoom) { zoom = false; document.body.classList.remove("zsapin", "pret"); retour.hidden = true; marmotte3D.vueSapin(false, 1); } taire(); ov.hidden = true; videoEnCours = false; pied.innerHTML = ""; for (const o of Object.keys(montre)) { marmotte3D.objet(o, false); delete montre[o]; } }, regarder, ouvrir: (id) => ouvrirPaquet(CADEAUX.find((c) => c.id === id)), etat: () => etatN };
})();
