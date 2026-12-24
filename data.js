/* =========================================================================
   Données : âges, ingrédients, recettes (7 portions), plateaux protéines,
   compotes, allergènes.
   Toutes les quantités des recettes "base" sont données pour 7 portions
   de 150 g (taille 6-8 mois) et sont recalculées automatiquement selon l'âge.
   Quantités = poids à l'achat (approx.), avant épluchage.
   ========================================================================= */

/* Recettes ajoutées après coup : « since » = premier lundi où l'appli peut les choisir seule.
   Indispensable pour ne pas modifier les semaines déjà cuisinées (portions au congélateur).
   On peut quand même les choisir avant avec le bouton « Changer ». */
const NEW_2027 = "2027-01-04";

const STAGES = {
  0: { key: 0, label: "0–4 mois", short: "Lait exclusif", color: "#9AA5A0",
       milk: "Lait maternel à la demande ou lait 1er âge. Aucun autre aliment, ni eau sucrée, ni céréales dans le biberon." },
  1: { key: 1, label: "4–6 mois", short: "Découverte", portion: 60, perMeal: 2, protein: 5,
       proteinTxt: "5 g (1 c. à café rase)", egg: "¼ d'œuf dur", oil: "1 c. à café d'huile (colza, noix ou olive)",
       texture: "lisse", textureTxt: "Purées lisses, sans grumeaux",
       milk: "Lait maternel ou 150–180 ml de lait 1er âge à chaque repas : le lait reste l'aliment principal.",
       fruitTxt: "Compote (quelques cuillères → 100 g max)", dinner: false, color: "#7FB58F" },
  2: { key: 2, label: "6–8 mois", short: "Premiers vrais repas", portion: 150, perMeal: 1, protein: 10,
       proteinTxt: "10 g (2 c. à café)", egg: "¼ d'œuf dur", oil: "1 c. à café d'huile (colza / noix en alternance)",
       texture: "lisse-epaisse", textureTxt: "Purées lisses puis plus épaisses",
       milk: "Lait maternel ou 180–240 ml de lait 2e âge matin, goûter et soir (≈ 500 ml/jour).",
       fruitTxt: "Compote 100 g", dinner: true, color: "#4E9A7A" },
  3: { key: 3, label: "8–12 mois", short: "Nouvelles textures", portion: 170, perMeal: 1, protein: 10,
       proteinTxt: "10 g (2 c. à café)", egg: "¼ d'œuf dur", oil: "1 c. à café d'huile (colza / noix) ou 1 noisette de beurre",
       texture: "moulinee", textureTxt: "Moulinée, écrasée, petits morceaux fondants",
       milk: "Lait maternel ou 180–240 ml de lait 2e âge matin et soir (≈ 500 ml/jour) + 1 laitage.",
       fruitTxt: "Compote ou fruit très mûr écrasé 100 g", dinner: true, color: "#2F7A6A" },
  4: { key: 4, label: "12–24 mois", short: "Comme les grands", portion: 220, perMeal: 1, protein: 20,
       proteinTxt: "20 g (4 c. à café)", egg: "⅓ à ½ œuf dur", oil: "1 à 2 c. à café d'huile ou 1 noisette de beurre",
       texture: "morceaux", textureTxt: "Petits morceaux, aliments à mâcher",
       milk: "Lait de croissance ou lait entier (ou maternel) : environ 500 ml/jour, + laitages et fromage pasteurisé.",
       fruitTxt: "Fruit frais ou compote 100–120 g", dinner: true, color: "#2F5D50" }
};

const RAYONS = {
  fl: { label: "Fruits & légumes", icon: "🥕" },
  su: { label: "Surgelés", icon: "❄️" },
  bp: { label: "Boucherie · Poissonnerie", icon: "🐟" },
  cr: { label: "Crémerie · Œufs", icon: "🥚" },
  ep: { label: "Épicerie", icon: "🫙" },
  ba: { label: "Bébé", icon: "🍼" }
};

/* key : { l: libellé, r: rayon, p: poids d'une pièce (g), pn: nom de la pièce, a: allergènes, u: unité si pas en g } */
const ING = {
  // Légumes
  carotte: { l: "Carottes", r: "fl", p: 120 },
  pdt: { l: "Pommes de terre", r: "fl", p: 150 },
  patate_douce: { l: "Patates douces", r: "fl", p: 350 },
  butternut: { l: "Courge butternut", r: "fl", p: 1000, pn: "courge" },
  potimarron: { l: "Potimarron", r: "fl", p: 1200, pn: "potimarron" },
  potiron: { l: "Potiron (tranche)", r: "fl" },
  panais: { l: "Panais", r: "fl", p: 180 },
  poireau: { l: "Poireaux", r: "fl", p: 250 },
  brocoli: { l: "Brocoli", r: "fl", p: 450, pn: "tête" },
  chou_fleur: { l: "Chou-fleur", r: "fl", p: 900, pn: "chou" },
  courgette: { l: "Courgettes", r: "fl", p: 250 },
  haricot_vert: { l: "Haricots verts frais", r: "fl" },
  celeri_rave: { l: "Céleri-rave", r: "fl", p: 700, pn: "boule", a: ["celeri"] },
  betterave: { l: "Betteraves crues", r: "fl", p: 200 },
  navet: { l: "Navets", r: "fl", p: 150 },
  fenouil: { l: "Fenouil", r: "fl", p: 300, pn: "bulbe" },
  aubergine: { l: "Aubergines", r: "fl", p: 300 },
  poivron: { l: "Poivron rouge", r: "fl", p: 200 },
  tomate: { l: "Tomates", r: "fl", p: 130 },
  asperge: { l: "Asperges vertes", r: "fl", p: 500, pn: "botte" },
  persil: { l: "Persil plat", r: "fl", u: "botte" },
  basilic: { l: "Basilic", r: "fl", u: "botte" },
  // Fruits
  pomme: { l: "Pommes (douces : gala, golden, reinette)", r: "fl", p: 150 },
  poire: { l: "Poires bien mûres", r: "fl", p: 170 },
  banane: { l: "Bananes", r: "fl", p: 120 },
  coing: { l: "Coings", r: "fl", p: 350 },
  abricot: { l: "Abricots", r: "fl", p: 45 },
  peche: { l: "Pêches", r: "fl", p: 150 },
  nectarine: { l: "Nectarines", r: "fl", p: 150 },
  fraise: { l: "Fraises", r: "fl", p: 250, pn: "barquette" },
  prune: { l: "Prunes / quetsches", r: "fl", p: 40 },
  kiwi: { l: "Kiwis", r: "fl", p: 80 },
  mangue: { l: "Mangue", r: "fl", p: 400 },
  clementine: { l: "Clémentines", r: "fl", p: 70 },
  figue: { l: "Figues fraîches", r: "fl", p: 50 },
  orange: { l: "Oranges", r: "fl", p: 200 },
  menthe: { l: "Menthe fraîche", r: "fl", u: "botte" },
  // Surgelés
  petits_pois: { l: "Petits pois surgelés (extra-fins)", r: "su" },
  epinards: { l: "Épinards hachés surgelés (nature)", r: "su" },
  haricot_vert_s: { l: "Haricots verts extra-fins surgelés", r: "su" },
  myrtille: { l: "Myrtilles surgelées", r: "su" },
  framboise: { l: "Framboises surgelées", r: "su" },
  // Épicerie
  lentilles_corail: { l: "Lentilles corail", r: "ep" },
  pois_chiches: { l: "Pois chiches en conserve (égouttés)", r: "ep", p: 265, pn: "boîte 400 g" },
  haricots_blancs: { l: "Haricots blancs en conserve (égouttés)", r: "ep", p: 265, pn: "boîte 400 g" },
  lentilles_vertes: { l: "Lentilles vertes au naturel en conserve (égouttées)", r: "ep", p: 265, pn: "boîte 400 g" },
  chataigne: { l: "Châtaignes cuites sous vide (nature)", r: "ep" },
  tomate_concassee: { l: "Tomates concassées nature (sans sel ajouté)", r: "ep" },
  semoule: { l: "Semoule fine de blé (complète si possible)", r: "ep", a: ["gluten"] },
  pates_alphabet: { l: "Pâtes alphabet / étoiles", r: "ep", a: ["gluten"] },
  coquillettes: { l: "Coquillettes", r: "ep", a: ["gluten"] },
  orzo: { l: "Orzo (pâtes en forme de riz)", r: "ep", a: ["gluten"] },
  boulgour: { l: "Boulgour fin", r: "ep", a: ["gluten"] },
  riz: { l: "Riz rond", r: "ep" },
  quinoa: { l: "Quinoa", r: "ep" },
  polenta: { l: "Polenta (semoule de maïs)", r: "ep" },
  lait_coco: { l: "Lait de coco", r: "ep", u: "ml" },
  pruneaux: { l: "Pruneaux dénoyautés", r: "ep" },
  cannelle: { l: "Cannelle", r: "ep", u: "épice" },
  vanille: { l: "Gousse de vanille", r: "ep", u: "épice" },
  cumin: { l: "Cumin", r: "ep", u: "épice" },
  curcuma: { l: "Curcuma", r: "ep", u: "épice" },
  muscade: { l: "Noix de muscade", r: "ep", u: "épice" },
  ras_hanout: { l: "Ras el hanout doux", r: "ep", u: "épice" },
  tahini: { l: "Purée de sésame (tahini)", r: "ep", a: ["sesame"] },
  // Crémerie
  beurre: { l: "Beurre doux", r: "cr", a: ["lait"] },
  emmental: { l: "Emmental râpé (lait pasteurisé)", r: "cr", a: ["lait"] },
  fromage_frais: { l: "Fromage frais nature (pasteurisé)", r: "cr", a: ["lait"] },
  lait_entier: { l: "Lait entier (ou lait de croissance)", r: "cr", u: "ml", a: ["lait"] },
  oeuf: { l: "Œufs", r: "cr", u: "pièce", a: ["oeuf"] },
  // Viandes & poissons
  poulet: { l: "Blanc de poulet", r: "bp", p: 130, pn: "filet" },
  dinde: { l: "Escalope de dinde", r: "bp", p: 120, pn: "escalope" },
  veau: { l: "Escalope de veau", r: "bp", p: 120, pn: "escalope" },
  boeuf: { l: "Steak haché pur bœuf 5 %", r: "bp", p: 100, pn: "steak" },
  agneau: { l: "Agneau (gigot ou épaule dégraissée)", r: "bp" },
  lapin: { l: "Râble / cuisse de lapin désossé", r: "bp" },
  saumon: { l: "Pavé de saumon (frais ou surgelé, sans peau)", r: "bp", p: 120, pn: "pavé", a: ["poisson"] },
  truite: { l: "Filet de truite", r: "bp", p: 120, pn: "filet", a: ["poisson"] },
  sardine: { l: "Filets de sardine frais (ou surgelés)", r: "bp", a: ["poisson"] },
  maquereau: { l: "Filet de maquereau frais", r: "bp", p: 100, pn: "filet", a: ["poisson"] },
  cabillaud: { l: "Dos de cabillaud", r: "bp", p: 120, pn: "pavé", a: ["poisson"] },
  colin: { l: "Filet de colin / lieu", r: "bp", p: 120, pn: "filet", a: ["poisson"] },
  merlu: { l: "Filet de merlu", r: "bp", p: 120, pn: "filet", a: ["poisson"] },
  merlan: { l: "Filet de merlan", r: "bp", p: 100, pn: "filet", a: ["poisson"] },
  sole: { l: "Filet de sole / limande", r: "bp", p: 80, pn: "filet", a: ["poisson"] },
  // Allergènes à introduire
  puree_cacahuete: { l: "Purée de cacahuète 100 % (lisse, sans sel ni sucre)", r: "ep", a: ["arachide"], u: "pot" },
  poudre_amande: { l: "Poudre d'amande (ou de noisette)", r: "ep", a: ["fruits_coque"], u: "sachet" },
  yaourt_soja: { l: "Dessert / yaourt au soja nature", r: "cr", a: ["soja"], u: "pot" },
  // Lait & laitages (rappels)
  yaourt: { l: "Yaourts nature au lait entier (ou petits-suisses)", r: "cr", u: "pièce", a: ["lait"] },
  fromage_past: { l: "Fromage au lait pasteurisé (emmental, mimolette, tomme…)", r: "cr", a: ["lait"] },
  huile: { l: "Huile de colza + huile de noix (à alterner)", r: "ep", u: "bouteille" },
  lait_infantile: { l: "Lait infantile / de croissance (vérifier le stock ≈ 500 ml/jour)", r: "ba", u: "rappel" }
};

const SEASON_NAMES = { H: "Hiver", P: "Printemps", E: "Été", A: "Automne", T: "Toute l'année" };

/* -------------------------------------------------------------------------
   RECETTES "BASES" (légumes ± féculents) — 7 portions
   process : vapeur | vapeur_fec | mijote | custom
   hard / soft : ingrédients à cuisson longue / courte (pour la vapeur)
   ------------------------------------------------------------------------- */
const BASES = [
  // ---------- Découverte 4-6 mois (purées lisses, 1-2 légumes) ----------
  { id: "d-carotte", name: "Purée de carotte", cat: "decouverte", st: [1, 1], s: "T", proc: "vapeur",
    ing: [["carotte", 1050]], hard: ["carotte"], soft: [], tip: "Le grand classique pour démarrer : douce et sucrée, rarement refusée." },
  { id: "d-courgette", name: "Courgette & pomme de terre", cat: "decouverte", st: [1, 1], s: "PE", proc: "vapeur",
    ing: [["courgette", 700], ["pdt", 350]], hard: ["pdt"], soft: ["courgette"], tip: "Gardez la peau d'une courgette sur deux si elle est bio : plus de goût et de couleur." },
  { id: "d-haricot", name: "Haricots verts & pomme de terre", cat: "decouverte", st: [1, 1], s: "EAHP", proc: "vapeur",
    ing: [["haricot_vert_s", 650], ["pdt", 400]], hard: ["pdt"], soft: ["haricot_vert_s"], softTime: 15,
    tip: "Les haricots verts extra-fins surgelés sont parfaits toute l'année. Mixez longuement pour éliminer les fibres." },
  { id: "d-butternut", name: "Purée de butternut", cat: "decouverte", st: [1, 1], s: "AH", proc: "vapeur",
    ing: [["butternut", 1300]], hard: ["butternut"], soft: [], tip: "Coupez la courge en deux au micro-ondes (2 min) : elle s'épluche beaucoup plus facilement." },
  { id: "d-patate", name: "Purée de patate douce", cat: "decouverte", st: [1, 1], s: "T", proc: "vapeur",
    ing: [["patate_douce", 1150]], hard: ["patate_douce"], soft: [], tip: "Naturellement très onctueuse : peu d'eau de cuisson à ajouter." },
  { id: "d-panais", name: "Panais & carotte", cat: "decouverte", st: [1, 1], s: "AH", proc: "vapeur",
    ing: [["panais", 500], ["carotte", 550]], hard: ["panais", "carotte"], soft: [], tip: "Le panais apporte une saveur légèrement noisettée." },
  { id: "d-brocoli", name: "Brocoli & pomme de terre", cat: "decouverte", st: [1, 1], s: "AHP", proc: "vapeur",
    ing: [["brocoli", 600], ["pdt", 450]], hard: ["pdt"], soft: ["brocoli"], tip: "Utilisez surtout les fleurettes ; la pomme de terre adoucit le goût du chou." },
  { id: "d-pois", name: "Petits pois & carotte", cat: "decouverte", st: [1, 1], s: "T", proc: "vapeur",
    ing: [["petits_pois", 500], ["carotte", 550]], hard: ["carotte"], soft: ["petits_pois"], softTime: 12,
    tip: "Pour une texture parfaitement lisse, passez la purée au tamis (les peaux de pois restent dedans)." },
  { id: "d-potiron", name: "Purée de potiron", cat: "decouverte", st: [1, 1], s: "AH", proc: "vapeur",
    ing: [["potiron", 1300]], hard: ["potiron"], soft: [], tip: "Le potiron rend beaucoup d'eau : n'ajoutez aucun liquide au mixage." },
  { id: "d-poireau", name: "Poireau & pomme de terre", cat: "decouverte", st: [1, 1], s: "AHP", proc: "vapeur",
    ing: [["poireau", 600], ["pdt", 450]], hard: ["pdt"], soft: ["poireau"], tip: "Prenez le blanc et le vert tendre, rincez bien entre les feuilles (terre)." },
  { id: "d-choufleur", name: "Chou-fleur & pomme de terre", cat: "decouverte", st: [1, 1], s: "AH", proc: "vapeur",
    ing: [["chou_fleur", 600], ["pdt", 450]], hard: ["pdt"], soft: ["chou_fleur"], tip: "Une pincée de curcuma ou de muscade relève joliment le chou-fleur." },
  { id: "d-epinard", name: "Épinards & pomme de terre", cat: "decouverte", st: [1, 1], s: "T", proc: "vapeur",
    ing: [["epinards", 400], ["pdt", 650]], hard: ["pdt"], soft: ["epinards"], softTime: 6,
    tip: "Préparez-la fraîche puis congelez aussitôt ; une fois décongelée, ne la réchauffez qu'une seule fois." },
  { id: "d-lentille", name: "Carotte & lentilles corail", cat: "decouverte", st: [1, 1], s: "T", proc: "mijote", water: 700,
    ing: [["carotte", 800], ["lentilles_corail", 110]], tip: "Les lentilles corail cuisent vite, sans trempage, et s'intègrent sans grumeaux." },
  { id: "d-fenouil", name: "Fenouil & pomme de terre", cat: "decouverte", st: [1, 1], s: "EA", proc: "vapeur",
    ing: [["fenouil", 650], ["pdt", 400]], hard: ["pdt"], soft: ["fenouil"], tip: "Le fenouil cuit est doux et légèrement anisé ; retirez le cœur dur." },

  // ---------- Bases 6-24 mois : moitié légumes / moitié féculents ----------
  { id: "b-carotte-lentille", name: "Carotte, patate douce & lentilles corail", cat: "base", st: [1, 4], s: "T", proc: "mijote", water: 750,
    ing: [["carotte", 400], ["patate_douce", 400], ["lentilles_corail", 120], ["cumin", 1]], spice: "une pincée de cumin",
    tip: "Recette tout-en-un, idéale au Thermomix : tout cuit dans le bol." },
  { id: "b-butternut-pdt", name: "Butternut, pomme de terre & muscade", cat: "base", st: [1, 4], s: "AH", proc: "vapeur",
    ing: [["butternut", 1000], ["pdt", 450], ["muscade", 1]], hard: ["butternut", "pdt"], soft: [], spice: "une râpée de muscade",
    tip: "Douce et orange, la courge plaît presque toujours." },
  { id: "b-parmentier", name: "Poireau & pomme de terre (parmentier)", cat: "base", st: [1, 4], s: "AHP", proc: "vapeur",
    ing: [["poireau", 500], ["pdt", 650]], hard: ["pdt"], soft: ["poireau"], tip: "Le soir, allongez-la avec un peu de lait pour en faire un velouté." },
  { id: "b-brocoli", name: "Brocoli & pomme de terre", cat: "base", st: [2, 4], s: "AHP", proc: "vapeur",
    ing: [["brocoli", 550], ["pdt", 650]], hard: ["pdt"], soft: ["brocoli"], tip: "À 12-24 mois, gardez quelques petites fleurettes entières à attraper avec les doigts." },
  { id: "b-courgette-riz", name: "Courgette, riz & basilic", cat: "base", st: [2, 4], s: "PE", proc: "vapeur_fec",
    ing: [["courgette", 750], ["riz", 150], ["basilic", 1]], hard: [], soft: ["courgette"], fec: "riz", spice: "3 feuilles de basilic",
    tip: "Le riz rond rend la purée bien crémeuse." },
  { id: "b-pois-semoule", name: "Petits pois, carotte & semoule", cat: "base", st: [2, 4], s: "T", proc: "vapeur_fec",
    ing: [["petits_pois", 350], ["carotte", 400], ["semoule", 150]], hard: ["carotte"], soft: ["petits_pois"], softTime: 12, fec: "semoule",
    tip: "Une première rencontre facile avec le gluten (blé)." },
  { id: "b-haricot-persil", name: "Haricots verts, pomme de terre & persil", cat: "base", st: [2, 4], s: "EAHP", proc: "vapeur",
    ing: [["haricot_vert_s", 550], ["pdt", 650], ["persil", 1]], hard: ["pdt"], soft: ["haricot_vert_s"], softTime: 15, spice: "quelques feuilles de persil",
    tip: "En été, prenez des haricots frais ; le reste de l'année, les surgelés extra-fins." },
  { id: "b-ratatouille", name: "Ratatouille douce & semoule", cat: "base", st: [2, 4], s: "E", proc: "vapeur_fec",
    ing: [["courgette", 350], ["aubergine", 250], ["poivron", 150], ["tomate", 300], ["semoule", 150], ["basilic", 1]],
    hard: [], soft: ["courgette", "aubergine", "poivron", "tomate"], softTime: 20, fec: "semoule", spice: "quelques feuilles de basilic",
    tip: "Pelez le poivron à l'économe et ôtez les pépins des tomates pour une purée plus digeste." },
  { id: "b-panais-quinoa", name: "Panais, carotte & quinoa", cat: "base", st: [2, 4], s: "AH", proc: "vapeur_fec",
    ing: [["panais", 400], ["carotte", 400], ["quinoa", 140]], hard: ["panais", "carotte"], soft: [], fec: "quinoa",
    tip: "Rincez toujours le quinoa avant cuisson : cela enlève son amertume." },
  { id: "b-potimarron-pates", name: "Potimarron & pâtes alphabet", cat: "base", st: [2, 4], s: "AH", proc: "vapeur_fec",
    ing: [["potimarron", 1000], ["pates_alphabet", 140]], hard: ["potimarron"], soft: [], fec: "pates_alphabet",
    tip: "Le potimarron se cuisine avec la peau (bien lavé) : zéro épluchage !" },
  { id: "b-choufleur-curcuma", name: "Chou-fleur, pomme de terre & curcuma", cat: "base", st: [1, 4], s: "AH", proc: "vapeur",
    ing: [["chou_fleur", 600], ["pdt", 650], ["curcuma", 1]], hard: ["pdt"], soft: ["chou_fleur"], spice: "une pincée de curcuma",
    tip: "Le curcuma donne une jolie couleur dorée et adoucit le goût du chou." },
  { id: "b-epinard-lait", name: "Épinards & pomme de terre au lait", cat: "base", st: [2, 4], s: "T", proc: "vapeur",
    ing: [["epinards", 400], ["pdt", 750]], hard: ["pdt"], soft: ["epinards"], softTime: 6, liquid: "lait infantile",
    tip: "Mixez avec le lait habituel de bébé à la place de l'eau de cuisson." },
  { id: "b-celeri-pomme", name: "Céleri-rave, pomme & pomme de terre", cat: "base", st: [2, 4], s: "AH", proc: "vapeur",
    ing: [["celeri_rave", 500], ["pomme", 200], ["pdt", 500]], hard: ["celeri_rave", "pdt"], soft: ["pomme"],
    tip: "La pomme adoucit le céleri. Le céleri fait partie des 14 allergènes à déclaration obligatoire." },
  { id: "b-betterave", name: "Betterave, pomme de terre & cumin", cat: "base", st: [2, 4], s: "AH", proc: "vapeur",
    ing: [["betterave", 450], ["pdt", 650], ["cumin", 1]], hard: ["betterave", "pdt"], soft: [], spice: "une pincée de cumin",
    tip: "Couleur spectaculaire… et tenace : bavoir obligatoire ! Les selles peuvent être rosées, c'est normal." },
  { id: "b-fenouil-riz", name: "Fenouil, courgette & riz", cat: "base", st: [2, 4], s: "EA", proc: "vapeur_fec",
    ing: [["fenouil", 450], ["courgette", 400], ["riz", 150]], hard: ["fenouil"], soft: ["courgette"], fec: "riz",
    tip: "Recette fraîche et légère, parfaite pour les dîners d'été." },
  { id: "b-pois-chiches", name: "Carotte, pois chiches & cumin", cat: "base", st: [2, 4], s: "T", proc: "vapeur",
    ing: [["carotte", 650], ["pois_chiches", 265], ["pdt", 250], ["cumin", 1]], hard: ["carotte", "pdt"], soft: ["pois_chiches"], softTime: 10,
    spice: "une pincée de cumin", tip: "Option : ajoutez ½ c. à café de tahini au mixage pour introduire le sésame." },
  { id: "b-dahl", name: "Dahl doux : lentilles corail, potiron & coco", cat: "base", st: [2, 4], s: "AH", proc: "mijote", water: 650,
    ing: [["potiron", 700], ["lentilles_corail", 150], ["lait_coco", 100], ["curcuma", 1]], spice: "une pincée de curcuma",
    tip: "Ajoutez le lait de coco en fin de cuisson. Les légumineuses comptent comme féculent." },
  { id: "b-tomate-coquillettes", name: "Tomate, courgette & coquillettes", cat: "base", st: [2, 4], s: "E", proc: "vapeur_fec",
    ing: [["tomate", 400], ["courgette", 450], ["coquillettes", 150]], hard: [], soft: ["tomate", "courgette"], softTime: 15, fec: "coquillettes",
    tip: "Avant 8 mois, mixez les pâtes avec les légumes ; ensuite, mélangez-les simplement." },
  { id: "b-asperge", name: "Asperges vertes & pomme de terre", cat: "base", st: [2, 4], s: "P", proc: "vapeur",
    ing: [["asperge", 550], ["pdt", 650]], hard: ["pdt"], soft: ["asperge"], softTime: 12,
    tip: "Coupez le bas dur des asperges vertes (inutile de les éplucher)." },
  { id: "b-navet", name: "Navet, carotte & pomme de terre", cat: "base", st: [1, 4], s: "HP", proc: "vapeur",
    ing: [["navet", 350], ["carotte", 400], ["pdt", 450]], hard: ["carotte", "pdt", "navet"], soft: [],
    tip: "Choisissez des navets petits et fermes, moins piquants." },
  { id: "b-patate-brocoli", name: "Patate douce, brocoli & quinoa", cat: "base", st: [2, 4], s: "AHP", proc: "vapeur_fec",
    ing: [["patate_douce", 450], ["brocoli", 400], ["quinoa", 120]], hard: ["patate_douce"], soft: ["brocoli"], fec: "quinoa",
    tip: "Le duo orange-vert le plus apprécié des bébés." },
  { id: "b-courge-polenta", name: "Courge & polenta crémeuse", cat: "base", st: [2, 4], s: "AH", proc: "vapeur_fec",
    ing: [["butternut", 1100], ["polenta", 120]], hard: ["butternut"], soft: [], fec: "polenta",
    tip: "La polenta (maïs) est sans gluten : pratique pour varier les céréales." },
  { id: "b-aubergine-boulgour", name: "Aubergine, tomate & boulgour", cat: "base", st: [2, 4], s: "E", proc: "vapeur_fec",
    ing: [["aubergine", 450], ["tomate", 400], ["boulgour", 140]], hard: [], soft: ["aubergine", "tomate"], softTime: 18, fec: "boulgour",
    tip: "Épluchez l'aubergine pour une purée bien douce." },
  { id: "b-haricots-blancs", name: "Haricots blancs, carotte & tomate", cat: "base", st: [2, 4], s: "T", proc: "mijote", water: 400,
    ing: [["haricots_blancs", 265], ["carotte", 450], ["tomate_concassee", 250], ["pdt", 250]],
    tip: "Rincez bien les haricots en conserve pour retirer le sel." },
  { id: "b-jardiniere", name: "Jardinière : carotte, petits pois & pomme de terre", cat: "base", st: [2, 4], s: "T", proc: "vapeur",
    ing: [["carotte", 400], ["petits_pois", 300], ["pdt", 500]], hard: ["carotte", "pdt"], soft: ["petits_pois"], softTime: 12,
    tip: "100 % placard et congélateur : la recette de secours idéale." },
  { id: "b-poireau-riz", name: "Poireau, carotte & riz", cat: "base", st: [2, 4], s: "AHP", proc: "vapeur_fec",
    ing: [["poireau", 450], ["carotte", 400], ["riz", 150]], hard: ["carotte"], soft: ["poireau"], fec: "riz",
    tip: "Une recette très douce pour les dîners." },
  // Ajouts janvier 2027
  { id: "b-butternut-chataigne", since: NEW_2027, name: "Butternut, pomme de terre & châtaigne", cat: "base", st: [2, 4], s: "AH", proc: "vapeur",
    ing: [["butternut", 900], ["pdt", 300], ["chataigne", 160]], hard: ["butternut", "pdt"], soft: ["chataigne"], softTime: 10,
    tip: "La châtaigne est farineuse et douce : écrasez-la toujours bien, jamais entière pour un bébé." },
  { id: "b-lentilles-vertes", since: NEW_2027, name: "Lentilles vertes, carotte & poireau", cat: "base", st: [2, 4], s: "AHP", proc: "mijote", water: 400,
    ing: [["lentilles_vertes", 265], ["carotte", 450], ["poireau", 300], ["pdt", 250]],
    tip: "Rincez bien les lentilles. Un peu de fruit riche en vitamine C (kiwi, clémentine) aide à absorber leur fer." },
  { id: "b-brocoli-coquillettes", since: NEW_2027, name: "Brocoli, coquillettes & fromage frais", cat: "base", st: [3, 4], s: "AHP", proc: "vapeur_fec",
    ing: [["brocoli", 800], ["coquillettes", 150], ["fromage_frais", 60]], hard: [], soft: ["brocoli"], softTime: 15, fec: "coquillettes", spice: "le fromage frais",
    tip: "Dès 8 mois, gardez les coquillettes entières si elles s'écrasent très facilement." },
  { id: "b-celeri-carotte-riz", since: NEW_2027, name: "Céleri-rave, carotte & riz", cat: "base", st: [2, 4], s: "AH", proc: "vapeur_fec",
    ing: [["celeri_rave", 450], ["carotte", 400], ["riz", 150]], hard: ["celeri_rave", "carotte"], soft: [], fec: "riz",
    tip: "La carotte adoucit nettement le goût du céleri." },
  { id: "b-patate-pois-chiches", since: NEW_2027, name: "Patate douce, pois chiches & coco", cat: "base", st: [2, 4], s: "AH", proc: "mijote", water: 400,
    ing: [["patate_douce", 700], ["pois_chiches", 265], ["lait_coco", 100], ["curcuma", 1]], spice: "une pincée de curcuma",
    tip: "Retirez un maximum de peaux de pois chiches en les frottant : la texture est bien plus agréable." },
  { id: "b-choufleur-boulgour", since: NEW_2027, name: "Chou-fleur, carotte & boulgour", cat: "base", st: [2, 4], s: "AH", proc: "vapeur_fec",
    ing: [["chou_fleur", 550], ["carotte", 350], ["boulgour", 140]], hard: ["carotte"], soft: ["chou_fleur"], fec: "boulgour",
    tip: "Le boulgour fin garde un petit grain : parfait pour passer aux textures écrasées." },
  { id: "b-betterave-quinoa", since: NEW_2027, name: "Betterave, carotte & quinoa", cat: "base", st: [2, 4], s: "AH", proc: "vapeur_fec",
    ing: [["betterave", 400], ["carotte", 400], ["quinoa", 140]], hard: ["betterave", "carotte"], soft: [], fec: "quinoa",
    tip: "Coupez la betterave plus petit que la carotte : elle cuit moins vite." },
  { id: "b-butternut-epinard", since: NEW_2027, name: "Butternut, épinards & pâtes étoiles", cat: "base", st: [2, 4], s: "AH", proc: "vapeur_fec",
    ing: [["butternut", 850], ["epinards", 250], ["pates_alphabet", 140]], hard: ["butternut"], soft: ["epinards"], softTime: 6, fec: "pates_alphabet",
    tip: "La douceur de la courge fait passer l'épinard en toute discrétion." },
  { id: "b-courgette-menthe", since: NEW_2027, name: "Courgette, petits pois, menthe & riz", cat: "base", st: [2, 4], s: "PE", proc: "vapeur_fec",
    ing: [["courgette", 500], ["petits_pois", 300], ["riz", 150], ["menthe", 1]], hard: [], soft: ["courgette", "petits_pois"], softTime: 12, fec: "riz", spice: "2 feuilles de menthe",
    tip: "Très fraîche : une petite feuille de menthe suffit pour une première fois." },
  { id: "b-carotte-polenta", since: NEW_2027, name: "Carotte, fenouil & polenta", cat: "base", st: [2, 4], s: "PEA", proc: "vapeur_fec",
    ing: [["carotte", 500], ["fenouil", 400], ["polenta", 120]], hard: ["carotte", "fenouil"], soft: [], fec: "polenta",
    tip: "Refroidie, elle se découpe en bâtonnets à prendre avec les doigts." },
  { id: "b-tomate-haricots", since: NEW_2027, name: "Tomate, courgette & haricots blancs", cat: "base", st: [2, 4], s: "E", proc: "vapeur",
    ing: [["tomate", 400], ["courgette", 450], ["haricots_blancs", 265]], hard: [], soft: ["tomate", "courgette", "haricots_blancs"], softTime: 15,
    tip: "Pelez et épépinez les tomates pour une texture plus douce." },

  // ---------- Plats 12-24 mois (morceaux, plats « comme les grands ») ----------
  { id: "f-gratin-choufleur", name: "Gratin de chou-fleur & pommes de terre", cat: "plat", st: [4, 4], s: "AH", proc: "custom", ref: 220,
    ing: [["chou_fleur", 700], ["pdt", 800], ["lait_entier", 250], ["emmental", 70], ["beurre", 10], ["muscade", 1]], time: 55,
    steps: {
      casserole: ["Coupez le chou-fleur en petites fleurettes et les pommes de terre en dés de 1,5 cm.", "Cuisez-les à la vapeur 15 min (ou à l'eau non salée).", "Mettez-les dans une sauteuse avec le lait, la muscade et la moitié du fromage ; laissez épaissir 5 min à feu doux en remuant.", "Ajoutez le reste du fromage hors du feu, laissez tiédir, coupez les plus gros morceaux selon l'âge."],
      four: ["Préchauffez le four à 190 °C.", "Coupez le chou-fleur en petites fleurettes et les pommes de terre en dés de 1,5 cm ; précuisez-les 10 min à la vapeur ou au micro-ondes (couvert, 8 min).", "Beurrez un plat, étalez les légumes, versez le lait mélangé à la muscade, parsemez d'emmental.", "Enfournez 30 min jusqu'à ce que le dessus soit doré et les légumes fondants.", "Laissez tiédir, découpez en 7 parts égales."],
      thermomix: ["Mettez 500 g d'eau dans le bol. Pommes de terre en dés dans le panier, fleurettes dans le Varoma : 20 min/Varoma/vitesse 1.", "Videz le bol. Mettez le lait, la muscade et 40 g d'emmental : 5 min/90 °C/vitesse 2.", "Versez légumes + sauce dans un plat beurré, parsemez du reste d'emmental et faites gratiner 10 min sous le gril (ou servez tel quel)."]
    }, tip: "Coupez en 7 parts avant de congeler : elles se réchauffent au four ou au micro-ondes." },
  { id: "f-coquillettes", name: "Coquillettes aux petits légumes & emmental", cat: "plat", st: [4, 4], s: "PE", proc: "custom", ref: 220,
    ing: [["coquillettes", 220], ["courgette", 350], ["carotte", 300], ["petits_pois", 200], ["emmental", 50]], time: 30,
    steps: {
      casserole: ["Coupez carottes et courgettes en petits dés (5 mm).", "Cuisez les carottes 10 min à l'eau non salée, ajoutez petits pois et courgettes 8 min.", "Dans une autre casserole, cuisez les coquillettes (temps du paquet + 2 min).", "Mélangez pâtes, légumes égouttés et emmental ; ajoutez un peu d'eau de cuisson pour lier."],
      four: ["Préchauffez à 200 °C. Étalez carottes et courgettes en petits dés sur une plaque avec 3 c. à soupe d'eau, couvrez, 25 min.", "Pendant ce temps, cuisez coquillettes et petits pois à la casserole.", "Mélangez le tout avec l'emmental."],
      thermomix: ["Hachez carottes et courgettes 3 s/vitesse 4. Réservez.", "Mettez 1,2 L d'eau dans le bol : 10 min/100 °C/vitesse 1.", "Ajoutez coquillettes, légumes hachés et petits pois : temps du paquet + 2 min/100 °C/sens inverse/vitesse mijotage.", "Égouttez dans le panier en gardant un peu d'eau, mélangez avec l'emmental."]
    }, tip: "Les pâtes un peu trop cuites se congèlent mieux et restent tendres pour bébé." },
  { id: "f-risotto", name: "Risotto crémeux au potiron", cat: "plat", st: [4, 4], s: "AH", proc: "custom", ref: 220,
    ing: [["riz", 250], ["potiron", 700], ["beurre", 15], ["emmental", 40]], time: 35,
    steps: {
      casserole: ["Coupez le potiron en petits dés.", "Faites revenir le riz 2 min dans le beurre, ajoutez le potiron.", "Mouillez avec 1 L d'eau chaude en plusieurs fois, en remuant, 20-22 min jusqu'à ce que le riz soit bien tendre.", "Hors du feu, ajoutez l'emmental."],
      four: ["Préchauffez à 180 °C. Dans une cocotte, mélangez riz, dés de potiron, beurre et 900 ml d'eau bouillante.", "Couvrez, enfournez 35 min.", "Remuez avec l'emmental, ajoutez un peu d'eau chaude si besoin."],
      thermomix: ["Mettez le beurre et le riz dans le bol : 2 min/100 °C/sens inverse/vitesse 1.", "Ajoutez le potiron en dés et 850 g d'eau : 20 min/100 °C/sens inverse/vitesse 1, gobelet retiré, panier posé sur le couvercle.", "Ajoutez l'emmental, mélangez 30 s/sens inverse/vitesse 1, laissez reposer 5 min."]
    }, tip: "Ajoutez une cuillère d'eau chaude au réchauffage : le risotto épaissit en refroidissant." },
  { id: "f-couscous", name: "Couscous doux aux légumes & pois chiches", cat: "plat", st: [4, 4], s: "APE", proc: "custom", ref: 220,
    ing: [["semoule", 220], ["carotte", 350], ["courgette", 350], ["navet", 200], ["pois_chiches", 265], ["ras_hanout", 1]], time: 35,
    steps: {
      casserole: ["Coupez carottes, navets et courgettes en petits dés.", "Couvrez carottes et navets d'eau non salée avec une pincée de ras el hanout, 15 min ; ajoutez courgettes et pois chiches 10 min.", "Versez la semoule dans un saladier, couvrez de 300 ml de bouillon de cuisson bouillant, couvrez 5 min et égrainez.", "Mélangez semoule et légumes avec un peu de bouillon."],
      four: ["Préchauffez à 200 °C. Légumes en dés + pois chiches + ras el hanout + 10 cl d'eau dans un plat couvert, 35 min.", "Préparez la semoule à l'eau bouillante (même volume), 5 min à couvert.", "Mélangez."],
      thermomix: ["Mettez 800 g d'eau et le ras el hanout dans le bol. Carottes et navets dans le panier, courgettes et pois chiches dans le Varoma : 25 min/Varoma/vitesse 1.", "Versez 300 g de bouillon bouillant sur la semoule dans un saladier, couvrez 5 min, égrainez.", "Mélangez avec les légumes coupés en petits morceaux."]
    }, tip: "Ras el hanout doux uniquement (sans piment)." },
  { id: "f-hachis-vege", name: "Hachis doux patate douce & lentilles", cat: "plat", st: [4, 4], s: "AH", proc: "custom", ref: 220,
    ing: [["patate_douce", 800], ["lentilles_corail", 160], ["carotte", 350], ["emmental", 40]], time: 45,
    steps: {
      casserole: ["Cuisez lentilles et carottes en dés dans 600 ml d'eau, 20 min, jusqu'à absorption.", "Cuisez la patate douce en dés 20 min à la vapeur, écrasez-la à la fourchette.", "Dans 7 ramequins ou un plat : couche lentilles-carottes, couche d'écrasé, emmental."],
      four: ["Préparez les deux couches comme à la casserole (ou faites cuire la patate douce entière 45 min à 200 °C).", "Montez le hachis, parsemez d'emmental, 15 min à 200 °C."],
      thermomix: ["Mettez lentilles, carottes en dés et 550 g d'eau dans le bol, patate douce en cubes dans le Varoma : 25 min/Varoma/sens inverse/vitesse 1.", "Écrasez la patate douce à la fourchette.", "Montez en couches avec l'emmental."]
    }, tip: "Montez-le directement dans des petits ramequins individuels allant au four." },
  { id: "f-tian", name: "Tian de légumes & quinoa", cat: "plat", st: [4, 4], s: "E", proc: "custom", ref: 220,
    ing: [["courgette", 450], ["aubergine", 300], ["tomate", 450], ["quinoa", 180]], time: 55,
    steps: {
      casserole: ["Coupez les légumes en petits dés, faites-les compoter 25 min à couvert avec un filet d'huile et 5 cl d'eau.", "Cuisez le quinoa rincé dans 2 volumes d'eau, 15 min.", "Mélangez."],
      four: ["Préchauffez à 180 °C. Coupez les légumes en fines rondelles, alternez-les debout dans un plat.", "Arrosez d'un filet d'huile et 5 cl d'eau, couvrez d'alu, 40 min puis 10 min à découvert.", "Servez avec le quinoa cuit (15 min dans 2 volumes d'eau), coupez en petits morceaux."],
      thermomix: ["Mettez 1 L d'eau dans le bol, le quinoa rincé dans le panier, les légumes en dés dans le Varoma : 25 min/Varoma/vitesse 1.", "Mélangez légumes et quinoa avec un filet d'huile."]
    }, tip: "En rondelles, les légumes deviennent de super « finger foods »." },
  { id: "f-orzo", name: "Orzo aux petits pois, épinards & fromage frais", cat: "plat", st: [4, 4], s: "T", proc: "custom", ref: 220,
    ing: [["orzo", 230], ["petits_pois", 300], ["epinards", 300], ["fromage_frais", 70]], time: 25,
    steps: {
      casserole: ["Cuisez l'orzo dans un grand volume d'eau non salée (temps du paquet + 2 min), ajoutez petits pois et épinards les 8 dernières minutes.", "Égouttez en gardant un peu d'eau, mélangez avec le fromage frais."],
      four: ["Préchauffez à 180 °C. Dans un plat : orzo, petits pois, épinards, 650 ml d'eau bouillante.", "Couvrez, 25 min. Mélangez au fromage frais."],
      thermomix: ["Mettez 1,2 L d'eau dans le bol : 10 min/100 °C/vitesse 1.", "Ajoutez l'orzo, les petits pois et les épinards : temps du paquet + 2 min/100 °C/sens inverse/vitesse mijotage.", "Égouttez, mélangez avec le fromage frais."]
    }, tip: "Façon « risotto de pâtes » : très facile à manger à la cuillère." },
  { id: "f-polenta", name: "Polenta crémeuse & légumes rôtis", cat: "plat", st: [4, 4], s: "AH", proc: "custom", ref: 220,
    ing: [["polenta", 180], ["butternut", 600], ["carotte", 350], ["lait_entier", 300], ["beurre", 15]], time: 45,
    steps: {
      casserole: ["Coupez courge et carottes en petits dés, cuisez 20 min à la vapeur.", "Portez 400 ml d'eau + 300 ml de lait à frémissement, versez la polenta en pluie, remuez 5-8 min.", "Ajoutez le beurre, puis les légumes."],
      four: ["Préchauffez à 200 °C. Légumes en dés sur plaque, 3 c. à soupe d'eau, couvert, 35 min.", "Préparez la polenta à la casserole (comme ci-contre).", "Mélangez ou servez côte à côte."],
      thermomix: ["Mettez 500 g d'eau dans le bol, légumes en dés dans le Varoma : 25 min/Varoma/vitesse 1. Réservez.", "Videz le bol. Mettez 400 g d'eau, 300 g de lait : 8 min/100 °C/vitesse 1.", "Ajoutez la polenta par l'orifice : 6 min/90 °C/sens inverse/vitesse 2. Ajoutez le beurre et les légumes."]
    }, tip: "Elle se tient en refroidissant : découpez-la en bâtonnets pour manger avec les doigts." },
  { id: "f-ecrase-brocoli", name: "Écrasé de pommes de terre, brocoli & fromage", cat: "plat", st: [4, 4], s: "AHP", proc: "custom", ref: 220,
    ing: [["pdt", 900], ["brocoli", 550], ["emmental", 50], ["beurre", 10]], time: 30,
    steps: {
      casserole: ["Cuisez les pommes de terre en dés 20 min à la vapeur, ajoutez les petites fleurettes de brocoli pour les 10 dernières minutes.", "Écrasez grossièrement à la fourchette avec le beurre et l'emmental."],
      four: ["Préchauffez à 200 °C. Dés de pommes de terre et fleurettes sur plaque, 4 c. à soupe d'eau, couvert d'alu, 35 min.", "Écrasez avec beurre et emmental."],
      thermomix: ["Mettez 500 g d'eau dans le bol. Pommes de terre dans le panier, brocoli dans le Varoma : 25 min/Varoma/vitesse 1.", "Videz le bol, mettez tout avec beurre et emmental : 5 s/sens inverse/vitesse 3 (pour garder des morceaux)."]
    }, tip: "Gardez quelques fleurettes entières pour qu'il s'entraîne à mâcher." },
  { id: "f-riz-legumes", name: "Riz pilaf aux petits légumes", cat: "plat", st: [4, 4], s: "PE", proc: "custom", ref: 220,
    ing: [["riz", 250], ["carotte", 350], ["courgette", 350], ["petits_pois", 200]], time: 30,
    steps: {
      casserole: ["Coupez carottes et courgettes en petits dés.", "Dans une casserole, mettez riz, carottes et 750 ml d'eau ; couvrez, 12 min à feu doux.", "Ajoutez courgettes et petits pois, poursuivez 10 min jusqu'à absorption."],
      four: ["Préchauffez à 180 °C. Dans une cocotte : riz, légumes en dés, petits pois, 750 ml d'eau bouillante.", "Couvrez, 35 min."],
      thermomix: ["Mettez 1 L d'eau dans le bol. Riz dans le panier, légumes en petits dés dans le Varoma : 22 min/Varoma/vitesse 4.", "Mélangez le riz et les légumes."]
    }, tip: "Ajoutez un filet d'huile de colza au moment de servir." }
];

/* -------------------------------------------------------------------------
   COMPOTES — 7 portions de 100 g, sans sucre ajouté
   ------------------------------------------------------------------------- */
const COMPOTES = [
  { id: "c-pomme-cannelle", name: "Pomme & cannelle", s: "T", ing: [["pomme", 1050], ["cannelle", 1]], spice: "une pincée de cannelle" },
  { id: "c-poire-vanille", name: "Poire & vanille", s: "AHP", ing: [["poire", 1050], ["vanille", 1]], spice: "½ gousse de vanille fendue" },
  { id: "c-pomme-poire", name: "Pomme & poire", s: "AHP", ing: [["pomme", 550], ["poire", 550]] },
  { id: "c-pomme-banane", name: "Pomme & banane", s: "T", ing: [["pomme", 700], ["banane", 360]], note: "Ajoutez la banane 5 min avant la fin." },
  { id: "c-pomme-coing", name: "Pomme & coing", s: "A", ing: [["pomme", 750], ["coing", 350]], note: "Le coing est très dur : coupez-le en petits morceaux, il cuit plus longtemps." },
  { id: "c-abricot", name: "Abricot & banane", s: "E", ing: [["abricot", 900], ["banane", 120]], note: "La banane adoucit l'acidité de l'abricot." },
  { id: "c-peche", name: "Pêche & nectarine", s: "E", ing: [["peche", 550], ["nectarine", 550]], note: "Pelez-les facilement après 30 s dans l'eau bouillante." },
  { id: "c-pomme-fraise", name: "Pomme & fraise", s: "PE", ing: [["pomme", 650], ["fraise", 400]] },
  { id: "c-prune", name: "Prune & pomme", s: "EA", ing: [["prune", 650], ["pomme", 450]] },
  { id: "c-myrtille", name: "Pomme & myrtille", s: "T", ing: [["pomme", 800], ["myrtille", 250]] },
  { id: "c-kiwi", name: "Pomme & kiwi", s: "H", ing: [["pomme", 750], ["kiwi", 320]], note: "Ajoutez le kiwi en fin de cuisson (2 min) pour garder sa vitamine C." },
  { id: "c-mangue", name: "Mangue, banane & pomme", s: "T", ing: [["mangue", 400], ["banane", 360], ["pomme", 350]], note: "Mangue et banane bien mûres : presque pas besoin de cuisson." },
  { id: "c-poire-clem", name: "Poire & clémentine", s: "H", ing: [["poire", 850], ["clementine", 210]], note: "Utilisez uniquement les quartiers pelés, sans les pépins." },
  { id: "c-figue", name: "Pomme & figue", s: "A", ing: [["pomme", 650], ["figue", 400]] },
  { id: "c-pruneau", name: "Pomme & pruneaux", s: "T", ing: [["pomme", 1000], ["pruneaux", 80]], note: "Idéale en cas de petite constipation." },
  // Ajouts janvier 2027
  { id: "c-pomme-orange", since: NEW_2027, name: "Pomme & orange", s: "H", ing: [["pomme", 850], ["orange", 300]], note: "Pelez l'orange à vif et retirez toutes les peaux et les pépins." },
  { id: "c-poire-myrtille", since: NEW_2027, name: "Poire & myrtille", s: "AHP", ing: [["poire", 850], ["myrtille", 220]] },
  { id: "c-pomme-framboise", since: NEW_2027, name: "Pomme & framboise", s: "T", ing: [["pomme", 800], ["framboise", 280]], note: "Passez au tamis si les petits grains gênent bébé." },
  { id: "c-poire-banane", since: NEW_2027, name: "Poire, banane & cannelle", s: "AHP", ing: [["poire", 750], ["banane", 360], ["cannelle", 1]], spice: "une pincée de cannelle", note: "Ajoutez la banane 5 min avant la fin." },
  { id: "c-pomme-carotte", since: NEW_2027, name: "Pomme, carotte & vanille", s: "AHP", ing: [["pomme", 800], ["carotte", 300], ["vanille", 1]], spice: "½ gousse de vanille fendue", note: "Coupez la carotte en très petits dés et prolongez la cuisson de 5 à 10 min : elle doit être fondante." }
];

/* -------------------------------------------------------------------------
   PLATEAUX PROTÉINES — 1 session = 6 portions congelées + 1 œuf frais
   gras : poisson gras (1×/sem) ; maigre : poisson maigre (1×/sem)
   v1, v2 : viandes (2 portions chacune)
   ------------------------------------------------------------------------- */
const TRAYS = [
  { id: "t1", gras: "saumon", maigre: "cabillaud", v1: "poulet", v2: "boeuf" },
  { id: "t2", gras: "sardine", maigre: "colin", v1: "dinde", v2: "veau" },
  { id: "t3", gras: "truite", maigre: "merlu", v1: "poulet", v2: "agneau" },
  { id: "t4", gras: "maquereau", maigre: "sole", v1: "dinde", v2: "boeuf" },
  { id: "t5", gras: "saumon", maigre: "merlan", v1: "poulet", v2: "veau" },
  { id: "t6", gras: "truite", maigre: "cabillaud", v1: "lapin", v2: "boeuf" },
  { id: "t7", gras: "sardine", maigre: "colin", v1: "poulet", v2: "veau" },
  { id: "t8", gras: "maquereau", maigre: "merlu", v1: "dinde", v2: "agneau" },
  { id: "t9", since: NEW_2027, gras: "truite", maigre: "colin", v1: "dinde", v2: "boeuf" },
  { id: "t10", since: NEW_2027, gras: "saumon", maigre: "sole", v1: "lapin", v2: "veau" }
];

/* -------------------------------------------------------------------------
   À ATTRAPER AVEC LES DOIGTS — en option le midi dès l'étape 8-12 mois
   ------------------------------------------------------------------------- */
const DOIGTS = [
  { n: "bâtonnets de carotte très fondants", s: "T", how: "Bâtonnets de la taille d'un doigt, 20 min à la vapeur." },
  { n: "fleurettes de brocoli", s: "AHP", how: "10-12 min à la vapeur ; la tige sert de manche." },
  { n: "bâtonnets de patate douce", s: "AH", how: "Au four couvert, 25 min à 200 °C, avec un filet d'huile." },
  { n: "bâtonnets de butternut", s: "AH", how: "15 min à la vapeur ou 25 min au four couvert." },
  { n: "fleurettes de chou-fleur", s: "AH", how: "12-15 min à la vapeur." },
  { n: "poire très mûre", s: "AH", how: "En lamelles épaisses, pelée, sans pépins. Si elle est ferme, 3 min à la vapeur." },
  { n: "bâtonnets de panais", s: "AH", how: "15-20 min à la vapeur ; retirez le cœur s'il est fibreux." },
  { n: "banane mûre", s: "T", how: "Coupée en trois dans la longueur, jamais en rondelles." },
  { n: "torsades bien cuites", s: "T", a: ["gluten"], how: "Temps du paquet + 3 min, sans sel, puis un filet d'huile." },
  { n: "haricots verts très fondants", s: "T", how: "15-18 min à la vapeur, sans fils, coupés en deux." },
  { n: "bâtonnets de polenta", s: "T", how: "Polenta épaisse refroidie puis coupée en bâtonnets moelleux." },
  { n: "bâtonnets de courgette", s: "PE", how: "8-10 min à la vapeur." },
  { n: "pêche très mûre", s: "E", how: "Pelée, en quartiers fondants." }
];
const PROT_SHORT = {
  saumon: "saumon", truite: "truite", sardine: "sardine", maquereau: "maquereau", cabillaud: "cabillaud",
  colin: "colin", merlu: "merlu", merlan: "merlan", sole: "sole", poulet: "poulet", dinde: "dinde",
  veau: "veau", boeuf: "bœuf", agneau: "agneau", lapin: "lapin", oeuf: "œuf"
};

/* Fruits frais écrasés (semaine de lancement, pas de cuisson) */
const FRESH_FRUITS = { H: ["banane", "poire", "banane"], P: ["banane", "poire", "banane"], E: ["peche", "banane", "abricot"], A: ["poire", "banane", "poire"] };

/* -------------------------------------------------------------------------
   ALLERGÈNES
   ------------------------------------------------------------------------- */
const ALLERGENS = [
  { k: "lait", l: "Lait (protéines de lait de vache)", e: "🥛", how: "Déjà présent dans la plupart des laits infantiles. À partir de 6 mois : yaourt nature, fromage blanc, puis fromage au lait pasteurisé." },
  { k: "oeuf", l: "Œuf", e: "🥚", how: "Toujours bien cuit (œuf dur). Commencez par une pointe de couteau puis ¼ d'œuf écrasé dans la purée, blanc et jaune." },
  { k: "arachide", l: "Arachide (cacahuète)", e: "🥜", how: "½ c. à café de purée de cacahuète 100 % lisse, diluée dans la compote ou la purée. Jamais de cacahuètes entières (risque d'étouffement)." },
  { k: "fruits_coque", l: "Fruits à coque (amande, noisette, noix…)", e: "🌰", how: "1 c. à café de poudre d'amande ou de noisette dans la compote, ou une purée d'amande lisse. Jamais entiers avant 5 ans." },
  { k: "gluten", l: "Blé / gluten", e: "🌾", how: "Semoule fine, pâtes alphabet, boulgour, pain trempé. Inutile d'attendre : dès 4–6 mois en petite quantité." },
  { k: "poisson", l: "Poisson", e: "🐟", how: "Bien cuit, sans arêtes, mixé. 2 fois par semaine (1 gras + 1 maigre), frais ou surgelé, jamais pané ni fumé." },
  { k: "sesame", l: "Sésame", e: "⚪", how: "½ c. à café de purée de sésame (tahini) dans une purée de légumes ou de pois chiches." },
  { k: "soja", l: "Soja", e: "🫘", how: "1 c. à soupe de dessert au soja nature dans la compote, ou un peu de tofu soyeux mixé." },
  { k: "crustaces", l: "Crustacés", e: "🦐", how: "Plutôt après 1 an : crevettes crues surgelées, bien cuites et mixées. Évitez les crevettes cuites vendues décortiquées au rayon frais." },
  { k: "mollusques", l: "Mollusques", e: "🦪", how: "Rarement proposés avant 3 ans ; si oui, bien cuits et hachés." },
  { k: "celeri", l: "Céleri", e: "🥬", how: "Céleri-rave cuit dans une purée (voir la recette « Céleri-rave, pomme & pomme de terre »)." },
  { k: "moutarde", l: "Moutarde", e: "🟡", how: "Après 1 an, une pointe dans une vinaigrette douce." },
  { k: "lupin", l: "Lupin", e: "🌼", how: "Présent dans certaines farines ; pas besoin de l'introduire spécifiquement." },
  { k: "sulfites", l: "Sulfites", e: "🍇", how: "Surtout dans les fruits secs traités : choisissez-les non soufrés." }
];

/* Allergènes « oubliés » que l'appli fait tourner chaque semaine (petite touche au goûter) */
const ALLERGEN_TOUCHES = {
  arachide: { item: "puree_cacahuete", txt: "+ ½ c. à café de purée de cacahuète 100 % dans la compote" },
  fruits_coque: { item: "poudre_amande", txt: "+ 1 c. à café de poudre d'amande dans la compote" },
  sesame: { item: "tahini", txt: "+ ½ c. à café de purée de sésame dans la purée" },
  soja: { item: "yaourt_soja", txt: "+ 1 c. à soupe de dessert au soja nature dans la compote" }
};
