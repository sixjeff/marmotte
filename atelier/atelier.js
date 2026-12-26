/* ===== ATELIER : banc de test, rien n'est enregistré pour de vrai ===== */
window.MODE_ATELIER = true;
(function () {
  const vrai = window.fetch.bind(window);
  // banc de test : rien n'est gardé, tout repart à neuf à chaque ouverture (étoiles, temps, parties, annonces déjà faites…)
  const memo = {};
  const L = { get(k, d) { return k in memo ? JSON.parse(memo[k]) : d; }, set(k, v) { memo[k] = JSON.stringify(v); } };
  try { for (const k of Object.keys(localStorage)) if (k.startsWith("atelier.t.")) localStorage.removeItem(k); } catch {}
  const rep = (d) => Promise.resolve(new Response(JSON.stringify(d), { status: 200, headers: { "content-type": "application/json" } }));
  const refus = () => Promise.reject(new TypeError("atelier : pas d'écriture dans la vraie base"));
  const auj = () => new Date().toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" });
  const force = {}; let hectorBase = []; const appriseIci = []; // leçons faites dans l'Atelier : retenues jusqu'à la fermeture
  const connues = () => hectorBase.concat(appriseIci.filter((x) => !hectorBase.includes(x)));
  window.atelier = { L, force };

  const OUVERTS = { lait: true, paquets: true, echarpe: true, cartable: true, bonnet: true, jeu: true, magie: true }; // les quatre cadeaux ont été ouverts le 25
  const TICKET = { nom: "ticket_jumanji", titre: "Séance cinéma", film: "JUMANJI", pour: "Aaron", date: "Mercredi 23 décembre\nà 16 h 30\nSalle 2 · Places A11 et A12",
    annonce: "Aaron ! Ton cadeau est prêt ! Tu te souviens, celui que les lutins fabriquaient depuis hier ? Ils t'ont préparé un ticket magique ! Regarde bien… Abracadabra !",
    suite: "Tadaaa ! Tu sais déjà que tu vas voir Avengers avec Papoume aujourd'hui. Eh bien moi, j'ajoute une surprise : Jumanji ! C'est la séance juste avant, à 16 heures 30 ! Deux films le même jour, quelle chance ! Tu me raconteras tout ?" };
  window.fetch = async (url, opt = {}) => {
    const u = typeof url === "string" ? url : url.url;
    let a = {}; try { a = JSON.parse((opt && opt.body) || "{}") || {}; } catch {}
    if (u.includes("/functions/v1/marmotte")) {
      const ac = a.action;
      if (!ac) { a.essai = true; return vrai(url, { ...opt, body: JSON.stringify(a) }); } // parler à Marmotte : mode essai, sa mémoire n'est pas touchée
      if (ac === "message_pn_liens" && force.revoirTele) { // comme demain : le message de Noël est rangé avec les autres
        const e = await (await vrai(BASE_SB + "/rest/v1/rpc/tele_etat", { method: "POST", headers: { apikey: CLE_PUBLIQUE, "content-type": "application/json" }, body: JSON.stringify({ mode: "essai", qui: "marmotte" }) })).json();
        if (e && e.revoir) return vrai(url, { ...opt, body: JSON.stringify({ action: ac, essai: true, message_pn_essai: e.revoir }) });
      }
      if (["reglages_lire", "coffre_etat", "coffre_histoire", "message_pn_liens", "phrases_ennui"].includes(ac)) return vrai(url, opt); // lectures
      if (ac === "micro_log") return rep({ ok: true });
      if (ac === "manger") return rep({ phrase: "Miam miam ! C'est trop bon !", plein: false });
      if (ac === "coffre_ouvrir") return rep({ refus: "atelier", phrase: "Dans l'atelier, les coffres restent fermés !" });
      return refus(); // accessoires, photo de lettre, réglages…
    }
    const m = u.match(/\/rest\/v1\/rpc\/([a-z_]+)/);
    if (!m) return vrai(url, opt);
    const nom = m[1], json = async () => { try { return await (await vrai(url, opt)).json(); } catch { return null; } };
    switch (nom) {
      case "dino_etat": case "jeux_visibles": return vrai(url, opt);
      case "tele_etat": case "tele_pas": if (a.mode !== "essai") return refus(); return vrai(url, opt); // essai de la télé : dans son propre tiroir
      case "code_etat": case "code_verifier": case "code_choisir": case "code_effacer": case "code_effacer_essai": case "code_oublie": case "code_voir": return a.mode === "essai" ? vrai(url, opt) : refus(); // les codes d'essai ont leur propre tiroir
      case "courrier_etat": return a.mode === "essai" ? vrai(url, opt) : refus(); // lecture de la lettre
      case "courrier_lu": return rep(true);
      case "chemin_etat": return a.mode === "essai" ? vrai(url, opt) : refus(); // lecture des textes
      case "chemin_eteindre": return rep(a.k); // rien n'est gardé
      case "hector_lecon": { const r = await json(); hectorBase = (r && r.apprises) || []; return rep({ apprises: connues(), nouvelle: force.hector || null }); }
      case "hector_lecon_faite": force.hector = null; if (!appriseIci.includes(a.nom)) appriseIci.push(a.nom); return rep(connues()); // retenue jusqu'à la fermeture, jamais dans la vraie base
      case "nouveau_jeu": return rep(force.nouveauJeu || null);
      case "nouveau_jeu_fait": force.nouveauJeu = null; return rep(true);
      case "surprises": { if (!force.date) return vrai(url, opt); const d = { village: "2026-12-28T08:00", jeu_hector: "2027-01-01T09:00", rentree: "2027-01-03T08:00" }; return rep({ ouvertes: Object.keys(d).filter((k) => d[k] <= force.date), bientot: [] }); } // la date choisie dans l'essai
      case "annonce_a_faire": { if ((a.nom === "voyage" && window.voyage && voyage.essai) || (a.nom === "jeu_hector" && window.jeuHector && jeuHector.essai) || (a.nom === "rentree" && window.rentree && rentree.essai)) return rep(!L.get("annonces", []).includes(a.nom)); const r = await json(); return rep(r === true && !L.get("annonces", []).includes(a.nom)); }
      case "annonce_faite": L.set("annonces", L.get("annonces", []).concat(a.nom)); return rep(true);
      case "annonce_libre": return rep(null);
      case "temps_sync": {
        const t = L.get("temps", { session: 0, j: auj(), sec: 0, finSieste: 0, exceptionNuit: 0 });
        if (t.j !== auj()) { t.j = auj(); t.sec = 0; }
        if (a.reset) t.session = 0;
        t.session += Number(a.ajout || 0); t.sec += Number(a.ajout || 0);
        if (a.sieste_fin != null) t.finSieste = a.sieste_fin;
        if (a.exception_nuit != null) t.exceptionNuit = a.exception_nuit;
        L.set("temps", t);
        return rep({ session: t.session, jour: { j: t.j, sec: t.sec }, finSieste: t.finSieste, exceptionNuit: t.exceptionNuit, maintenant: Date.now() });
      }
      case "jeux_fin": case "dames_fin": { const e = L.get("etoiles", 10) + 1; L.set("etoiles", e); return rep({ etoile: true, etoiles: e, du_jour: 1, max: 3 }); }
      case "dames_partie": case "uno_partie": case "chevaux_partie": case "oie_partie": case "echelles_partie":
        if (a.etat != null) { L.set(nom, a.etat); return rep(true); }
        return rep(L.get(nom, null));
      case "garde_robe": { if (a.choix) { L.set("garde_robe", a.choix); return rep(a.choix); } const g = L.get("garde_robe", null); return rep(g || (await json()) || {}); } // à l'ouverture : ses habits du moment (lecture)
      case "dino_nourri": return rep({ grandi: false });
      case "dino_eclore": return rep(true);
      case "lutin_attrape": { const e = L.get("etoiles", 10) + 1; L.set("etoiles", e); return rep({ ok: true, etoiles: e }); }
      case "oie_cadeau": { if (L.get("cadeauOie", false)) return rep({ etoile: false }); L.set("cadeauOie", true); const e = L.get("etoiles", 10) + 1; L.set("etoiles", e); return rep({ etoile: true, etoiles: e }); }
      case "appel_pn_etat": { const r = await json(); return rep(Object.assign({}, r || {}, { actif: !!(r && r.chemin) })); } // dans l'Atelier, le crédit est toujours là
      case "appel_pn_fait": { const p = !!a.complet && !L.get("appelVu", false); if (a.complet) L.set("appelVu", true); return rep({ premiere: p }); }
      case "vocal_etat": { const r = await json(); if (!force.vocal) return rep(r || { actif: false }); return rep(Object.assign({}, r || {}, { actif: !!(r && r.chemin), annonce_faite: L.get("vocalDit", false), ecoute: L.get("vocalLu", false) })); }
      case "vocal_annonce": if (L.get("vocalDit", false)) return rep(false); L.set("vocalDit", true); return rep(true);
      case "vocal_ecoute": L.set("vocalLu", true); return rep(true);
      case "ticket_etat": return rep(Object.assign({ actif: !!force.ticket, annonce_faite: L.get("ticketFait", false) }, TICKET));
      case "ticket_fait": if (L.get("ticketFait", false)) return rep(false); L.set("ticketFait", true); return rep(true);
      case "noel_etat": { const n = L.get("noel", null); return rep(n || (await json()) || OUVERTS); } // les vrais cadeaux déjà ouverts (lecture)
      case "noel_ouvert": { const n = L.get("noel", OUVERTS); n[a.nom] = true; L.set("noel", n); return rep(n); }
      case "ecole_etat": return rep(L.get("ecole", { horaires: null, zone: "C", faits: {} }));
      case "ecole_fait": { const e = L.get("ecole", { horaires: null, zone: "C", faits: {} }); e.faits[a.nom] = quand().j; L.set("ecole", e); return rep(true); }
      case "ecole_horaires": { const e = L.get("ecole", { horaires: null, zone: "C", faits: {} }); e.horaires = a.h; e.faits.horaires = quand().j; L.set("ecole", e); return rep(true); }
      case "lutin_appel": { const f = !!force.lutin; force.lutin = false; return rep(f); }
      default: console.warn("atelier : appel non prévu bloqué", nom); return rep(null);
    }
  };

  // bandeau + menu d'essais
  document.addEventListener("DOMContentLoaded", () => {
    const st = document.createElement("style");
    st.textContent = `#atl-band{position:fixed;left:0;right:0;top:0;z-index:9999;opacity:.99;background:#e8590c;color:#fff;font:600 11px -apple-system,sans-serif;text-align:center;padding:calc(env(safe-area-inset-top) + 2px) 0 2px;pointer-events:none}#vil-noix,#vil-fermer{margin-top:16px}
#atl-btn{position:fixed;left:10px;top:calc(env(safe-area-inset-top) + 245px);z-index:9999;width:40px;height:40px;border-radius:50%;border:0;background:#495057;color:#fff;font-size:20px;box-shadow:0 2px 6px #0004}
#atl-menu{position:fixed;left:10px;top:calc(env(safe-area-inset-top) + 292px);z-index:9999;background:#fff;border-radius:14px;box-shadow:0 6px 24px #0005;padding:6px;width:250px;max-height:52vh;overflow:auto;font:15px -apple-system,sans-serif}
#atl-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:11px 10px;font-size:15px;border-radius:10px}
#atl-menu button:active{background:#f1f3f5}#atl-menu .s{font-size:12px;color:#868e96;padding:6px 10px 2px}`;
    document.head.appendChild(st);
    const band = document.createElement("div"); band.id = "atl-band"; band.textContent = "ATELIER · banc de test : rien n'est enregistré"; document.body.appendChild(band);
    const btn = document.createElement("button"); btn.id = "atl-btn"; btn.textContent = "⚙️"; document.body.appendChild(btn);
    const menu = document.createElement("div"); menu.id = "atl-menu"; menu.hidden = true; document.body.appendChild(menu);
    // banc de test : l'essai passe devant tout (on coupe la voix, l'écoute, et on remet Marmotte au calme)
    const pret = () => {
      try { debloquerVoix(); } catch {} menu.hidden = true;
      try { arretDemande = true; if (typeof enregistrement !== "undefined" && enregistrement) enregistrement.arreter("atelier"); } catch {}
      try { if (reco) reco.abort(); } catch {}
      try { speechSynthesis.cancel(); } catch {} try { lecteur.pause(); } catch {}
      try { histoireEnCours = false; ecouteAuto = false; } catch {}
      try { if (window.hectorTest) hectorTest.reset(); } catch {} try { voyage.essai = jeuHector.essai = rentree.essai = false; window.H_PASSER = 0; } catch {}
      try { setEtat("repos"); } catch {}
      return true;
    };
    // après un essai, Marmotte redevient disponible (sinon le bouton reste bloqué sur « … »)
    const fin = () => { try { if (!verifierDodo()) setEtat("repos"); } catch { try { setEtat("repos"); } catch {} } };
    const ordre = () => (window.hectorTest ? Object.keys(hectorTest.TEXTES) : []);
    const noel = async (date, etat) => {
      if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); force.date = date; L.set("noel", etat); noelTest.reset(); ecoleTest.reset();
      const l = document.querySelector('#jeux-menu [data-jeu=echelles]'); if (l) l.hidden = true;
      if (window.appelTest) await appelTest.regarder(); await annonceNoel(); fin();
    };
    const HOR = { jours: [1, 2, 4, 5], m1: 510, m2: 690, a1: 810, a2: 990, cantine: true, mercredi: null };
    const prepEcole = async (date, e) => {
      if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); force.date = date;
      L.set("ecole", Object.assign({ horaires: HOR, zone: "C", faits: { annonce: 1, horaires: "2026-12-28", ok: 1 } }, e)); L.set("noel", { lait: true, paquets: true, echarpe: true, cartable: true, bonnet: true, jeu: true, magie: true, smoking: true });
      noelTest.reset(); ecoleTest.reset(); await noelTest.regarder(); await ecoleTest.regarder(); await mettreDecor("auto");
    };
    const ecole = async (date, e, classe) => { await prepEcole(date, e); if (classe) { ecoleTest.surveiller(); return; } await annonceEcole(); fin(); };
    // une barre d'essai qui reste en haut, pour tout essayer l'un après l'autre
    const barre = (id, liste, f) => {
      const deja = document.getElementById(id); document.querySelectorAll(".atl-barre").forEach((x) => x.remove()); if (deja) return;
      const b = document.createElement("div"); b.id = id; b.className = "atl-barre"; b.style.cssText = "position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top) + 17px);z-index:9998;display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:7px 8px;background:#fffd;box-shadow:0 3px 10px #0003";
      for (const [nom, cle] of liste.concat([["✕", ""]])) { const x = document.createElement("button"); x.textContent = nom; x.style.cssText = "flex:none;border:0;border-radius:16px;padding:8px 12px;font:600 15px -apple-system,sans-serif;background:" + (cle ? "#eaf7df" : "#ffe3e3") + ";color:#2e5d1b";
        x.onclick = () => { try { debloquerVoix(); } catch {} if (!cle) { b.remove(); return; } f(cle); }; b.appendChild(x); }
      document.body.appendChild(b);
    };
    // Hector juste après Marmotte : plusieurs façons de jouer sa voix, à comparer à l'oreille
    const essaiSon = async (n) => {
      const S = navigator.audioSession, type = (t) => { try { if (S) S.type = t; } catch {} }, id = essaiSon.id = {}, P = (ms) => new Promise((r) => setTimeout(r, ms)), F = "voix2/hector_fort.mp3?v=3";
      try { speechSynthesis.cancel(); lecteur.pause(); } catch {} preparerAudio(); type(n === "3" || n === "5" ? "playback" : "auto"); dire("Son " + n + "…"); let b = null; if (n === "5") try { b = await ctxAudio.decodeAudioData(await (await fetch(F)).arrayBuffer()); } catch {}
      if (n !== "0") { await parler("N'aie pas peur ! Hector est très gentil."); if (n === "4") { type("ambient"); await P(80); type("playback"); await P(450); } else await P(n === "2" ? 2500 : 650); }
      if (essaiSon.id !== id) return; dire("Son " + n + " : Hector !"); await new Promise((ok) => { const t = setTimeout(ok, 6000), fin = () => { clearTimeout(t); ok(); }; if (b) { const s = ctxAudio.createBufferSource(); s.buffer = b; s.connect(ctxAudio.destination); s.onended = fin; s.start(); } else { lecteur.onended = lecteur.onerror = fin; lecteur.src = F; lecteur.play().catch(fin); } });
      if (essaiSon.id === id) type("auto");
    };
    const barreSon = () => barre("atl-son", [["Hector seul", "0"], ["Son 1", "1"], ["Son 2", "2"], ["Son 3", "3"], ["Son 4", "4"], ["Son 5", "5"]], essaiSon);
    const barreHector = () => barre("atl-hector", [["🦘 Saute", "saute"], ["💃 Danse", "danse"], ["🏃 Court", "court"], ["🚶 Marche", "marche"], ["⬅️ Gauche", "gauche"], ["➡️ Droite", "droite"], ["🦁 Rugit", "rugit"], ["👋 Coucou", "coucou"], ["🤗 Câlin", "calin"], ["🌀 Sa queue", "queue"], ["😴 Dodo", "dort"], ["💤 Dodo avec Marmotte", "deux"]], (cle) => {
      if (cle === "deux") { finSieste = Date.now() + 13000; setEtat("dodo"); dire("Fiiiou… une petite sieste avec Hector !"); setTimeout(() => { finSieste = 0; try { setEtat("repos"); bulle.classList.add("vide"); } catch {} }, 12500); return; }
      if (window.hectorOrdre) hectorOrdre(cle);
    });
    // le décor vivant : comme dehors (la vraie heure et la vraie saison), ou au choix
    const DECORS = { hj: ["hiver", 0, 0], hs: ["hiver", .4, 1], hn: ["hiver", 1, 0], ej: ["ete", 0, 0], es: ["ete", .4, 1], en: ["ete", 1, 0] };
    // quand l'essai choisit une date, la lumière suit l'heure de cet essai, comme ce jour-là
    const lumiereDe = (q) => { const d = new Date(q + ":00+01:00"), a = decorVivant._.hauteurSoleil(d), u = Math.min(1, Math.max(0, (a + 7) / 11)); return { saison: decorVivant._.saisonDu(d), nuit: 1 - u * u * (3 - 2 * u), soir: Math.exp(-Math.pow((a + .5) / 4, 2)) }; };
    const mettreDecor = async (cle) => { if (!window.decorVivant) return; L.set("decor", cle); const d = DECORS[cle]; if (cle === "ancien") { decorVivant.fermer(); return; } await decorVivant.forcer(d ? { saison: d[0], nuit: d[1], soir: d[2] } : cle === "auto" && force.date ? lumiereDe(force.date) : null); };
    const barreDecor = () => barre("atl-decor", [["🕒 Comme dehors", "auto"], ["❄️ Hiver jour", "hj"], ["🌅 Hiver soir", "hs"], ["🌌 Hiver nuit", "hn"], ["☀️ Été jour", "ej"], ["🌇 Été soir", "es"], ["✨ Été nuit", "en"], ["🏔️ Ancien décor", "ancien"]], mettreDecor);
    setTimeout(() => mettreDecor(L.get("decor", "auto")).catch(() => {}), 1200);
    // la pancarte des dodos est là dès l'ouverture, avec le vrai nombre de dodos
    const pancarte = async () => { try { const r = await rpcAvec("chemin_etat", { mode: "essai" }); if (r && r.reste >= 0 && !chemin.etat()) await chemin.lire({ reste: r.reste, eteintes: r.total - r.reste }); } catch {} };
    setTimeout(pancarte, 2600);
    // la lettre du lutin se relit dans les coffres, comme dans l'app
    setTimeout(() => { const l = document.getElementById("pli-relire"); if (!l || !window.courrier) return; l.hidden = false; l.textContent = "🧝 Relire la lettre du lutin"; l.addEventListener("click", async (e) => { e.stopImmediatePropagation(); document.getElementById("tresor").classList.remove("ouvert"); if (!pret()) return; await courrier.essai(); fin(); }, true); }, 3000);
    // comment la voix de l'iPhone lit le prénom : on compare, la bulle écrit toujours « Aaron »
    const barrePrenom = () => barre("atl-prenom", [["1 · Arone", "Arone"], ["2 · Aronne", "Aronne"], ["3 · Aharone", "Aharone"], ["4 · Haronne", "Haronne"], ["5 · Aroneu", "Aroneu"], ["Aarone", "Aarone"]], async (cle) => { window.PRENOM_LU = cle; const t = "Coucou Aaron ! Aaron, tu viens jouer avec moi ? Je t'aime très fort, Aaron !"; try { speechSynthesis.cancel(); } catch {} setEtat("parle"); dire(t); await jouer(null, t); fin(); });
    // la pré-rentrée, comme chez Aaron : le voyage est fait, l'école est prête, la date est choisie
    const visiter = async (date, faits) => { if (!pret() || !window.rentree) return; force.date = date; const j = date.slice(0, 10); L.set("noel", Object.assign({}, OUVERTS, { smoking: true })); L.set("ecole", { horaires: HOR, zone: "C", faits: Object.assign({ annonce: 1, horaires: "2026-12-29", ok: 1 }, faits) }); L.set("annonces", L.get("annonces", []).filter((x) => !x.startsWith("rentree")).concat("voyage", "jeu_hector")); noelTest.reset(); ecoleTest.reset(); await noelTest.regarder(); await ecoleTest.regarder(); chemin.cacher(); await chemin.lire({ reste: 38, eteintes: j > "2027-01-03" ? 10 : 9 }); await mettreDecor("auto"); voyage.reset(); voyage.essai = true; rentree.reset(); await surprises.lire(); await voyage.regarder(); await rentree.preparer(); rentree.essai = true; reveiller(); };
    const scene = async (veille) => { if (!pret() || !window.visite) return; force.date = veille ? "2027-01-03T10:00" : "2027-01-04T17:30"; L.set("noel", Object.assign({}, OUVERTS, { smoking: true })); L.set("annonces", L.get("annonces", []).filter((x) => !x.startsWith("rentree")).concat("voyage", "jeu_hector", "rentree_debut", "rentree")); L.set("ecole", { horaires: HOR, zone: "C", faits: { annonce: 1, horaires: "2026-12-29", ok: 1, "sac_2027-01-03": 1, "matin_2027-01-04": 1, "lecon_2027-01-04": 1 } }); // l'école est déjà annoncée ce jour-là : après la visite, Marmotte ne la raconte pas une deuxième fois
      noelTest.reset(); ecoleTest.reset(); await noelTest.regarder(); await ecoleTest.regarder(); await mettreDecor("auto"); await new Promise((r) => setTimeout(r, 600)); window.H_PASSER = 1; visite.jouer(veille); };
    const actions = [
      ["🏫 La pré-rentrée (le dimanche 3 janvier)", () => scene(true)],
      ["🏫 La même, s'il ne vient que le lundi soir", () => scene(false)],
      ["🌅 Comme chez Aaron : le dimanche 3 janvier", () => visiter("2027-01-03T09:00", {})],
      ["🌅 Comme chez Aaron : le lundi 4 au soir", () => visiter("2027-01-04T17:30", { "matin_2027-01-04": 1, "lecon_2027-01-04": 1 })],
      ["🗣️ Écouter Marmotte dire « Aaron »", () => { if (pret()) barrePrenom(); }],
      ["🔊 Essai du son : Hector après Marmotte", () => { if (pret()) barreSon(); }],
      ["🐰 L'arrivée de Lapinouchou (le 28)", async () => { if (!pret() || !window.histoireLapin) return; force.date = "2026-12-28T09:30"; L.set("noel", OUVERTS); L.set("ecole", { horaires: HOR, zone: "C", faits: { annonce: 1, horaires: "2026-12-28", ok: 1 } }); noelTest.reset(); await noelTest.regarder(); await marmotte3D.sapin(true, false); await new Promise((r) => setTimeout(r, 600)); window.H_PASSER = 1; histoireLapin.jouer(); }],
      ["🌅 Comme chez Aaron : le 28 au matin", async () => { if (!pret() || !window.voyage) return; force.date = "2026-12-28T08:40"; L.set("noel", OUVERTS); L.set("ecole", { horaires: null, zone: "C", faits: {} }); L.set("annonces", L.get("annonces", []).filter((x) => x !== "voyage" && x !== "voyage_debut")); noelTest.reset(); ecoleTest.reset(); await noelTest.regarder(); await ecoleTest.regarder(); await mettreDecor("ancien"); chemin.cacher(); await chemin.lire({ reste: 44, eteintes: 2 }); await marmotte3D.sapin(true, false); voyage.reset(); voyage.essai = true; await surprises.lire(); await voyage.preparer(); reveiller(); }],
      ["🎁 Comme chez Aaron : le 1er janvier", async () => { if (!pret() || !window.jeuHector) return; force.date = "2027-01-01T09:30"; L.set("noel", Object.assign({}, OUVERTS, { smoking: true })); L.set("ecole", { horaires: HOR, zone: "C", faits: { annonce: 1, horaires: "2026-12-29", ok: 1 } }); L.set("annonces", L.get("annonces", []).filter((x) => x !== "jeu_hector").concat("voyage")); noelTest.reset(); ecoleTest.reset(); await noelTest.regarder(); await ecoleTest.regarder(); chemin.cacher(); await chemin.lire({ reste: 40, eteintes: 7 }); voyage.reset(); voyage.essai = true; jeuHector.reset(); await surprises.lire(); await voyage.regarder(); jeuHector.essai = true; reveiller(); }],
      ["🎮 Le jeu 3D : Hector au village", () => { if (pret() && window.villageJeu) villageJeu.ouvrir(); }],
      ["🌙 Le jeu 3D, la nuit", () => { if (pret() && window.villageJeu) villageJeu.ouvrir([1, 0]); }],
      ["🏡 Le décor vivant : le village", () => { if (pret()) barreDecor(); }],
      ["🦖 Les nouveaux mouvements d'Hector", () => { if (pret()) barreHector(); }],
      ["🦖 Écouter la prochaine leçon d'Hector", async () => {
        if (!pret() || !window.hectorTest) return;
        await new Promise((r) => setTimeout(r, 400));
        try { await rpcAvec("hector_lecon", {}); } catch {} // ce qu'Hector sait vraiment (chez Aaron)
        const n = ordre().find((k) => !hectorBase.includes(k)); if (!n) { dire("(Atelier : Hector connaît déjà ses 20 phrases.)"); return; }
        force.hector = n; hectorTest.reset(); await hectorLecon(); // la même leçon qu'Aaron aura ; Hector la retient jusqu'à la fermeture
        fin();
      }],
      ["🐴 Annonce des petits chevaux", async () => {
        if (!pret()) return;
        await new Promise((r) => setTimeout(r, 400));
        const l = document.querySelector('#jeux-menu [data-jeu=chevaux]'); if (l) l.hidden = true;
        force.nouveauJeu = "chevaux"; if (window.annonceNouveauJeu) await annonceNouveauJeu();
        fin();
      }],
      ["🎄 Annonce du sapin", async () => {
        if (!pret() || !window.annonceSapin) return;
        await new Promise((r) => setTimeout(r, 400));
        force.apresNoel = false; L.set("annonces", L.get("annonces", []).filter((x) => x !== "sapin" && x !== "sapin_range"));
        sapinTest.reset(); await annonceSapin(); fin();
      }],
      ["📦 Rangement du sapin (après le 6 janvier)", async () => {
        if (!pret() || !window.annonceSapin) return;
        await new Promise((r) => setTimeout(r, 400));
        force.apresNoel = true; L.set("annonces", L.get("annonces", []).filter((x) => x !== "sapin_range").concat("sapin"));
        sapinTest.reset(); await annonceSapin(); force.apresNoel = false; fin();
      }],
      ["🪿 Ouvrir le jeu de l'oie", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 300)); if (window.oieTest) oieTest.ouvrir(); }],
      ["🪿 Annonce du jeu de l'oie", async () => {
        if (!pret()) return;
        await new Promise((r) => setTimeout(r, 400));
        const l = document.querySelector('#jeux-menu [data-jeu=oie]'); if (l) l.hidden = true;
        force.nouveauJeu = "oie"; if (window.annonceNouveauJeu) await annonceNouveauJeu();
        fin();
      }],
      ["🚪 L'armoire (comme Aaron aujourd'hui)", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); delete force.date; armoire.tout = false; L.set("garde_robe", {}); L.set("noel", {}); armoire.reset(); noelTest.reset(); await noelTest.regarder(); await armoire.lire(); armoire.ouvrir(); }],
      ["🚪 L'armoire (tout est gagné)", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); armoire.tout = true; await armoire.lire(); armoire.ouvrir(); }],
      ["📼 Revoir le message du Père Noël (comme demain)", async () => { if (!pret()) return; force.revoirTele = true; $("revoir-pn").hidden = false; $("tresor").classList.add("ouvert"); try { remplirTresor(); } catch {} $("revoir-pn").click(); }],
      ["📺 La magie de la télé (étoile filante)", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); if (!(await annonceTele(true))) dire("Atelier : la télé ne répond pas. Vérifie qu'elle est allumée."); fin(); }],
      ...[["🌙 Le calendrier, premier matin", { reste: 46, eteintes: 0 }, true], ["🌙 Le calendrier, un matin normal", { reste: 30, eteintes: 16 }], ["🌙 Le calendrier, 3 matins oubliés", { reste: 21, eteintes: 23 }], ["🌙 Le calendrier, déjà fait aujourd'hui", { reste: 30, eteintes: 17 }], ["🌙 Le calendrier, le grand jour", { reste: 0, eteintes: 46 }]].map(([t, f, un]) => [t, async () => {
        if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); chemin.cacher(); await chemin.lire(f); if (!chemin.etat()) { dire("Atelier : le calendrier n'est pas encore prêt."); return; } if (un) await chemin.premier(); fin(); }]),
      ["🔐 Le code secret : la première fois", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); await verrou.essai("choix"); fin(); }],
      ["🔐 Le code secret : porte fermée", async () => { await verrou.essai("ferme"); }],
      ["🐾 Marmotte, marche !", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); dire("Regarde, je marche !"); await noelLien.marcher(); fin(); }],
      ["✉️ La lettre du lutin", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); if (!await courrier.essai()) { dire("Atelier : la lettre n'est pas encore prête."); return; } fin(); }],
      ["🎬 Répétition : la vraie vidéo sur la télé", async () => { // comme demain : la télé s'ouvre toute seule
        if (!pret()) return; if (!confirm("La vraie vidéo va s'ouvrir sur la télé.\n\nPersonne ne doit la voir avant demain. On y va ?")) return;
        await new Promise((r) => setTimeout(r, 400)); window.teleFilm = true;
        try { if (!(await annonceTele(true))) dire("Atelier : la télé ne répond pas. Vérifie qu'elle est allumée."); } finally { window.teleFilm = false; } fin(); }],
      ["🚪 L'annonce de l'armoire", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 400)); L.set("annonces", L.get("annonces", []).filter((x) => x !== "armoire")); armoire.fermer(true); await annonceArmoire(); fin(); }],
      ["🕶️ Lunettes et nœud papillon (mettre ou enlever)", () => { window.__acc = !window.__acc; marmotte3D.accessoires(window.__acc ? ["lunettes", "noeud"] : []); }],
      ["🥛 Noël : le 24 au soir (lait et carotte)", () => noel("2026-12-24T18:30", {})],
      ["🎁 Noël : le 25 au matin (les 4 paquets)", () => noel("2026-12-25T08:00", { lait: true })],
      ["✨ La magie du Père Noël (elle marche !)", () => noel("2026-12-25T08:30", { lait: true, paquets: true, echarpe: true, cartable: true, bonnet: true, jeu: true })],
      ["🐾 Voir le mouvement suivant", async () => { if (!pret()) return; const L = [["rit", "rire"], ["calin", "câlin"], ["etire", "s'étirer et bâiller"], ["epaules", "hausser les épaules"], ["ramasse", "ramasser"], ["marche", "marcher"], ["dort", "s'endormir, puis se réveiller"]], i = window.__mv = ((window.__mv ?? -1) + 1) % L.length; dire("Mouvement : " + L[i][1]); if (L[i][0] === "marche") marmotte3D.promenade([-.32, .32]); else if (L[i][0] === "dort") { marmotte3D.etat("dodo"); setTimeout(() => marmotte3D.etat("repos"), 11000); } else marmotte3D.une(L[i][0]); }],
      ["🎩 Le 31 décembre au soir (smoking)", () => noel("2026-12-31T19:00", { lait: true, paquets: true, echarpe: true, cartable: true, bonnet: true, jeu: true, magie: true })],
      ["🏫 École 1 : l'annonce et les horaires (29 déc.)", () => ecole("2026-12-29T10:00", { horaires: null, zone: "C", faits: {} })],
      ["🏫 École 2 : la maîtresse dit oui (30 déc.)", () => ecole("2026-12-30T10:00", { faits: { annonce: 1, horaires: "2026-12-29" } })],
      ["🎒 École 3 : le cartable, la veille au soir", () => ecole("2027-01-03T18:00", {})],
      ["🌅 École 4 : le matin de la rentrée", () => ecole("2027-01-04T07:45", {})],
      ["👩‍🏫 École 5 : pendant la classe", () => ecole("2027-01-04T10:00", {}, true)],
      ["🍽️ École 6 : à la cantine", () => ecole("2027-01-04T12:15", {}, true)],
      ["🌙 École 7 : la leçon du soir", () => ecole("2027-01-04T17:00", {})],
      ["📸 École 8 : la photo de classe (8 janvier)", () => ecole("2027-01-08T17:00", { faits: { annonce: 1, horaires: "2026-12-28", ok: 1, lecon_2: 0 } })],
      ["📒 Le carnet de Marmotte", async () => { await prepEcole("2027-01-08T18:00", { faits: { ok: 1, photo: 1, "lecon_2027-01-04": 1, "lecon_2027-01-05": 1, "lecon_2027-01-07": 1, "lecon_2027-01-08": 1 } }); await ecoleTest.carnet(); fin(); }],
      ["✏️ Les devoirs avec Marmotte", async () => { await prepEcole("2027-01-05T18:00", {}); ecoleTest.devoirs(); }],
      ["🪜 Ouvrir le jeu des échelles", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 300)); if (window.echellesTest) echellesTest.ouvrir(); }],
      ["📞 Annonce de l'appel du Père Noël", async () => {
        if (!pret()) return; await new Promise((r) => setTimeout(r, 400));
        L.set("annonces", L.get("annonces", []).filter((x) => x !== "appel_pn"));
        if (window.appelTest) { appelTest.reset(); await appelTest.regarder(); if (window.annonceAppelPN) await annonceAppelPN(); } fin();
      }],
      ["📞 Appeler le Père Noël (console magique)", async () => { if (!pret()) return; await new Promise((r) => setTimeout(r, 300)); if (window.appelTest) { await appelTest.regarder(); appelTest.appeler(); } }],
      ["🎅 Message vocal du Père Noël", async () => {
        if (!pret()) return; await new Promise((r) => setTimeout(r, 400));
        force.vocal = true; L.set("vocalDit", false); L.set("vocalLu", false);
        if (window.annonceVocal) { vocalTest.reset(); await annonceVocal(); } fin();
      }],
      ["🎟️ Annonce du ticket magique", async () => {
        if (!pret()) return; await new Promise((r) => setTimeout(r, 400));
        force.ticket = true; L.set("ticketFait", false);
        if (window.annonceTicket) { ticketTest.reset(); await annonceTicket(); } fin();
      }],
      ["🧝 Faire venir le lutin farceur", () => { if (pret()) try { essayerLutin(true); } catch {} }],
      ["🔊 Écouter les phrases d'Hector", () => {
        menu.innerHTML = '<div class="s">Touche une phrase pour l\'écouter</div>';
        for (const k of ordre().concat(["bruit_groar", "bruit_rrr", "bruit_hihi", "bruit_hihi2", "bruit_rugit"])) {
          const b = document.createElement("button"); b.textContent = (hectorTest.TEXTES[k] || "(" + k.replace("bruit_", "bruit : ") + ")");
          b.onclick = () => { try { debloquerVoix(); } catch {} hectorTest.son(k); }; menu.appendChild(b);
        }
        const r = document.createElement("button"); r.textContent = "← Retour"; r.onclick = remplir; menu.appendChild(r);
      }],
      ["♻️ Remettre l'atelier à zéro", () => {
        for (const k of Object.keys(localStorage)) if (k.startsWith("atelier.")) localStorage.removeItem(k);
        location.replace("atelier/?v=" + Date.now());
      }],
    ];
    function remplir() {
      menu.innerHTML = '<div class="s">Essais (rien n\'est enregistré)</div>';
      for (const [t, f] of actions) { const b = document.createElement("button"); b.textContent = t; b.onclick = f; menu.appendChild(b); }
    }
    remplir();
    btn.onclick = () => { if (menu.hidden) remplir(); menu.hidden = !menu.hidden; };
  });
})();
