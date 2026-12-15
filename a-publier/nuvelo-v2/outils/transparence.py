# Transparence exacte d'un médaillon pris sur fond noir et sur fond blanc : alpha = 1 - (blanc - noir) / 255.
import sys
from PIL import Image
import numpy as np
noms = ['brumes_chaudes', 'nuees', 'cimes_blanches', 'veines_du_monde', 'jardin_des_rosees']
for u, nom in enumerate(noms):
  n = np.asarray(Image.open(f'/tmp/nb/t/med_{u}_n.png').convert('RGB')).astype(float)
  b = np.asarray(Image.open(f'/tmp/nb/t/med_{u}_b.png').convert('RGB')).astype(float)
  a = np.clip(1 - (b - n).mean(axis=2) / 255, 0, 1)
  c = np.where(a[..., None] > 0.004, n / np.maximum(a[..., None], 0.004), 0)
  im = np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8)
  img = Image.fromarray(im, 'RGBA'); img = img.crop(img.getbbox())
  img.save(f'{sys.argv[1]}/medaillon_{u + 1}_{nom}.png'); print(nom, img.size)
