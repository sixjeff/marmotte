/* ===== Le décor vivant : le village des marmottes, hiver et été, de jour et de nuit (l'eau coule, les cheminées fument, les nuages passent, les aurores dansent) ===== */
(function () {
  const LI = 864, HI = 1536, DOS = "decor/", V = "?v=1", PLACE = 930, LARGE = 1.05; // PLACE : dans l'image, là où commence la place ; LARGE : toute la largeur du village, avec une petite marge pour le mouvement
  const CHEMINEES = [[145, 521, 1], [225, 583, .6], [584, 580, .75]]; // [x, y, taille] dans l'image
  let cv = null, gl = null, pr = null, ps = null, tex = {}, marche = false, actif = false, force = null, saison = null, prete = false, t0 = performance.now(), der = 0, nuit = 0, soir = 0, R = { k: 1, x: 0, y: 0 }, glisse = [0, 0], tampon = null, objets = [], echec = false, peintre = null;

  // ---------- l'heure du soleil et la saison ----------
  const lisse = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  function hauteurSoleil(d) { // en degrés, pour le milieu de la France
    const N = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, r = Math.PI / 180, B = 2 * Math.PI * (N - 81) / 364, eq = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    const dec = -23.44 * Math.cos(2 * Math.PI * (N + 10) / 365) * r, h = d.getUTCHours() + d.getUTCMinutes() / 60 + 3 / 15 + eq / 60, H = 15 * (h - 12) * r, la = 47.5 * r;
    return Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H)) / r;
  }
  const saisonDu = (d) => { const m = d.getMonth() + 1; return m >= 4 && m <= 10 ? "ete" : "hiver"; }; // l'hiver de novembre à mars, l'été d'avril à octobre
  function ambiance() { // [nuit, crépuscule]
    if (force && force.nuit !== undefined) return [force.nuit, force.soir || 0];
    const a = hauteurSoleil(new Date()); return [1 - lisse(-7, 4, a), Math.exp(-Math.pow((a + .5) / 4, 2))];
  }

  // ---------- le dessin ----------
  const VS = "attribute vec2 a;uniform vec4 r;varying vec2 p;void main(){p=vec2((a.x*r.x-r.z)/r.w/864.,(a.y*r.y)/r.w/1536.);gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}";
  const FS = `precision highp float;varying vec2 p;uniform sampler2D J,N,M,P,C;uniform float t,n,c,ete;uniform vec2 par;uniform float dy;
float h1(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}
float br(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 pays(vec2 u){return mix(texture2D(J,u).rgb,texture2D(N,u).rgb,n);}
vec4 rideau(float x,float y,float s){float b=.60+.13*sin(x*3.1+s+t*.07)+.06*sin(x*7.7-t*.11+s*2.),h=b-y;if(h<-.09)return vec4(0.);
 float r=.25+.75*br(vec2(x*30.+sin(x*6.+t*.13)*2.5+s*9.,t*.25+s));r*=.45+.9*br(vec2(x*5.-t*.10+s*3.,7.));
 float a=r*smoothstep(-.09,.13,h)*exp(-max(h,0.)*2.4);return vec4(mix(vec3(.10,.95,.62),vec3(.42,.30,.95),clamp(h*1.5,0.,1.)),a);}
vec4 nuage(vec2 u,vec4 z,vec2 o,float g){vec2 q=(u-o)/(vec2(z.z/864.,z.w/1536.)*g);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0.);vec4 s=texture2D(C,(z.xy+q*z.zw)/vec2(1024.,256.));return vec4(s.r,s.g,0.,1.);}
vec3 leciel(vec2 u){float y=clamp(u.y*2.75,0.,1.);
 vec3 j=mix(mix(vec3(.23,.60,.98),vec3(.33,.68,.985),smoothstep(0.,.5,y)),vec3(.68,.83,.98),smoothstep(.45,1.,y));
 vec3 k=mix(mix(vec3(.030,.055,.175),vec3(.065,.125,.355),smoothstep(0.,.55,y)),vec3(.19,.30,.62),smoothstep(.5,1.,y));
 vec3 s=mix(mix(vec3(.25,.31,.62),vec3(.82,.52,.62),smoothstep(0.,.6,y)),vec3(1.,.74,.50),smoothstep(.5,1.,y));
 vec3 o=mix(mix(j,k,n),s,c*.72);
 if(n>.02){vec2 g=u*vec2(864.,1536.)/21.,i=floor(g);float h=h1(i);if(h>.72){vec2 q=.5+.32*(vec2(h1(i+3.1),h1(i+7.7))*2.-1.);float d=length(fract(g)-q)*21.,z=.7+1.5*h1(i+1.7);o+=n*(1.-c)*smoothstep(z,0.,d)*(.35+.65*abs(sin(t*(.5+1.7*h1(i+5.))+h*60.)))*vec3(1.,.97,.88)*(1.-.5*y);}
  vec4 a=rideau(u.x,y,0.),b=rideau(u.x*1.15+.35,y+.20,2.3);float f=n*n*(1.-c*.8);o+=a.rgb*a.a*f*.78+b.rgb*b.a*f*.45;}
 for(int m=0;m<4;m++){float e=float(m);vec4 z=m==0?vec4(8.,28.,330.,200.):m==1?vec4(348.,23.,390.,210.):vec4(748.,63.,260.,130.);float g=m==0?.80:m==1?.62:m==2?.55:.95;
  float l=z.z*g/864.;vec2 q=vec2(fract(.13+.31*e+t*(.0032+.0011*e))*(1.+l*1.1)-l*1.05,m==0?.205:m==1?.132:m==2?.245:.175);vec4 v=nuage(u,z,q,g);
  vec3 w=mix(mix(vec3(.80,.87,.96),vec3(1.),smoothstep(.62,.98,v.x)),mix(vec3(.07,.11,.27),vec3(.20,.28,.52),smoothstep(.62,.98,v.x)),n);w=mix(w,mix(vec3(.62,.42,.60),vec3(1.,.80,.68),smoothstep(.62,.98,v.x)),c*.8);o=mix(o,w,v.y*mix(.94,.62,n));}
 return o;}
void main(){vec2 u=p;u.y+=dy;if(u.y>.985)u.y=1.97-u.y;float pf=texture2D(P,clamp(u,.001,.999)).r;u+=par*(1.-pf);u=vec2(clamp(u.x,.0012,.9988),clamp(u.y,.0008,.9992));
 vec3 m=texture2D(M,u).rgb,q=texture2D(P,u).rgb,o;
 if(m.r>.01){float f1=fract(t*.62),f2=fract(t*.62+.5),w=abs(f1-.5)*2.,a=.0170*q.b;vec2 e=vec2((br(vec2(u.y*70.-t*2.,u.x*30.))-.5)*.0030,0.);
  vec3 b=mix(pays(u+e-vec2(0.,(f1-.5)*a)),pays(u+e-vec2(0.,(f2-.5)*a)),w);b+=q.b*mix(.34,.20,n)*smoothstep(.60,.96,br(vec2(u.x*210.,u.y*75.-t*7.*q.b)))*mix(vec3(1.),vec3(.55,.72,1.),n);o=mix(pays(u),b,m.r);}
 else o=pays(u);
 float v=.84+.32*br(vec2(t*2.6+floor(u.x*26.)*7.3,floor(u.y*44.)*3.1));o*=mix(1.,v,m.g*n);o+=vec3(1.,.58,.20)*q.g*n*.26*v;
 float sol=smoothstep(.605,.66,u.y);
 if(ete>.5)o*=1.+sol*.11*(br(vec2(u.x*5.+t*.45,u.y*19.-t*.12))-.5)*(1.-.4*n);
 else{vec2 g=u*vec2(864.,1536.)/15.,i=floor(g);float h=h1(i);if(h>.90){vec2 z=vec2(h1(i+2.2),h1(i+9.1));float d=length(fract(g)-.2-.6*z)*15.;o+=smoothstep(1.7,0.,d)*pow(max(0.,sin(t*(.6+h1(i+4.))+h*90.)),14.)*sol*mix(.85,.55,n)*vec3(.9,.96,1.);}}
 o=mix(o,o*mix(vec3(1.24,.90,.82),vec3(1.0,.91,1.04),smoothstep(.12,.52,u.y))+vec3(.03,.0,.025),c*.75);
 if(m.b>.004)o=mix(o,leciel(u),m.b);
 gl_FragColor=vec4(o,1.);}`;
  // les petits êtres et la fumée : un point par objet. genre : 0 flocon, 1 luciole, 2 papillon, 3 oiseau, 4 fumée
  const VP = "attribute vec4 a;attribute vec4 b;uniform vec2 s;varying vec4 k;void main(){k=b;gl_Position=vec4(a.x/s.x*2.-1.,1.-a.y/s.y*2.,0.,1.);gl_PointSize=a.z;}";
  const FP = `precision mediump float;varying vec4 k;uniform float n,c;void main(){vec2 q=gl_PointCoord*2.-1.;float g=k.x,d=length(q);vec4 o=vec4(0.);
 if(g<.5){float a=smoothstep(1.,.25,d)*k.y;o=vec4(mix(vec3(1.),vec3(.78,.85,1.),n)*a,a);}
 else if(g<1.5){float a=(exp(-d*d*5.)*.75+smoothstep(.22,.0,d))*k.y;o=vec4(vec3(1.,.93,.42)*a,a*.35);}
 else if(g<2.5){float f=max(.24,abs(cos(k.z)));vec2 w=vec2(abs(q.x)/f,q.y);float a=smoothstep(.06,-.05,length((w-vec2(.42,-.26))*vec2(1.,1.15))-.40),b=smoothstep(.06,-.05,length((w-vec2(.32,.34))*vec2(1.1,1.))-.30),z=smoothstep(.05,.0,abs(q.x)-.035)*step(abs(q.y),.46);
  vec3 u=k.w<.33?vec3(1.,.70,.10):k.w<.66?vec3(.35,.72,1.):vec3(1.,.50,.80);float l=smoothstep(.40,.16,length((w-vec2(.42,-.26))*vec2(1.,1.15)));vec3 e=mix(u*.72,mix(u,vec3(1.),.28),l);float s=max(a,b);o=vec4(mix(e*s,vec3(.30,.20,.16)*z,z),max(s,z))*k.y;}
 else if(g<3.5){float y=q.y+.15-sin(k.z)*.42*abs(q.x)+.55*q.x*q.x*(.6+.4*sin(k.z)),a=smoothstep(.12,.03,abs(y)*(1.+abs(q.x)))*smoothstep(1.,.72,abs(q.x));a=max(a,smoothstep(.17,.08,length(q*vec2(1.,1.4)-vec2(0.,-.2))));vec3 u=mix(mix(vec3(.20,.24,.34),vec3(.02,.03,.09),n),vec3(.32,.16,.24),c*.7);o=vec4(u*a,a)*k.y;}
 else{float r=.90+.09*sin(atan(q.y,q.x)*5.+k.z*9.),a=clamp((1.-d/r)*1.9,0.,1.);a=a*a*(3.-2.*a)*k.y;float l=clamp(.55-q.y*.55-q.x*.18,0.,1.);vec3 u=mix(mix(vec3(.74,.79,.89),vec3(1.),l),mix(vec3(.26,.31,.56),vec3(.72,.78,.98),l),n);u=mix(u,mix(vec3(.72,.52,.62),vec3(1.,.86,.76),l),c*.7);u=mix(u,vec3(1.,.66,.34),k.w*(.25+.45*n));o=vec4(u*a,a);}
 gl_FragColor=o;}`;
  function programme(v, f) { const p = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("décor : " + gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("décor : " + gl.getProgramInfoLog(p)); const U = new Map(); return { p, u: (x) => { if (!U.has(x)) U.set(x, gl.getUniformLocation(p, x)); return U.get(x); } }; }
  const image = (f) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => non(new Error(f)); i.src = DOS + f + V; });
  function texture(i) { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x; }
  async function chargerSaison(s) { const [a, b] = await Promise.all([image(s + "_jour.webp"), image(s + "_nuit.webp")]); const av = [tex.J, tex.N]; tex.J = texture(a); tex.N = texture(b); av.forEach((x) => x && gl.deleteTexture(x)); saison = s; peupler(); }

  // ---------- les flocons, les papillons, les oiseaux, les lucioles, la fumée ----------
  const h = (a, b) => a + Math.random() * (b - a);
  function peupler() {
    objets = []; CHEMINEES.forEach(([x, y, g], c) => { for (let i = 0; i < 12; i++) objets.push({ g: 4, x, y, t: g, d: i / 12 + c * .07, z: Math.random() }); });
    if (saison === "hiver") for (let i = 0; i < 95; i++) { const l = Math.random(); objets.push({ g: 0, x: Math.random(), y: Math.random(), v: .030 + .055 * l, r: 2 + 4.6 * l * l, a: .45 + .5 * l, d: h(0, 9), w: h(.4, 1.2) }); }
    else { for (let i = 0; i < 5; i++) objets.push({ g: 2, d: h(0, 60), w: Math.random(), r: h(11, 16), v: h(.10, .17), cy: h(.52, .74) }); for (let i = 0; i < 26; i++) objets.push({ g: 1, d: h(0, 60), x: Math.random(), y: h(.42, .92), r: h(9, 17), v: h(.03, .08), w: h(.6, 1.6) }); }
    for (let i = 0; i < 5; i++) objets.push({ g: 3, i, d: 0, r: h(9, 14), w: h(5, 7) }); // un petit vol d'oiseaux, de temps en temps
    tampon = new Float32Array(objets.length * 8);
  }
  function bouger(t, W, H, dpr) { // positions en pixels de l'écran
    let n = 0; const mets = (x, y, r, g, a, z, w) => { if (a <= .01 || x < -r || y < -r || x > W + r || y > H + r) return; tampon.set([x * dpr, y * dpr, r * 2 * dpr, 0, g, a, z || 0, w || 0], n++ * 8); }, X = (x) => R.x + x * R.k, Y = (y) => R.y + y * R.k, jour = 1 - nuit, tour = (t % 75) / 26;
    for (const o of objets) {
      if (o.g === 0) { const y = (o.y + t * o.v) % 1; mets(((o.x + Math.sin(t * .35 * o.w + o.d) * .035 + t * .004 + 1) % 1) * W, y * (H + 20) - 10, o.r * .8, 0, o.a * (1 - nuit * .25), 0); }
      else if (o.g === 1) { if (nuit < .4) continue; const a = Math.pow(Math.max(0, Math.sin(t * o.w + o.d)), 2); mets((o.x + Math.sin(t * o.v * 3 + o.d) * .09) * W, (o.y + Math.sin(t * o.v * 4.3 + o.d * 2) * .035) * H, o.r, 1, a * lisse(.4, .9, nuit)); }
      else if (o.g === 2) { if (jour < .3) continue; const u = t * o.v + o.d; mets((.5 + Math.sin(u * .9) * .46 + Math.sin(u * 2.3) * .08) * W, (o.cy + Math.sin(u * 1.7 + 1) * .07 + Math.sin(u * 5.1) * .012) * H, o.r, 2, lisse(.3, .8, jour), t * 13 + o.d * 7, o.w); }
      else if (o.g === 3) { if (jour < .35 || tour > 1) continue; const s = Math.floor(t / 75) % 2 ? -1 : 1, u = s > 0 ? tour : 1 - tour, rang = (o.i + 1) >> 1, c = o.i % 2 ? 1 : -1; mets((u * 1.4 - .2) * W - s * rang * 17, Y(150) + Math.sin(tour * 5) * 14 + c * rang * 9 + Math.sin(t * 1.3 + o.i) * 2, o.r, 3, lisse(.35, .7, jour) * .9, t * o.w + o.i * 1.9); }
      else { const u = (t * .085 + o.d) % 1, k = R.k * o.t; mets(X(o.x) + (Math.sin(t * .4 + o.x) * 6 + 34) * u * u * k * 1.3 + Math.sin(u * 7 + o.z * 6) * 3 * k * u, Y(o.y) - 118 * u * k, (9 + 36 * u) * k, 4, (saison === "hiver" ? .80 : .50) * Math.sin(Math.min(1, u * 5) * 1.57) * Math.pow(1 - u, 1.3), o.z, Math.max(0, 1 - u * 6)); }
    }
    return n;
  }

  // ---------- à chaque image ----------
  function placer() { // toute la largeur du village ; la place commence à mi-hauteur, derrière Marmotte
    const W = cv.clientWidth, H = cv.clientHeight, dpr = finesse, w = Math.round(W * dpr), hh = Math.round(H * dpr); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
    const k = W / LI * LARGE; R = { k, x: (W - LI * k) / 2, y: Math.min(0, H * .5 - PLACE * k) }; return [W, H, dpr];
  }
  function dessine(t) {
    const [W, H, dpr] = placer(); if (!W) return; const u = pr.u; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); gl.useProgram(pr.p);
    ["J", "N", "M", "P", "C"].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[x]); gl.uniform1i(u(x), i); });
    gl.uniform4f(u("r"), W, H, R.x, R.k); gl.uniform1f(u("dy"), -R.y / R.k / HI); gl.uniform1f(u("t"), t); gl.uniform1f(u("n"), nuit); gl.uniform1f(u("c"), soir); gl.uniform1f(u("ete"), saison === "ete" ? 1 : 0); gl.uniform2f(u("par"), glisse[0] / LI, glisse[1] / HI);
    gl.bindBuffer(gl.ARRAY_BUFFER, pr.b); const a = gl.getAttribLocation(pr.p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (peintre) peintre(gl, { W, H, dpr, R, glisse, nuit, soir, t, gen }); // les enfants, au fond
    const n = bouger(t, W, H, dpr); if (!n) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(ps.p); gl.uniform2f(ps.u("s"), cv.width, cv.height); gl.uniform1f(ps.u("n"), nuit); gl.uniform1f(ps.u("c"), soir);
    gl.bindBuffer(gl.ARRAY_BUFFER, ps.b); gl.bufferData(gl.ARRAY_BUFFER, tampon.subarray(0, n * 8), gl.DYNAMIC_DRAW); const x = gl.getAttribLocation(ps.p, "a"), y = gl.getAttribLocation(ps.p, "b"); gl.enableVertexAttribArray(x); gl.enableVertexAttribArray(y); gl.vertexAttribPointer(x, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(y, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.POINTS, 0, n);
  }
  const occupe = () => { try { return (damesEnCours || videoEnCours) && !window.decorEveille; } catch { return false; } }; // derrière un jeu ou une vidéo, il se repose (pas quand Marmotte marche vers l'école)
  const calme = () => { try { return Date.now() - derniereActivite > 9e4; } catch { return false; } }; // Aaron ne joue plus : il ralentit, pour la batterie
  let finesse = Math.min(2, devicePixelRatio || 1), lents = 0, comptes = 0;
  function boucle(ms) {
    if (!marche) return; raf = requestAnimationFrame(boucle); const ecoule = ms - der; if (ecoule < (calme() ? 62 : 31)) return; const dt = Math.min(.1, ecoule / 1000); der = ms; const tourne = cv.clientWidth && (cv.width !== Math.round(cv.clientWidth * finesse) || cv.height !== Math.round(cv.clientHeight * finesse)); if (document.hidden || (occupe() && prete && !tourne)) return; // téléphone tourné : même au repos, il se redessine
    if (ecoule < 400 && !calme()) { comptes++; if (ecoule > 52) lents++; if (comptes >= 90) { if (lents > 35 && finesse > 1) finesse = Math.max(1, finesse - .5); comptes = lents = 0; } } // le téléphone peine : un dessin plus léger
    const [n, s] = ambiance(), v = force ? 1.6 : .2; nuit += Math.max(-dt * v, Math.min(dt * v, n - nuit)); soir += Math.max(-dt * v, Math.min(dt * v, s - soir)); document.body.classList.toggle("village-nuit", nuit > .5);
    const mx = window.marmotte3D && marmotte3D.ouX ? marmotte3D.ouX() : 0, tt = (ms - t0) / 1000; const but = [Math.sin(tt * .22) * 5 - mx * 34, Math.sin(tt * .17 + 1) * 2.2]; glisse = glisse.map((g, i) => g + (but[i] - g) * Math.min(1, dt * 2)); // le lointain glisse doucement, surtout quand Marmotte marche
    dessine(tt);
  }
  let voulu = false, construit = false, perduA = 0, gen = 0, raf = 0, reussi = false; // si l'iPhone reprend l'affichage (longue absence), on redessine tout au retour
  async function construire() {
    pr = programme(VS, FS); ps = programme(VP, FP); pr.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pr.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); ps.b = gl.createBuffer();
    const [m, p, c] = await Promise.all([image("masque.webp"), image("masque2.webp"), image("nuages.webp")]); tex.M = texture(m); tex.P = texture(p); tex.C = texture(c); tex.J = tex.N = saison = null; gen++; construit = true;
  }
  function toile() {
    if (!document.getElementById("decor-style")) { const st = document.createElement("style"); st.id = "decor-style"; st.textContent = "#decor-vivant{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity .9s}body.village #decor-vivant{opacity:1}body.village #ecole-loin{display:none!important}"; document.head.appendChild(st); }
    const c = cv = document.createElement("canvas"); c.id = "decor-vivant"; c.setAttribute("aria-hidden", "true"); document.body.insertBefore(c, document.body.firstChild); construit = false;
    gl = c.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); if (!gl) throw new Error("décor : pas de WebGL");
    c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (c !== cv) return; construit = marche = actif = prete = false; perduA = Date.now(); document.body.classList.remove("village", "village-nuit"); }); // en attendant, l'ancien décor
    c.addEventListener("webglcontextrestored", () => { if (c !== cv) return; perduA = 0; if (voulu) ouvrir(); });
  }
  async function ouvrir() {
    voulu = true; if (actif || echec) return !echec; if (gl && cv && gl.isContextLost()) return false; actif = true;
    try {
      if (!cv) toile(); const ici = cv; if (!construit) await construire(); if (ici !== cv || gl.isContextLost()) throw new Error("décor : affichage perdu");
      const s = (force && force.saison) || saisonDu(new Date()); if (s !== saison) await chargerSaison(s); [nuit, soir] = ambiance(); if (gl.isContextLost()) throw new Error("décor : affichage perdu");
      if (!actif) return false; if (!marche) { marche = true; der = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(boucle); } dessine((performance.now() - t0) / 1000); document.body.classList.add("village"); prete = reussi = true; return true;
    } catch (e) { console.warn(String(e)); echec = !gl && !reussi; actif = marche = false; document.body.classList.remove("village"); return false; }
  }
  setInterval(() => { // l'affichage n'est pas revenu tout seul : une toile neuve
    if (!voulu || actif || echec || document.hidden || !perduA || Date.now() - perduA < 6000) return; if (!gl || gl.isContextLost()) { if (cv) cv.remove(); cv = gl = null; } perduA = Date.now(); ouvrir();
  }, 3000);
  function fermer() { voulu = actif = marche = false; document.body.classList.remove("village", "village-nuit"); }
  async function forcer(f) { force = f; if (!actif) return ouvrir(); const s = (f && f.saison) || saisonDu(new Date()); if (s !== saison) await chargerSaison(s); return true; }
  setInterval(() => { if (actif && !force && saisonDu(new Date()) !== saison) chargerSaison(saisonDu(new Date())).catch(() => {}); }, 6e5);
  window.decorVivant = { ouvrir, fermer, forcer, peintre: (f) => { peintre = f; }, repere: () => R, actif: () => actif && prete, etat: () => ({ actif, saison, nuit: +nuit.toFixed(2), soir: +soir.toFixed(2), R, n: objets.length }), _: { hauteurSoleil, saisonDu, ambiance, finesse: () => finesse, gl: () => gl } };
})();
