"""Allège les images du dossier Nuvelo v2 (à lancer après captures.js et visuels_png.js).

- captures/, visuels/royaumes/, visuels/maji/ : PNG -> WebP (q 86, transparence gardée), PNG supprimé ;
- visuels/partage/ : PNG -> JPEG q 88 (image d'aperçu des liens : JPEG lu partout), PNG supprimé ;
- visuels/logo/ : reste en PNG (les boutiques exigent un PNG pour l'icône), recompressé sans perte.

Usage : python3 -I outils/alleger.py   (depuis a-publier/nuvelo-v2/)
"""
import glob
import os

from PIL import Image

QUALITE_WEBP = 86
QUALITE_JPEG = 88


def vers_webp(chemin):
    """Convertit un PNG en WebP à côté de lui, puis supprime le PNG."""
    image = Image.open(chemin)
    garde_alpha = image.mode in ("RGBA", "LA", "P")
    image = image.convert("RGBA" if garde_alpha else "RGB")
    image.save(chemin[:-4] + ".webp", quality=QUALITE_WEBP, method=6)
    os.remove(chemin)


def vers_jpeg(chemin):
    """Convertit un PNG opaque en JPEG progressif, puis supprime le PNG."""
    Image.open(chemin).convert("RGB").save(
        chemin[:-4] + ".jpg", quality=QUALITE_JPEG, optimize=True, progressive=True)
    os.remove(chemin)


def recompresser_png(chemin):
    """Recompresse un PNG sans perte."""
    Image.open(chemin).save(chemin, optimize=True)


for dossier in ("captures", "visuels/royaumes", "visuels/maji"):
    for png in glob.glob(f"{dossier}/**/*.png", recursive=True):
        vers_webp(png)
for png in glob.glob("visuels/partage/*.png"):
    vers_jpeg(png)
for png in glob.glob("visuels/logo/*.png"):
    recompresser_png(png)
