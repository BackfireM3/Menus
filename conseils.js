/* Conseils pratiques — rédigés à partir des repères de Santé publique France (2021),
   de l'Anses et de mpedia (AFPA). Ces repères ne remplacent pas l'avis du pédiatre. */

/* Repères mois par mois, affichés dans l'onglet Menus */
const MOIS = {
  4: ["Quelques cuillères de purée lisse le midi, sans objectif de quantité.", "Le lait reste l'aliment principal."],
  5: ["Un nouveau goût tous les jours ou presque : légumes, puis fruits.", "Les allergènes se proposent dès maintenant, bien cuits ou en poudre, en petite quantité."],
  6: ["Purée du midi avec un féculent et 10 g de viande, poisson ou œuf.", "Épaississez peu à peu : moins d'eau au mixage."],
  7: ["Vous pouvez déjà écraser une partie de la purée à la fourchette au lieu de tout mixer.", "Laissez bébé toucher un aliment très fondant qui s'écrase entre deux doigts."],
  8: ["Purées moulinées ou écrasées, avec de petits grumeaux fondants.", "Morceaux très mous proposés à part, à prendre avec les doigts.", "Un laitage nature peut s'ajouter au goûter."],
  9: ["De plus en plus de morceaux fondants, servis à côté de la purée plutôt que mélangés dedans.", "Des légumes plus typés (poireau, brocoli, chou) peuvent revenir souvent au menu."],
  10: ["Pâtes, riz et légumes simplement écrasés ou en petits dés très tendres.", "Donnez-lui sa propre cuillère, même s'il en met partout."],
  11: ["Le repas ressemble au vôtre, sans sel et coupé petit.", "Gardez environ 500 ml de lait par jour."],
  12: ["Portions de protéines à 20 g par jour.", "Lait de croissance ou lait entier : demandez conseil à votre médecin.", "Le miel devient possible après 1 an révolu, en petite quantité."],
  15: ["Il mange presque comme vous : petits morceaux, plats complets.", "Quatre repas par jour, sans grignotage entre les deux."],
  18: ["Un refus de certains aliments est fréquent : reproposez sans forcer.", "Laissez-le participer : laver un légume, choisir entre deux plats."]
};

const CONSEILS = [
  {
    id: "reperes", icon: "📏", title: "Les repères par âge en un coup d'œil",
    html: `
<div class="table-wrap"><table class="ref">
<thead><tr><th></th><th>4–6 mois</th><th>6–8 mois</th><th>8–12 mois</th><th>12–24 mois</th></tr></thead>
<tbody>
<tr><th>Lait</th><td>Aliment principal : maternel ou 1er âge</td><td>≈ 500 ml/j de lait 2e âge (ou maternel)</td><td>≈ 500 ml/j + 1 laitage</td><td>≈ 500 ml/j de lait de croissance ou entier</td></tr>
<tr><th>Purée / plat</th><td>Quelques cuillères → ≈ 120 g</td><td>≈ 150 g (½ légumes, ½ féculents)</td><td>≈ 150–180 g</td><td>≈ 200–240 g</td></tr>
<tr><th>Viande, poisson, œuf</th><td>Petites quantités (≈ 5 g)</td><td>10 g/j = 2 c. à café ou ¼ d'œuf</td><td>10 g/j</td><td>20 g/j = 4 c. à café ou ⅓–½ œuf</td></tr>
<tr><th>Matière grasse</th><td colspan="4">1 c. à café d'huile (colza, noix, olive) ou 1 noisette de beurre <b>dans chaque purée maison</b>, ajoutée au moment de servir</td></tr>
<tr><th>Fruits</th><td>Compote, jusqu'à 100 g</td><td colspan="2">Compote ou fruit très mûr écrasé, ≈ 100 g</td><td>Fruit frais en morceaux ou compote</td></tr>
<tr><th>Texture</th><td>Lisse</td><td>Lisse → épaisse</td><td>Moulinée, écrasée, petits morceaux fondants</td><td>Petits morceaux</td></tr>
</tbody></table></div>
<p class="muted">Ce sont des repères, pas des objectifs : un bébé sait réguler sa faim. S'il ferme la bouche ou détourne la tête, le repas est fini.</p>`
  },
  {
    id: "debut", icon: "🌱", title: "Quand et comment démarrer",
    html: `
<ul>
<li><b>Jamais avant 4 mois révolus, idéalement avant 6 mois révolus.</b> Parlez-en avec votre pédiatre pour choisir le bon moment.</li>
<li>Signes que bébé est prêt : il tient bien sa tête, s'intéresse à ce que vous mangez, ouvre la bouche quand la cuillère approche.</li>
<li><b>Tous les groupes d'aliments peuvent être proposés dès le début</b>, dans l'ordre que vous voulez, y compris les allergènes (œuf, arachide, blé, poisson…). Retarder ne protège pas des allergies, au contraire.</li>
<li>Pour l'allaitement : continuez à la demande, la diversification complète le lait, elle ne le remplace pas.</li>
<li>Commencez au repas du midi, avec 2-3 cuillères à café, puis augmentez selon son appétit. Donnez le lait après ou avant selon ce qui marche le mieux pour vous.</li>
<li>Un nouvel aliment boudé n'est pas un échec : il faut souvent <b>8 à 10 présentations</b> pour qu'un goût soit accepté. Re-proposez-le sans insister quelques jours plus tard.</li>
</ul>`
  },
  {
    id: "eviter", icon: "⛔", title: "À éviter ou à limiter",
    html: `
<ul>
<li><b>Miel avant 1 an</b> (risque de botulisme infantile), même dans une recette.</li>
<li><b>Sel</b> : aucun ajout avant 1 an, très peu ensuite. Les herbes et épices douces (cumin, cannelle, curcuma, muscade, basilic…) sont, elles, les bienvenues.</li>
<li><b>Sucre ajouté</b>, biscuits, jus de fruits, sirops : inutiles. <b>La seule boisson, c'est l'eau.</b></li>
<li><b>Boissons végétales</b> (« laits » d'amande, d'avoine, de riz, de soja…) : non adaptées pour remplacer le lait infantile avant 1 an, et à éviter comme boisson principale ensuite.</li>
<li><b>Lait cru et fromages au lait cru</b> (sauf fromages à pâte pressée cuite type comté), <b>œuf cru ou mal cuit, viande ou poisson crus ou peu cuits, poissons fumés, crevettes cuites décortiquées du rayon frais</b> : risque infectieux (listeria, salmonelle…). Tout doit être bien cuit à cœur.</li>
<li><b>Poissons prédateurs</b> (espadon, marlin, requin, siki, lamproie) : à éviter avant 3 ans ; thon, lotte, bar, dorade : à limiter. Préférez saumon, sardine, maquereau, truite, cabillaud, colin, merlu, sole.</li>
<li><b>Charcuterie</b> (sauf jambon blanc découenné, après 1 an et ponctuellement), plats tout prêts pour adultes, fritures.</li>
<li>Produits allégés ou « light » : bébé a besoin de matières grasses pour son cerveau.</li>
</ul>`
  },
  {
    id: "etouffement", icon: "🫁", title: "Prévenir les fausses routes",
    html: `
<ul>
<li>Toujours <b>assis bien droit</b>, jamais en marchant, en jouant ou dans la voiture, et toujours sous surveillance.</li>
<li><b>Jamais entiers avant 5 ans</b> : cacahuètes, noix, amandes, noisettes. Utilisez-les en poudre ou en purée lisse.</li>
<li>Coupez <b>en quatre dans la longueur</b> : raisins, tomates cerises, myrtilles géantes, olives. Les saucisses en bâtonnets fins, jamais en rondelles.</li>
<li>Évitez : pop-corn, bonbons durs, morceaux de pomme crue avant que bébé sache mâcher (râpez-la ou cuisez-la), carottes crues en rondelles.</li>
<li>Un bon morceau pour bébé <b>s'écrase entre le pouce et l'index</b>.</li>
<li>Les haut-le-cœur sont normaux pendant l'apprentissage des morceaux (réflexe protecteur) : restez calme. Formez-vous aux gestes de premiers secours pédiatriques.</li>
</ul>`
  },
  {
    id: "saison", icon: "🌿", title: "Calendrier des fruits et légumes de saison",
    html: `
<p>Les produits de saison sont plus mûrs, plus goûteux (un atout pour faire accepter les légumes) et souvent moins chers. Réglez votre préférence dans <a href="#reglages">Réglages</a> : l'appli choisit alors les recettes en fonction.</p>
<div class="table-wrap"><table class="ref">
<thead><tr><th></th><th>Légumes</th><th>Fruits</th></tr></thead>
<tbody>
<tr><th>Hiver<br><small>déc.–févr.</small></th><td>carotte, poireau, panais, céleri-rave, chou-fleur, brocoli, betterave, navet, courges (butternut, potiron), endive, épinard</td><td>pomme, poire, kiwi, clémentine, orange</td></tr>
<tr><th>Printemps<br><small>mars–mai</small></th><td>asperge, épinard, petits pois, navet nouveau, carotte nouvelle, poireau, radis, artichaut ; courgette dès fin mai</td><td>pomme, poire (stock), fraise dès mai, rhubarbe</td></tr>
<tr><th>Été<br><small>juin–août</small></th><td>courgette, tomate, aubergine, poivron, haricot vert, fenouil, concombre, petits pois (juin)</td><td>abricot, pêche, nectarine, melon, prune, fraise, framboise, myrtille, cerise</td></tr>
<tr><th>Automne<br><small>sept.–nov.</small></th><td>potimarron, butternut, potiron, brocoli, chou-fleur, panais, fenouil, poireau, patate douce, épinard</td><td>pomme, poire, coing, raisin (coupé en 4), figue, prune (sept.)</td></tr>
<tr><th>Toute l'année</th><td>pomme de terre, carotte, oignon ; surgelés nature (petits pois, haricots verts, épinards)</td><td>banane, mangue (importées)</td></tr>
</tbody></table></div>
<p class="muted small">Hors saison, les légumes surgelés nature sont une excellente alternative : cueillis et surgelés à maturité, ils gardent leurs vitamines.</p>`
  },
  {
    id: "batch", icon: "🧊", title: "Batch cooking & congélation",
    html: `
<ul>
<li><b>Une session = 7 portions.</b> Cuisinez le week-end, répartissez aussitôt dans des bacs à glaçons en silicone (cubes de 30 g environ) ou des pots de 150 ml, puis congelez dès que c'est tiède (moins de 2 h à température ambiante).</li>
<li><b>Congelez séparément</b> les purées (légumes + féculents) et les protéines (petits cubes de 10 ou 20 g) : vous combinez ensuite à volonté, ce qui multiplie les menus différents.</li>
<li><b>Étiquetez tout</b> : nom + date + code semaine (ex. « S50-A »). L'appli vous donne le code de chaque préparation.</li>
<li>Une fois les cubes durs, transférez-les dans des sacs congélation : les bacs sont libérés pour la session suivante.</li>
<li><b>N'ajoutez pas l'huile avant de congeler</b> : ajoutez-la au moment de servir (les oméga-3 de l'huile de colza ou de noix sont fragiles à la chaleur).</li>
<li><b>Décongélation</b> : la veille au soir, passez les portions du lendemain au réfrigérateur (l'appli vous le rappelle chaque jour). En dépannage : micro-ondes en mode décongélation ou bain-marie.</li>
<li><b>Réchauffage</b> : à cœur, en mélangeant bien (le micro-ondes crée des points très chauds), puis laissez tiédir. Testez toujours sur l'intérieur du poignet.</li>
<li><b>On ne recongèle jamais</b> une portion décongelée, et on jette les restes de l'assiette de bébé (la salive contamine le reste).</li>
<li>Les portions décongelées se gardent au plus 24 h au réfrigérateur.</li>
</ul>`
  },
  {
    id: "materiel", icon: "🧰", title: "Le matériel qui simplifie la vie",
    html: `
<ul>
<li>2 à 4 bacs à glaçons en silicone avec couvercle (idéalement des modèles « purée bébé » de 7 à 14 alvéoles).</li>
<li>Petits pots en verre de 150–200 ml allant au congélateur, et quelques mini-pots de 30 ml pour les protéines.</li>
<li>Sacs congélation zippés + feutre indélébile ou ruban de masquage pour étiqueter.</li>
<li>Un mixeur plongeant (ou le Thermomix) et un cuit-vapeur / panier vapeur.</li>
<li>Une balance de cuisine précise au gramme pour les portions de protéines au début.</li>
</ul>`
  },
  {
    id: "thermomix", icon: "⚙️", title: "Astuces Thermomix, four et casserole",
    html: `
<ul>
<li><b>Thermomix</b> : 500 g d'eau dans le bol suffisent pour 25 min de Varoma. Légumes durs dans le panier, légumes tendres dans le Varoma. Gardez l'eau de cuisson pour ajuster la texture.</li>
<li>Pour une purée parfaitement lisse au Thermomix, augmentez la vitesse <b>progressivement de 5 à 10</b> (1 min). Pour une texture moulinée : 10-15 s vitesse 5. Pour des morceaux : quelques secondes en sens inverse vitesse 3-4.</li>
<li>Ne dépassez pas le repère maximal (2,2 L) avec les liquides chauds, et posez le gobelet ou le panier sur le couvercle pendant le mixage chaud.</li>
<li><b>Four</b> : cuire les légumes <b>couverts</b> (papier aluminium ou cuisson) avec un fond d'eau évite qu'ils sèchent ; découvrez 10 min à la fin pour plus de goût (12-24 mois).</li>
<li>Le four permet de cuire 2 préparations en même temps (plaque de légumes + papillotes de protéines à 180-190 °C).</li>
<li><b>Casserole</b> : préférez la cuisson vapeur à la cuisson à l'eau (moins de vitamines perdues). Si vous cuisez à l'eau, utilisez-en peu et gardez-la pour mixer.</li>
<li><b>Cuisinez en parallèle</b> : Thermomix pour une purée, four pour la deuxième et les protéines, casserole pour la compote. Une session complète tient en ≈ 1 h 15.</li>
</ul>`
  },
  {
    id: "equilibre", icon: "⚖️", title: "Bien composer les repas",
    html: `
<ul>
<li><b>Une seule portion de viande, poisson ou œuf par jour</b>, le midi de préférence. Le soir : légumes + féculents + produit laitier.</li>
<li><b>Poisson 2 fois par semaine</b> : 1 poisson gras (saumon, sardine, maquereau, truite) + 1 maigre (cabillaud, colin, merlu, sole). Pas plus.</li>
<li>Variez les viandes : volaille, bœuf, veau, agneau, lapin. Retirez le gras et la peau.</li>
<li><b>Légumes secs</b> (lentilles, pois chiches, haricots) dès le début de la diversification : ils comptent comme féculents. Bien cuits et mixés.</li>
<li>Privilégiez les féculents <b>complets</b> de temps en temps (semoule complète, pâtes semi-complètes) et tous les légumes, frais ou surgelés nature.</li>
<li><b>Matière grasse à chaque purée maison</b> : alternez huile de colza et huile de noix (oméga-3), parfois olive ou une noisette de beurre.</li>
<li>Bio ou circuits courts quand c'est possible, surtout pour les fruits et légumes consommés avec la peau.</li>
<li>Les surgelés nature (petits pois, haricots verts, épinards, poissons) sont aussi nutritifs que le frais et vous font gagner beaucoup de temps.</li>
</ul>`
  },
  {
    id: "lait", icon: "🍼", title: "Le lait : combien, lequel",
    html: `
<ul>
<li>Avant 1 an : lait maternel ou <b>préparations infantiles</b> (1er âge jusqu'à 4-6 mois, puis 2e âge). Le lait de vache « classique » n'est pas adapté.</li>
<li>De 6 mois à 3 ans : environ <b>500 ml de lait par jour</b>, en plus des laitages et du fromage (jusqu'à 800 ml d'équivalents laitiers en tout).</li>
<li>De 1 à 3 ans : lait de croissance ou lait de vache entier (pas demi-écrémé).</li>
<li>Un yaourt ne remplace pas un biberon : il le complète.</li>
</ul>`
  },
  {
    id: "dme", icon: "✋", title: "Morceaux & DME (manger avec les doigts)",
    html: `
<ul>
<li>Passez progressivement aux textures : lisse → épaisse → moulinée → écrasée → petits morceaux fondants. N'attendez pas trop : la fenêtre 8-10 mois est idéale pour apprendre à mâcher.</li>
<li>Proposez des <b>bâtonnets fondants de la taille d'un doigt</b> : patate douce rôtie, courgette vapeur, fleurettes de brocoli, polenta refroidie, pâtes cuites, banane, poire bien mûre.</li>
<li>Laissez-le toucher, écraser, s'en mettre partout : c'est ainsi qu'il apprend. Un tablier et une bâche sous la chaise font des miracles.</li>
<li>Le bon test : l'aliment <b>s'écrase facilement entre deux doigts</b>. Bébé est assis bien droit, et un adulte reste à côté.</li>
<li>Servez les morceaux <b>à côté de la purée</b>, pas cachés dedans. À partir de l'étape 8–12 mois, l'appli propose une idée trois midis par semaine.</li>
<li>Asseyez-le avec vous à table dès que possible : il apprend en vous imitant.</li>
</ul>`
  },
  {
    id: "allergies", icon: "🚨", title: "Réactions : quand s'inquiéter",
    html: `
<ul>
<li>Introduisez un allergène <b>un jour où bébé est en forme</b>, plutôt le matin ou le midi, à la maison, pour pouvoir l'observer.</li>
<li>Signes possibles (souvent dans les 2 heures) : plaques rouges, gonflement des lèvres ou des paupières, vomissements répétés.</li>
<li><b>Appelez le 15 (ou le 112) sans attendre</b> en cas de gêne respiratoire, toux soudaine, voix rauque, malaise, pâleur ou somnolence inhabituelle.</li>
<li>En cas de réaction légère, arrêtez l'aliment et parlez-en à votre médecin avant de le reproposer. Notez-le dans l'onglet Allergènes (l'aliment sera retiré des menus).</li>
<li>Si bébé a un eczéma sévère ou une allergie déjà connue, demandez l'avis du médecin avant d'introduire les allergènes majeurs.</li>
<li>Une fois un allergène toléré, <b>gardez-le au menu régulièrement</b> (1 à 2 fois par semaine) : l'exposition régulière entretient la tolérance. L'appli intègre une « touche allergène » au goûter.</li>
</ul>`
  },
  {
    id: "hygiene", icon: "🧼", title: "Hygiène en cuisine",
    html: `
<ul>
<li>Lavez-vous les mains, lavez soigneusement fruits et légumes, utilisez une planche différente pour la viande crue.</li>
<li>Cuisez viande et volaille <b>à cœur</b> (plus de rose), le bœuf haché aussi. Retirez minutieusement les arêtes du poisson (passez le doigt sur le filet).</li>
<li>Refroidissez vite les préparations (étalées dans un plat, ou bacs posés dans un évier d'eau froide), puis congelez.</li>
<li>Un petit pot entamé à la cuillère de bébé ne se garde pas : servez la portion dans un bol.</li>
</ul>`
  },
  {
    id: "sources", icon: "📚", title: "Sources",
    html: `
<ul class="sources">
<li><a href="https://www.mangerbouger.fr/manger-mieux/a-tout-age-et-a-chaque-etape-de-la-vie/les-recommandations-alimentaires-pour-les-enfants-de-0-a-3-ans" target="_blank" rel="noopener">Manger Bouger (Santé publique France) – recommandations 0-3 ans</a></li>
<li><a href="https://www.mangerbouger.fr/site/content/show/2253/file/1011-Spf_fiches%20memo%20diversification.pdf" target="_blank" rel="noopener">Fiches mémo diversification – Santé publique France</a></li>
<li><a href="https://www.sante.fr/commencer-la-diversification" target="_blank" rel="noopener">Sante.fr / mpedia – commencer la diversification</a></li>
<li><a href="https://www.sante.fr/6-12-mois-poursuite-de-la-diversification-alimentaire" target="_blank" rel="noopener">Sante.fr / mpedia – 6 à 12 mois</a></li>
<li><a href="https://www.sante.fr/1-et-3-ans-besoins-nutritionnels-de-mon-enfant-0" target="_blank" rel="noopener">Sante.fr / mpedia – 1 à 3 ans</a></li>
<li><a href="https://www.anses.fr/fr/content/pas-de-miel-les-enfants-de-moins-dun-an" target="_blank" rel="noopener">Anses – pas de miel avant 1 an</a></li>
<li><a href="https://www.anses.fr/fr/article/manger-du-poisson-pourquoi-comment" target="_blank" rel="noopener">Anses – manger du poisson</a></li>
</ul>
<p class="muted">Cette application est un outil d'organisation. Elle ne remplace pas l'avis de votre pédiatre ou de votre médecin, en particulier en cas d'allergie, de prématurité ou de problème de croissance.</p>`
  }
];
