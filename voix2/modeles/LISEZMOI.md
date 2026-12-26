# Les voix des habitants du village

Chaque personnage a une **voix modèle** : un petit fichier de 8 à 13 secondes. Un moteur libre et gratuit la recopie pour dire n'importe quelle nouvelle phrase.

| Fichier | Personnage |
|---|---|
| praline.flac | Praline |
| flocon.flac | Flocon |
| piquou.flac | Piquou |
| filou.flac | Filou |
| maitresse.flac | Mademoiselle Douceplume |
| lapinouchou.flac | Lapinouchou |

- `textes.json` : ce que dit chaque voix modèle, mot pour mot (le moteur en a besoin).
- `descriptions.json` : la description qui a servi à inventer chaque voix.
- `fabrique.py` : l'outil qui fait dire de nouvelles phrases, les réécoute et refait celles qui sont ratées.

## Refaire ou ajouter une phrase

Moteur : Qwen3-TTS 1.7B (licence Apache 2.0), sur un ordinateur, sans abonnement.

    pip install qwen-tts faster-whisper soundfile
    python fabrique.py phrases.json

`phrases.json` : `{"praline_merci": ["praline", "Merci, c'est trop gentil !"]}`

Pour une phrase dite par toute la classe : une prise par élève avec `fabrique.py`, puis `ensemble.py` les cale son par son sur celui qui parle le plus clairement (`ensemble(meneur, autres, volumes, decalages)`).

Dans le texte lu, écrire « Aarone » pour que le prénom soit bien prononcé.
