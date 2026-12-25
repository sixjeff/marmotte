/* ===== Le code secret : Marmotte ne s'ouvre qu'avec le code d'Aaron, ou celui des grands. Les codes sont vérifiés par le serveur, jamais écrits ici. ===== */
(() => {
  const ATELIER = /\/atelier/.test(location.pathname), CLE = ATELIER ? "essai" : "vrai", attendre = (ms) => new Promise((r) => setTimeout(r, ms));
  const lire = (k, d) => { try { const v = localStorage.getItem("marmotte." + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, garder = (k, v) => { try { localStorage.setItem("marmotte." + k, JSON.stringify(v)); } catch {} };
  const st = document.createElement("style"); st.textContent = `
#verrou{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;box-sizing:border-box;padding:calc(env(safe-area-inset-top) + 10px) 16px calc(env(safe-area-inset-bottom) + 10px);background:radial-gradient(circle at 50% 24%,#3f9a63,#17603f 46%,#0c3a2a);color:#fff;font-family:system-ui,-apple-system,sans-serif;text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none;overflow:hidden;transition:transform .7s cubic-bezier(.6,0,.8,.4)}
#verrou[hidden]{display:none}#verrou.part{transform:translateY(-105%)}
#verrou .pas{position:absolute;width:74px;opacity:.13;pointer-events:none}
#verrou.choix h1{padding:0 50px}#verrou h1{margin:0;color:#fff;font-size:clamp(23px,3.5vh,31px);line-height:1.15;text-shadow:0 3px 0 rgba(0,0,0,.22);position:relative}
#verrou .dit{margin:0;min-height:2.5em;font-size:17.5px;line-height:1.25;max-width:330px;position:relative;display:flex;align-items:center}
#verrou .porte{position:relative;width:clamp(116px,21vh,190px);height:clamp(116px,21vh,190px);flex:none}#verrou .porte svg{width:100%;height:100%;display:block;filter:drop-shadow(0 7px 7px rgba(0,0,0,.35))}
#verrou .roue{transform-origin:100px 100px;transition:transform .9s cubic-bezier(.3,0,.3,1)}#verrou.bon .roue{transform:rotate(300deg)}
#verrou .porte img{position:absolute;right:-46%;bottom:-7%;height:88%;filter:drop-shadow(0 5px 4px rgba(0,0,0,.35));transform-origin:50% 100%}#verrou.bon .porte img{animation:vSaute .5s ease-in-out 3}#verrou.faux .porte img{animation:vNon .16s linear 5}
@keyframes vSaute{50%{transform:translateY(-22px) rotate(-5deg)}}@keyframes vNon{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
#verrou .grr{position:absolute;z-index:2;right:-34%;top:-13%;white-space:nowrap;padding:6px 12px;border-radius:16px;background:#fff;color:#b3261e;font-weight:bold;font-size:18px;opacity:0;transform:scale(.4);transition:.2s}#verrou.faux .grr{opacity:1;transform:none}
#verrou .oeufs{display:flex;gap:14px;position:relative}#verrou .oeufs svg{width:clamp(34px,5.4vh,46px);height:auto;transition:transform .2s}#verrou .oeufs .plein{transform:scale(1.13)}#verrou .oeufs .plein .fond{fill:#fff3d2;stroke:#fff}#verrou .oeufs .plein .taches{opacity:1}#verrou .oeufs .taches{opacity:0}#verrou.faux .oeufs{animation:vTremble .4s}@keyframes vTremble{20%,60%{transform:translateX(-9px)}40%,80%{transform:translateX(9px)}}
#verrou .touches{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(7px,1.3vh,13px) 20px;position:relative}
#verrou .touches button{width:clamp(56px,8.8vh,78px);height:clamp(56px,8.8vh,78px);border-radius:50%;border:0;padding:0;background:linear-gradient(#fffaf0,#f1dfbb);box-shadow:0 5px 0 #b8935a;color:#5a3a16;font:bold clamp(25px,3.7vh,33px) system-ui}#verrou .touches button:active{transform:translateY(4px);box-shadow:0 1px 0 #b8935a}#verrou .touches .vide{visibility:hidden}#verrou .touches .efface{background:linear-gradient(#ffe2dc,#f3a99c);box-shadow:0 5px 0 #b9634f}
#verrou.attend .touches{opacity:.35;pointer-events:none}
#verrou .oubli{border:0;background:rgba(255,255,255,.17);color:#fff;font:600 15.5px system-ui;padding:9px 17px;border-radius:18px;position:relative}#verrou .plus-tard{position:absolute;right:14px;top:calc(env(safe-area-inset-top) + 12px);width:46px;height:46px;border-radius:50%;border:3px solid #fff;background:#e0523f;color:#fff;font:bold 21px system-ui;padding:0;z-index:2}
#verrou:not(.choix) .plus-tard,#verrou.choix .oubli{display:none}
#newcode[hidden]{display:none}#code-aaron{margin-top:14px;padding:12px;border-radius:14px;background:#e8f5ee;color:#1c4a35;font-size:15px;text-align:left}#code-aaron input{width:88px}`;
  document.head.appendChild(st);
  const PATTE = '<path d="M50 96C34 96 26 84 28 70 30 57 40 51 50 51s20 6 22 19c2 14-6 26-22 26Z"/><path d="M27 55C18 47 13 34 16 22c9 5 17 17 18 28ZM43 46C38 34 39 18 47 6c8 11 10 27 6 40ZM68 52c1-12 8-24 18-29 3 12-2 25-11 33Z"/>';
  const v = document.createElement("div"); v.id = "verrou"; v.hidden = true;
  v.innerHTML = [[-14, 5, -28], [79, 17, 24], [-8, 63, 18], [80, 73, -20]].map(([x, y, r]) => `<svg class="pas" viewBox="0 0 100 100" style="left:${x}%;top:${y}%;transform:rotate(${r}deg)" fill="#fff">${PATTE}</svg>`).join("") +
    `<h1></h1><div class="porte"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#5d6b78"/><circle cx="100" cy="100" r="88" fill="#aebac5"/><circle cx="100" cy="100" r="74" fill="#8896a4"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<circle cx="${100 + 81 * Math.cos(a / 57.3)}" cy="${100 + 81 * Math.sin(a / 57.3)}" r="4.6" fill="#5d6b78"/>`).join("")}<g class="roue">${[0, 60, 120].map((a) => `<rect x="34" y="94" width="132" height="12" rx="6" fill="#e8b93c" transform="rotate(${a} 100 100)"/>`).join("")}${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="${100 + 62 * Math.cos(a / 57.3)}" cy="${100 + 62 * Math.sin(a / 57.3)}" r="9.5" fill="#f6cf5c"/>`).join("")}<circle cx="100" cy="100" r="35" fill="#f6cf5c" stroke="#c7921f" stroke-width="4"/></g><g transform="translate(76 75) scale(.48)" fill="#8a5a14">${PATTE}</g></svg><img alt="" src="verrou/hector.webp?v=1"><span class="grr">Grrr !</span></div><p class="dit"></p>` +
    `<div class="oeufs">${'<svg viewBox="0 0 44 56"><path class="fond" d="M22 3C34 3 41 21 41 34 41 47 33 53 22 53S3 47 3 34C3 21 10 3 22 3Z" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.75)" stroke-width="3"/><g class="taches" fill="#4caf74"><circle cx="15" cy="21" r="4.4"/><circle cx="29" cy="28" r="5.4"/><circle cx="16" cy="40" r="5"/><circle cx="31" cy="43" r="3.2"/><circle cx="25" cy="13" r="2.8"/></g></svg>'.repeat(4)}</div>` +
    `<div class="touches">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-n="${n}">${n}</button>`).join("")}<button class="vide"></button><button data-n="0">0</button><button class="efface" aria-label="Effacer">⌫</button></div><button class="oubli">J'ai oublié mon code</button><button class="plus-tard" aria-label="Plus tard">✕</button>`;
  document.body.append(v); const q = (s) => v.querySelector(s), titre = q("h1"), dit = q(".dit"), oeufs = [...v.querySelectorAll(".oeufs svg")];
  let saisie = "", premier = null, occupe = false, mode = null, avant = null, cache = 0, etatC = null, fini = null, propose = false, pretApp = false, qui = null;
  const nb = (t) => t.replace(/ ([!?:;…])/g, "\u00a0$1"), ecrire = (h, t) => { titre.textContent = nb(h); dit.textContent = nb(t || ""); }, montrer = () => oeufs.forEach((o, i) => o.classList.toggle("plein", i < saisie.length));
  const rpc = (nom, a) => rpcAvec(nom, { mode: CLE, ...a });
  // ---------- les petits bruits ----------
  function audio() { try { if (typeof ctxAudio !== "undefined") { if (!ctxAudio) ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); if (ctxAudio.state === "suspended") ctxAudio.resume(); return ctxAudio; } } catch {} return null; }
  function note(f, d, vol, type, quand = 0, f2) { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + .01 + quand; o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05); }
  const toc = (n) => note(420 + n * 38, .12, .16, "triangle"), grogne = () => { for (let i = 0; i < 7; i++) note(105 - i * 5, .11, .17, "sawtooth", i * .075, 62); }, clac = () => { note(190, .16, .3, "square", 0, 70); note(1200, .08, .12, "triangle", .02); [523, 659, 784, 1047].forEach((f, i) => note(f, .55, .13, "sine", .45 + i * .1)); };
  // ---------- hors connexion : seuls les codes déjà réussis sur cet appareil ----------
  async function empreinte(c) { let s = lire("verrouSel", null); if (!s) { s = Math.random().toString(36).slice(2) + Date.now(); garder("verrouSel", s); } const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s + ":" + c)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
  async function verifier(c) {
    try { const r = await Promise.race([rpc("code_verifier", { code: c }), attendre(8000).then(() => { throw 0; })]); if (!r || typeof r.ok !== "boolean") throw 0; if (r.ok && !ATELIER) { const h = await empreinte(c), l = lire("verrouOk", {}); l[r.qui] = h; garder("verrouOk", l); } return r; }
    catch { const h = await empreinte(c), l = lire("verrouOk", {}), qui = Object.keys(l).find((k) => l[k] === h); return qui ? { ok: true, qui } : { ok: false, reseau: true }; }
  }
  // ---------- l'écran ----------
  const bloquer = (oui) => { try { if (oui && !avant) { avant = [videoEnCours, damesEnCours]; videoEnCours = damesEnCours = true; } else if (!oui && avant) { [videoEnCours, damesEnCours] = avant; avant = null; } } catch {} };
  function fermer() { // porte fermée : il faut le code
    if (mode === "ferme") return; mode = "ferme"; saisie = ""; premier = null; occupe = false; v.className = ""; v.hidden = false; montrer(); ecrire("Chut… c'est secret !", "Tape notre code pour m'ouvrir !"); if (pretApp) bloquer(true);
  }
  async function partir() { v.classList.add("part"); await attendre(720); v.hidden = true; v.className = ""; mode = null; saisie = ""; premier = null; montrer(); bloquer(false); try { derniereActivite = Date.now(); } catch {} }
  function faux(t) { v.classList.remove("faux"); void v.offsetWidth; v.classList.add("faux"); grogne(); dit.textContent = nb(t); saisie = ""; setTimeout(() => { montrer(); v.classList.remove("faux"); }, 850); }
  async function patienter(s) { v.classList.add("attend"); for (let i = s; i > 0 && mode; i--) { dit.textContent = nb(`Hector garde la porte ! Attends ${i} secondes…`); await attendre(1000); } v.classList.remove("attend"); dit.textContent = nb("Tu peux réessayer !"); }
  async function ouvrirAvec(c) {
    occupe = true; const r = await verifier(c); occupe = false; if (mode !== "ferme") return;
    if (r.ok) { qui = r.qui || null; v.classList.add("bon"); clac(); ecrire("C'est ouvert !", r.qui === "aaron" ? "Bravo Aaron !" : ""); await attendre(1500); if (mode === "ferme") await partir(); return; }
    if (r.attendre) { faux("Grrr !"); await attendre(900); patienter(r.attendre); return; }
    faux(r.reseau ? "Je n'ai pas Internet… Réessaie dans un petit moment !" : "Ce n'est pas le bon code !");
  }
  async function choisirAvec(c) {
    if (premier === null) { if (/^(\d)\1{3}$/.test(c) || ["1234", "4321", "0123", "2345"].includes(c)) { faux("Trop facile à deviner ! Trouve un code plus malin !"); parler("Celui-là est trop facile à deviner ! Trouve un code plus malin !"); return; } premier = c; saisie = ""; await attendre(350); montrer(); ecrire("Encore une fois !", "Retape le même code, pour être sûrs !"); parler("Encore une fois, pour être sûrs !"); return; }
    if (c !== premier) { premier = null; faux("Ce n'est pas le même ! On recommence ?"); setTimeout(() => { if (mode === "choix") titre.textContent = nb("Choisis notre code secret !"); }, 900); parler("Oh, ce n'est pas le même ! On recommence ?"); return; }
    occupe = true; let r = null; try { r = await rpc("code_choisir", { nouveau: c }); } catch {} occupe = false; if (mode !== "choix") return;
    if (!r || !r.ok) { premier = null; const t = r && r.raison === "pris" ? "Celui-là est déjà pris ! Trouves-en un autre !" : "Oh, ça n'a pas marché… On réessaie ?"; faux(t); ecrire("Choisis notre code secret !", t); parler(t); return; }
    if (!ATELIER) { garder("verrou", 1); const l = lire("verrouOk", {}); l.aaron = await empreinte(c); garder("verrouOk", l); } etatC = { actif: true, choisi: true }; qui = "aaron";
    v.classList.add("bon"); clac(); ecrire("Clac ! C'est fermé !", "Retiens bien notre code !"); await attendre(1900); await partir(); if (fini) fini(true);
  }
  q(".touches").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || occupe || v.classList.contains("bon") || v.classList.contains("faux") || !mode) return;
    if (b.classList.contains("efface")) { saisie = saisie.slice(0, -1); note(300, .1, .12, "triangle"); montrer(); return; } if (!b.dataset.n || saisie.length > 3) return;
    toc(+b.dataset.n); saisie += b.dataset.n; montrer(); if (saisie.length === 4) { const c = saisie; setTimeout(() => (mode === "choix" ? choisirAvec(c) : ouvrirAvec(c)), 180); }
  });
  q(".oubli").addEventListener("click", () => { if (occupe || mode !== "ferme") return; const t = "Ce n'est pas grave ! J'envoie un message à Papoume. Demande-lui, il va t'aider !"; dit.textContent = nb(t); try { jouer(null, t).catch(() => {}); } catch {} rpc("code_oublie", {}).catch(() => {}); });
  q(".plus-tard").addEventListener("click", async () => { if (mode !== "choix" || occupe) return; try { speechSynthesis.cancel(); } catch {} await partir(); if (fini) fini(false); });
  async function parler(t) { try { derniereActivite = Date.now(); await Promise.race([jouer(null, t).catch(() => {}), attendre(25000)]); derniereActivite = Date.now(); } catch {} }
  // ---------- Marmotte propose le code, une seule fois par ouverture ----------
  const dire2 = async (t) => { setEtat("parle"); dire(t); await parler(t); };
  async function proposer() {
    propose = true; try { marmotte3D.une("joie"); } catch {}
    await dire2("Aaron ! J'ai vu que tu as reçu un coffre-fort dinosaure et un cahier intime dinosaure, tous les deux avec un code ! Quelle chance !");
    await dire2("Moi aussi, je veux garder nos secrets ! Choisis un code à quatre chiffres, rien que pour nous deux ! Personne d'autre ne pourra m'ouvrir !");
    mode = "choix"; saisie = ""; premier = null; v.className = "choix"; v.hidden = false; montrer(); bloquer(true); ecrire("Choisis notre code secret !", "Quatre chiffres, rien que pour nous deux !"); setEtat("repos");
    const ok = await new Promise((r) => { fini = r; }); fini = null; try { marmotte3D.une(ok ? "danse" : "oui"); } catch {}
    await dire2(ok ? "Clac ! Ça y est, je suis fermée à clé ! Retiens bien notre code, et chut… ne le dis à personne ! Si tu l'oublies, demande à Papoume." : "D'accord, on le choisira plus tard !"); if (etat === "parle") setEtat("repos"); return true;
  }
  const libre = () => etat === "repos" && voixDebloquee && !document.hidden && !damesEnCours && !videoEnCours && !chronoEnCours && !oeufEnCours && !(typeof histoireEnCours !== "undefined" && histoireEnCours) && !!window.marmotte3D;
  async function etatServeur() { try { const r = await rpc("code_etat", {}); if (r && typeof r.actif === "boolean") { etatC = r; if (!ATELIER) garder("verrou", r.actif && r.choisi ? 1 : 0); return r; } } catch {} return null; }
  // ---------- les réglages : le même code des grands sur tous les appareils ----------
  function reglages() {
    const papi = document.getElementById("papi"), carte = document.getElementById("carte"), $ = (i) => document.getElementById(i);
    window.ouvrirPapi = () => {
      papi.classList.add("ouvert"); carte.innerHTML = '<h2>Code des grands</h2><input id="c1" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><div class="info" id="err"></div><div class="ligne"><button onclick="fermerPapi()">Annuler</button><button class="ok" id="okc">Entrer</button></div>';
      $("okc").onclick = async () => { const c = $("c1").value, e = $("err"); if (!/^\d{4}$/.test(c)) { e.textContent = "Il faut 4 chiffres."; return; } e.textContent = "Je vérifie…"; const r = await verifier(c); if (!$("c1")) return;
        if (r.ok && r.qui === "papoume") { codeGrands = c; try { localStorage.removeItem("marmotte.code"); localStorage.removeItem("marmotte.codeMemoire"); } catch {} afficherReglages(); return; }
        $("c1").value = ""; e.textContent = r.ok ? "Ce code ouvre Marmotte, pas les réglages." : r.attendre ? `Trop d'essais. Attends ${r.attendre} secondes.` : r.reseau ? "Pas de connexion Internet." : "Mauvais code."; };
      setTimeout(() => $("c1") && $("c1").focus(), 100);
    };
    const suite = window.afficherReglages; window.afficherReglages = function () { const r = suite.apply(this, arguments); const vieux = $("newcode"); if (vieux) vieux.hidden = true; section(); return r; };
    async function section(msg) {
      const r = await etatServeur(); if (!r || !r.actif) return; let sien = null; if (r.choisi) { try { sien = await rpc("code_voir", { cle: codeGrands }); } catch {} } let d = $("code-aaron"); if (!d) { d = document.createElement("div"); d.id = "code-aaron"; carte.append(d); }
      d.innerHTML = `<b>🔐 Code secret d'Aaron</b><div class="info">${r.choisi ? "Son code : <b>" + (/^\d{4}$/.test(sien) ? sien : "????") + "</b>" : "Il ne l'a pas encore choisi : Marmotte le lui proposera."}</div><label>Lui donner un nouveau code</label><input id="ca" type="text" inputmode="numeric" maxlength="4" autocomplete="off"><div class="info" id="ca-dit"></div><div class="ligne">${r.choisi ? '<button id="ca-non">Effacer</button>' : ""}<button class="ok" id="ca-oui">Enregistrer</button></div>`; $("ca-dit").textContent = msg || "";
      $("ca-oui").onclick = async () => { const c = $("ca").value; if (!/^\d{4}$/.test(c)) { $("ca-dit").textContent = "Il faut 4 chiffres."; return; } let x = null; try { x = await rpc("code_choisir", { nouveau: c, cle: codeGrands }); } catch {} section(x && x.ok ? "C'est changé." : x && x.raison === "pris" ? "Ce code est déjà pris." : "Ça n'a pas marché, réessaie."); };
      if ($("ca-non")) $("ca-non").onclick = async () => { let x = false; try { x = await rpc("code_effacer", { cle: codeGrands }); } catch {} section(x ? "Effacé. Marmotte lui en fera choisir un autre." : "Ça n'a pas marché, réessaie."); };
    }
  }
  // ---------- au démarrage ----------
  if (!ATELIER && lire("verrou", 0) === 1) fermer(); // cet appareil sait déjà qu'il y a un code : fermé tout de suite
  document.addEventListener("DOMContentLoaded", async () => {
    pretApp = true; if (mode === "ferme") bloquer(true); reglages();
    const suite = window.annonceTele; window.annonceTele = async (f) => { const r = suite ? await suite(f) : false; if (r || f || ATELIER || propose || !libre()) return r; const e = etatC && etatC.choisi ? etatC : await etatServeur(); return e && e.actif && !e.choisi && libre() ? proposer() : r; };
    if (ATELIER) return; const e = await etatServeur(); if (!e) return; if (e.actif && e.choisi) { if (mode !== "ferme" && !ouvertIci) fermer(); } else if (mode === "ferme") partir();
  });
  let ouvertIci = false; const obs = new MutationObserver(() => { if (v.hidden) ouvertIci = true; }); obs.observe(v, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { cache = Date.now(); return; } if (!ATELIER && cache && Date.now() - cache > 300000 && lire("verrou", 0) === 1) { ouvertIci = false; if (mode !== "choix") fermer(); } });
  window.verrou = { essai: async (quoi) => { ouvertIci = false; mode = null; v.hidden = true; if (quoi === "choix") { try { await rpc("code_effacer_essai", {}); } catch {} etatC = null; return proposer(); } fermer(); }, etat: () => ({ mode, visible: !v.hidden, saisie: saisie.length, etatC, qui }) };
})();
