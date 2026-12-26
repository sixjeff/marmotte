#!/usr/bin/env python3
"""Fabrique atelier/index.html : copie d'essai de l'app (icône « Atelier »).
Rien n'y est enregistré pour de vrai : Marmotte répond en mode essai, et tout ce qui écrirait
dans la base (étoiles, temps, jeux, leçons d'Hector, annonces…) reste dans le téléphone.
À relancer après chaque modification de index.html :  python3 faire_atelier.py
Pour essayer une nouveauté dans l'Atelier seulement :  python3 faire_atelier.py /chemin/vers/nouvelle_version.html
"""
import pathlib, re, sys

ICI = pathlib.Path(__file__).parent
# source : index.html, ou un autre fichier pour essayer une nouveauté dans l'Atelier seulement
s = (pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ICI / "index.html").read_text()

def rep(a, b):
    global s
    assert s.count(a) == 1, "introuvable : " + a[:60]
    s = s.replace(a, b)

# chemins : la page vit dans atelier/, ses fichiers (modèles 3D, sons…) restent à la racine
rep("<head>", '<head>\n<base href="../">')
rep("<title>Marmotte</title>", "<title>Atelier</title>")
rep('<meta name="apple-mobile-web-app-title" content="Marmotte">', '<meta name="apple-mobile-web-app-title" content="Atelier">')
rep('<link rel="apple-touch-icon" href="apple-touch-icon.png">', '<link rel="apple-touch-icon" href="atelier/icone-180.png">')
rep('<link rel="manifest" href="manifest.json">', '<link rel="manifest" href="atelier/manifest.json">')
rep('const r = await fetch("index.html?maj=" + Date.now()', 'const r = await fetch("atelier/index.html?maj=" + Date.now()')
rep('location.replace("./?v=" + Date.now())', 'location.replace("atelier/?v=" + Date.now())')
# mémoire du téléphone séparée de la vraie app
s = s.replace('localStorage.getItem("marmotte." + k)', 'localStorage.getItem("atelier." + k)').replace('localStorage.setItem("marmotte." + k', 'localStorage.setItem("atelier." + k')
# le jeu 3D et l'histoire, chargés d'avance pour les essais (l'app, elle, ne les charge que le jour du voyage)
rep('<script type="module" src="echelles.js?v=3"></script>', '<script type="module" src="village4.js?v=1"></script>\n<script type="module" src="histoire8.js?v=2"></script>\n<script type="module" src="visite4.js?v=3"></script>\n<script type="module" src="echelles.js?v=3"></script>')
# le filet de sécurité, avant tout autre script
rep("</head>", "<script>" + (ICI / "atelier" / "atelier.js").read_text() + "</script>\n</head>")

(ICI / "atelier" / "index.html").write_text(s)
v = re.search(r'const VERSION = "([^"]+)"', s).group(1)
print("atelier/index.html fabriqué, version", v)
