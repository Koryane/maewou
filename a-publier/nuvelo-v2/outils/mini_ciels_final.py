# Met en forme les mini-ciels prouvés (sortie brute de mini_ciels.js) pour la page du site : FR/EN, coordonnées.
import json, sys
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src))
REG = {
 'brumes': ('nuee', 'Brumes Chaudes', 'Warm Mists',
   'Quand les nuages s’arrêtent, ceux qui se touchent se rejoignent et ne se quittent plus.',
   'When the clouds stop, the ones that touch join together and never part.', 'nuages', 'clouds', 'pics', 'peaks'),
 'nuees': ('averse', 'Nuées', 'Clouds', 'Un nuage emporte la perle qu’il touche.',
   'A cloud carries off the bead it touches.', 'nuages', 'clouds', 'feuilles portées par le vent', 'windblown leaves'),
 'cimes': ('onde', 'Cimes Blanches', 'White Peaks', 'Ce qui s’arrête contre la glace y gèle.',
   'What stops against the ice freezes there.', 'plaques de glace', 'ice floes', 'rochers', 'rocks'),
 'veines': ('givre', 'Veines du Monde', 'Veins of the World', 'Ce qui s’arrête dans le courant file jusqu’au bout.',
   'Whatever stops in the current rides it to the end.', 'flots', 'ripples', 'rochers', 'rocks'),
 'jardin': ('rosee', 'Jardin des Rosées', 'Garden of Dew',
   'Mouille chaque bourgeon : dès que l’eau s’y pose, il fleurit, et il reste en fleur.',
   'Water every bud: as soon as water rests on it, it blooms, and it stays in bloom.', 'filets d’eau', 'trickles',
   'objets du jardin', 'garden objects'),
}
xy = lambda cs: [[c % 5, c // 5] for c in cs]
res = {'_lisezmoi': {
  'fr': 'Plateau 5 × 5. Une case = indice ligne × 5 + colonne, (0, 0) en haut à gauche ; les mêmes cases sont aussi '
        'données en [x, y]. Souffles : H haut, D droite, B bas, G gauche. reference = plus petit nombre de souffles, '
        'prouvé par le parcours complet de toutes les positions avec le moteur du jeu (src/engine*.js) ; '
        'solution = une solution de cette longueur, rejouée coup par coup. sansLaRegle = référence du même ciel joué '
        'avec la seule règle des Brumes Chaudes (-1 : impossible) : la règle du royaume sert vraiment. '
        'Glissade commune aux cinq : à chaque souffle, toutes les pièces mobiles avancent ensemble jusqu’au bord, '
        'un obstacle ou une pièce arrêtée ; à l’arrêt, celles qui se touchent par un côté se rejoignent pour toujours.',
  'en': 'Board 5 × 5. Cell = row × 5 + column, (0, 0) top left; the same cells are also given as [x, y]. Gusts: H up, '
        'D right, B down, G left (French letters, as in the game). reference = fewest gusts, proven by exploring every '
        'position with the game engine; solution = one solution of that length, replayed move by move. sansLaRegle = '
        'reference of the same sky played with the Warm Mists rule only (-1: impossible).'}}
for k, v in d.items():
  u, fr, en, rfr, ren, pfr, pen, ofr, oen = REG[k]
  o = {'royaumeCle': u, 'nom': {'fr': fr, 'en': en}, 'regle': {'fr': rfr, 'en': ren},
       'pieces': {'fr': pfr, 'en': pen}, 'obstacles': {'fr': ofr, 'en': oen}, 'n': 5,
       'obstaclesCases': v['walls'], 'piecesMobiles': v['tiles'], 'cibles': v['targets']}
  if 'pearls' in v: o['perles'] = v['pearls']
  if 'ice' in v: o['glace'] = v['ice']
  if 'cur' in v: o['courant'] = [{'case': c, 'sens': 'HDBG'[s]} for c, s in v['cur']]
  if 'buds' in v: o['bourgeons'] = v['buds']
  o['xy'] = {kk: xy(o[kk]) for kk in ['obstaclesCases', 'piecesMobiles', 'cibles', 'perles', 'glace', 'bourgeons'] if kk in o}
  if 'cur' in v: o['xy']['courant'] = [[c % 5, c // 5, 'HDBG'[s]] for c, s in v['cur']]
  o.update({'reference': v['reference'], 'solution': v['solutionLettres'], 'solutionsMinimales': v['solutionsMinimales'],
            'sansLaRegle': v['sansLaRegle'], 'etatsExplores': v['etatsExplores'], 'evenementsParSouffle': v['evenements']})
  if k == 'jardin': o['but'] = {'fr': 'Faire fleurir tous les bourgeons (pas forcément en même temps).',
                                'en': 'Make every bud bloom (not necessarily at the same time).'}
  else: o['but'] = {'fr': 'Couvrir toute la forme sable (une pièce peut déborder).',
                    'en': 'Cover the whole sand shape (a piece may spill over).'}
  res[k] = o
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
print('ok', list(res))
