/* ============================================================
   CYTHEREA — CAMPAGNE SUR LA CARTE
   Ce que la carte de la page Système montre quand on choisit un moment.
   Fichier PUBLIC : seulement ce que les joueurs peuvent déjà lire.

   Deux lignes se superposent et ne se mélangent pas :
   - monde    : le récit, qui avance sans les joueurs ;
   - batailles: les parties jouées. Elles ne sont PAS ici, elles viennent
     de CHRONO_PARTS (script.js). On ajoute ici leur relevé (forces, pertes).

   controle : état à la FIN du moment. Une clé absente = Imperium.
     f     : factions présentes (id de FACTIONS, ou 'imperium')
     mode  : 'tenu' (défaut), 'emprise' (présence sans prise), 'ravage'
     null  : personne
     Règle : le sort d'un LIEU suit les batailles, celui d'un MONDE suit le récit.
   releves : { a1p1:{ forces:{krieg:{pts:500,liste:['…']}}, pertes:{krieg:314} } }
     Une valeur absente s'affiche « Pas encore consigné ».
   ============================================================ */
/* ------------------------------------------------------------
   ÉTAT DES FORCES : ce que la carte montre par défaut, sans choisir d'acte.
   Rien de réservé au maître de campagne : ni vulnérabilités, ni soupçons.
   modeles : fiche commune d'un hologramme (holo/<id>.json) : n type, t taille, eq équipement
   lieux   : c  = effectif « militaires et administratifs » du recensement
             ab = ligne courte sur la carte
             t  = ce qui n'a pas d'image
             u  = unités    { m modèle, n nom, q nombre (null = inconnu), un unité, d détail }
             fl = vaisseaux { m, n, q, noms, d, civ:1 pour un civil }
   systemes: st = ligne courte sur la carte, etat = 'menace' | 'tendu',
             dep = son lien avec Cytherea, im = ce que la guerre y change
   flux    : échanges. de / a = clés de système ; tout passe par Anselm's Reach
   ------------------------------------------------------------ */
const FORCES={
  modeles:{
    garde:{n:"Soldat de la Garde",t:"1,80 m",eq:["Fusil laser","Gilet pare-éclats","Trois chargeurs, une gourde"]},
    krieg:{n:"Fantassin de Krieg",t:"1,80 m",eq:["Fusil laser long, baïonnette","Masque respiratoire relié au bloc filtrant","Capote et sac de tranchée"]},
    arbitre:{n:"Arbites en tenue de répression",t:"1,85 m",eq:["Bouclier de répression","Masse à choc","Cuirasse complète"]},
    mineur:{n:"Milicien de fond",t:"1,75 m",eq:["Foreuse de fond, à bout portant","Pic de taille","Masque à poussière, bouteilles d'air"]},
    cavalier:{n:"Milicien monté",t:"2,70 m",eq:["Lance à fanion","Fusil laser dans la fonte","Cheval des steppes, élevé pour les troupeaux"]},
    skitarii:{n:"Fusilier Skitarii",t:"1,90 m",eq:["Fusil galvanique","Jambes augmétiques","Antennes de liaison avec les prêtres"]},
    gardien:{n:"Gardien de pénitencier",t:"2,10 m",eq:["Fusil à pompe","Perche à lanterne","Parka doublée, lunettes à neige"]},
    pelerin:{n:"Gardien de procession",t:"2,20 m",eq:["Bâton de procession","Encensoir","Aucune arme à feu"]},
    douane:{n:"Fusilier en scaphandre",t:"1,80 m",eq:["Fusil à pompe","Scaphandre scellé","Deux heures d'air"]},
    parade:{n:"Garde d'apparat",t:"2,10 m",eq:["Sabre","Shako à plumet","Uniforme de cérémonie"]},
    ombre:{n:"Silhouette non identifiée",t:"Taille estimée",eq:["Aucun relevé exploitable"]},
    augure:{n:"Techno-augure",t:"2,05 m",eq:["Bras mécaniques","Servo-crâne d'écoute","Tablette de relevés"]},
    char:{n:"Char de ligne",t:"4,20 m",eq:["Canon long en tourelle","Deux canons de flanc","Équipage de cinq hommes"]},
    servitor:{n:"Servitor de combat",t:"1,90 m",eq:["Canon rotatif greffé à l'épaule","Pince de levage","Chaudière dorsale, aucune volonté propre"]},
    fulgurant:{n:"Prêtre fulgurant",t:"2,60 m",eq:["Bâton à décharge","Bobines dorsales","Circuits gravés dans la chair"]},
    automate:{n:"Automate de guerre",t:"3,60 m",eq:["Poings-pilons","Canon léger sur le toit","Reliquaire scellé dans le torse"]},
    arpenteur:{n:"Arpenteur à six pattes",t:"3,60 m",eq:["Canon à arc","Cercle de relevé","Deux servants"]},
    teclaireur:{n:"Titan éclaireur",t:"16 m",eq:["Deux canons de hanche","Beffroi et cloches","Équipage de cinq hommes et leurs servitors"]},
    tbataille:{n:"Titan de bataille",t:"29 m",eq:["Canon à cinq tubes","Roue tranchante","Un princeps, ses moderati, une chapelle"]},
    tsiege:{n:"Titan de siège",t:"53 m",eq:["Obusier logé dans le torse","Un rempart à chaque bras","Plus de deux cents hommes à bord"]},
    blinde:{n:"Transport de troupes",t:"4 m",eq:["Vingt hommes sous la nef","Deux canons légers sur le toit","Pont-levis à l'arrière"]},
    rupture:{n:"Char de rupture",t:"8,50 m",eq:["Deux tubes lourds en tourelle haute","Une seconde tourelle à l'avant","Équipage de onze hommes, un prêtre"]},
    chasseur:{n:"Chasseur de chars",t:"3,40 m",eq:["Canon long dans l'axe, sans tourelle","Blindage incliné","Équipage de quatre hommes"]},
    obusier:{n:"Obusier automoteur",t:"4,50 m",eq:["Tube court de gros calibre","Bêches d'ancrage, potence à obus","Six servants"]},
    marcheur:{n:"Marcheur de reconnaissance",t:"5,30 m",eq:["Canon léger de flanc","Projecteur","Un seul homme dans la cabine"]},
    semi:{n:"Semi-chenillé",t:"3,10 m",eq:["Chaudière à prométhéum","Seize hommes ou trois tonnes","Bâche sur arceaux"]},
    porteur:{n:"Porteur atmosphérique",t:"6,40 m",eq:["Quatre nacelles orientables","Quarante hommes ou un char","Deux canons de proue"]},
    artillerie:{n:"Canon de siège",t:"2,60 m",eq:["Canon de siège","Bouclier de pièce","Neuf servants par pièce"]},
    macro:{n:"Macro-canon",t:"16 m",eq:["Deux tubes jumelés","Tourelle scellée dans la roche","Tir jusqu'à l'orbite haute"]},
    fregate:{n:"Frégate d'escorte",t:"1,6 km",eq:["Équipage : environ 26 000","Batteries d'escorte"]},
    destroyer:{n:"Destroyer lance-torpilles",t:"1,5 km",eq:["Équipage : environ 15 000","Tubes lance-torpilles à la proue"]},
    transport:{n:"Transport lourd",t:"2 km",eq:["Équipage : environ 8 000","Cales pour un corps d'armée"]},
    croiseur:{n:"Croiseur léger",t:"4,5 km",eq:["Équipage : environ 65 000","Lances de proue, batteries de flanc"]},
    cotre:{n:"Cotre armé",t:"820 m",eq:["Équipage : environ 3 400","Canons de flanc, grappins d'abordage"]},
    yacht:{n:"Yacht armé",t:"610 m",eq:["Équipage : environ 1 200","Salons d'apparat, batteries dissimulées"]},
    barge:{n:"Barge de charge",t:"1,9 km",eq:["Équipage : environ 700","Douze bennes suspendues"]},
    moniteur:{n:"Plateforme d'armes",t:"2,4 km",eq:["Équipage : 2 300","Pièce lourde jumelée en tourelle","Aucun moteur Warp"]}
  },
  lieux:{
    "cytherea-prime":{c:180e6,ab:"~21,4 M soldats",
      u:[{m:"garde",n:"Garde planétaire de Cytherea Prime",q:21400000,un:"hommes, en 162 régiments",d:"Elle tient les portes entre les strates de la ruche et les usines qui paient la dîme. Un soldat sur vingt a servi hors de la planète."},
         {m:"char",n:"Colonnes blindées",q:9600,un:"chars",d:"Elles gardent les grandes artères au pied des flèches. Plus bas, les strates sont trop étroites pour un char."},
         {m:"blinde",n:"Transports de la Garde",q:22800,un:"transports",d:"Ils déplacent les escouades d'une flèche à l'autre, sous le smog. Chacun emporte vingt hommes."},
         {m:"marcheur",n:"Marcheurs de patrouille",q:6400,un:"marcheurs",d:"Ils patrouillent dans les strates moyennes, là où les chars ne passent pas. Plus bas, la Garde ne descend plus."},
         {m:"arbitre",n:"Adeptus Arbites",q:48200,un:"Arbites",d:"Ils appliquent la loi de l'Imperium, pas celle du Conseil Système. Leur Precinct-Fortress rend compte au tribunal de Solace."},
         {m:"ombre",n:"La Garde Cytheréenne",q:null,un:"Effectif inconnu",d:"Des Custodes, qui ont pris l'autorité militaire sur tout le système. Le Conseil ne connaît ni leur nombre, ni leurs ordres."}]},
    "cytherea-minor":{c:12e6,ab:"~3 M servants, macro-canons",
      u:[{m:"macro",n:"Batteries de macro-canons",q:1140,un:"pièces",d:"Elles couvrent l'approche de Cytherea Prime et de Voidhold. C'est la première ligne de défense de la capitale."},
         {m:"garde",n:"Servants et artilleurs",q:3050000,un:"hommes et femmes",d:"Ils servent les batteries et les monte-charges d'obus. Sur Minor, on naît artilleur ou voidsman."},
         {m:"augure",n:"Stations d'écoute orbitale",q:62,un:"stations",d:"Elles surveillent les deux seuils warp et comptent ce qui entre. Depuis la Cicatrix, le trafic a chuté de sept dixièmes."}]},
    "voidhold":{c:90e3,ab:"Escadre de Picket",t:["Trois cales sèches, seul chantier de coques neuves du sous-secteur"],
      u:[{m:"douane",n:"Fusiliers de bord",q:11800,un:"fusiliers",d:"Ils gardent les quais, les sas et les trois cales sèches. Voidhold est le seul chantier du sous-secteur à construire du neuf : on n'y entre pas sans laissez-passer."},
         {m:"porteur",n:"Porteurs de Voidhold",q:84,un:"porteurs",d:"Ils font la navette entre la station et Cytherea Prime : relèves, munitions, blessés."}],
      fl:[{m:"fregate",n:"Frégate Sword",q:1,noms:["Trône de Fer-Blanc"],d:"La troisième frégate de l'Escadre de Picket, au carénage. Elle relèvera l'une des deux autres au Seuil de l'Aquila."},
          {m:"transport",n:"Transport de l'Escadre",q:1,noms:["Masalis"],d:"Il ravitaille les deux seuils en vivres, en obus et en équipages. Il porte le nom du monde qui nourrit le système."},
          {m:"moniteur",n:"Moniteurs de défense",q:4,d:"Des coques de guerre sans moteur Warp, construites sur place. Elles défendent la station et la planète."},
          {m:"cotre",n:"Patrouilleurs du système",q:12,d:"Ils escortent les barges de grain et de minerai entre les planètes. Ils dépendent du Conseil Système, pas de la Marine."}]},
    "seuil-aquila":{ab:"Balise gardée",
      u:[{m:"douane",n:"Détachement de la balise",q:900,un:"hommes",d:"Ils entretiennent la balise astropathique qui guide les vaisseaux à la sortie du Warp. Ils sont relevés tous les huit mois."}],
      fl:[{m:"fregate",n:"Frégates Sword",q:2,noms:["Flèche Primaire","Saint Vhalen"],d:"Elles contrôlent tout ce qui entre légalement dans le système. Les frégates de l'Escadre portent le nom des hauts lieux de Cytherea."}]},
    "seuil-ashkar":{ab:"Tenu par la garnison",
      fl:[{m:"moniteur",n:"Plateforme de surveillance",q:1,noms:["Station Secundus"],d:"Elle garde l'entrée militaire du système, tous feux éteints. Ce seuil ne figure pas sur les cartes civiles."},
          {m:"destroyer",n:"Destroyers Cobra",q:2,noms:["Lacrima","Cendre-Basse"],d:"Ils attendent dans l'ombre de la plateforme, torpilles chargées. Ils chassent par deux, et portent le nom de deux lunes du système."}]},
    "ceinture-kharvos":{ab:"Une patrouille par an",t:["Aucune garnison. L'Escadre de Picket passe une semaine par an, avec la même trajectoire"]},
    "solferrum":{c:3e6,ab:"~640 000 miliciens",
      u:[{m:"mineur",n:"Milice minière",q:640000,un:"miliciens",d:"Des mineurs armés, de service une semaine sur neuf. Le chiffre date d'avant l'attaque des Gueules."},
         {m:"semi",n:"Convois de fond",q:3100,un:"véhicules",d:"Ils descendent les équipes le long des spirales des Gueules, jusqu'aux fronts de taille. Ils remontent les blessés."}],
      fl:[{m:"barge",n:"Barges à minerai",q:14,civ:1,d:"Elles portent le minerai à Vulkanis Rho et aux forges de Draev Kolt. Sans lui, le sous-secteur cesse de s'armer."}]},
    "masalis":{c:9e6,ab:"~2,2 M miliciens",
      u:[{m:"cavalier",n:"Milice montée",q:310000,un:"cavaliers",d:"Des bergers en armes. Ils suivent les troupeaux dans la steppe et gardent les pistes du grain."},
         {m:"garde",n:"Milice à pied",q:1900000,un:"miliciens",d:"Elle n'a jamais combattu d'ennemi extérieur. En trois siècles, elle a réprimé quatorze émeutes de la faim."},
         {m:"semi",n:"Escorte du grain",q:5200,un:"véhicules",d:"Ils accompagnent les récoltes jusqu'aux quais d'embarquement. Depuis la hausse des quotas, aucun convoi ne roule sans eux."},
         {m:"augure",n:"Augures orbitaux",q:96,un:"satellites",d:"Ils suivent les troupeaux et mesurent les récoltes depuis l'orbite. L'Administratum calcule la dîme sur leurs relevés."}],
      fl:[{m:"barge",n:"Barges à grain",q:9,civ:1,d:"Elles nourrissent d'abord le système de Cytherea, puis comblent le déficit de Hesper."}]},
    "vulkanis-rho":{c:60e6,ab:"~6,8 M gardes",
      u:[{m:"garde",n:"Gardes des districts",q:6800000,un:"gardes",d:"Chaque Overseer recrute et paie les siens. Ils protègent ses usines contre l'émeute, et contre les districts rivaux."},
         {m:"char",n:"Chars en attente de livraison",q:14300,un:"chars",d:"Sortis d'usine et alignés sous la fumée, sans équipage. Ils attendent un transport pour Solace ou Bastion Ashkar."},
         {m:"rupture",n:"Chars-cathédrales de Rho",q:9,un:"chars",d:"Neuf chars de rupture en chantier. Il faut un an pour en finir un, avec des alliages coulés sur Cendre-Basse."}],
      fl:[{m:"barge",n:"Navettes-cargo lourdes",q:5,civ:1,d:"Elles montent les pièces de coque aux cales sèches de Voidhold. Un décollage toutes les onze minutes."}]},
    "occludus-rha":{c:4e5,ab:"~38 000 Skitarii",t:["Choralis Cytherea : cent quarante Astropathes, sous double surveillance"],
      u:[{m:"skitarii",n:"Skitarii d'Occludus Rha",q:38400,un:"Skitarii",d:"Ils gardent les tours-temples et leurs archives. Une de leurs cohortes escortait l'expédition de la Plaine de Verre."},
         {m:"augure",n:"Prêtres-augures",q:21600,un:"prêtres",d:"Ils interrogent, indexent et préservent les archives du système. Le silence est leur règle liturgique."},
         {m:"servitor",n:"Servitors de garde",q:96000,un:"servitors",d:"Des corps asservis qui font la ronde autour des tours-temples, jour et nuit. Ils ne savent pas ce qu'ils gardent."},
         {m:"automate",n:"Automates des archives",q:212,un:"automates",d:"Un automate devant chaque salle scellée. Il ne s'écarte que sur ordre du Magos Dominus."},
         {m:"arpenteur",n:"Arpenteurs du plateau",q:130,un:"arpenteurs",d:"Ils inspectent les lignes qui relient les tours-temples. Leurs six pattes tiennent dans un vent qui renverse les véhicules."}]},
    "ossiana":{c:2e6,ab:"~420 000 gardiens",
      u:[{m:"pelerin",n:"Gardiens du pèlerinage",q:420000,un:"gardiens",d:"Ils encadrent les pèlerins sur les escaliers de la Cathédrale-Montagne. Le Decree Passive interdit à l'Ecclesiarchie d'avoir des soldats : ils portent des bâtons."}]},
    "naogeth":{ab:"Accès interdit",t:["Aucune force autorisée : Décret d'Interdiction Lachrymae"]},
    "bastion-ashkar":{c:132e3,ab:"132 000 soldats, 88e de Krieg",
      u:[{m:"krieg",n:"La 88e de Krieg",q:46000,un:"hommes",d:"Débarquée par le Seuil Ashkar, après sept mois d'attente à Anselm's Reach. Kessler a fait creuser dès le premier jour."},
         {m:"artillerie",n:"Artillerie de siège de la 88e",q:620,un:"pièces",d:"Les canons qui ouvrent la brèche avant l'assaut. Kessler les a fait débarquer avant les vivres."},
         {m:"semi",n:"Convois de la 88e",q:1100,un:"véhicules",d:"Ils montent les obus aux batteries et le bois aux tranchées."},
         {m:"garde",n:"Infanterie d'Ashkar",q:112000,un:"hommes",d:"Le régiment permanent, renouvelé tous les vingt ans par des recrues de Cytherea Prime et de Vulkanis Rho. Aucun de ses hommes n'a combattu."},
         {m:"artillerie",n:"Artillerie d'Ashkar",q:1450,un:"pièces, 14 000 servants",d:"Elle s'exerce sur les champs de tir de la Redoute, dégagés sur trente kilomètres."},
         {m:"char",n:"Blindés d'Ashkar",q:896,un:"chars",d:"Le gros des chars de la garnison. Avec les chasseurs et les chars de rupture, ils occupent six mille hommes."},
         {m:"chasseur",n:"Chasseurs d'Ashkar",q:260,un:"chars",d:"Ils couvrent les abords de la Redoute depuis des fosses de tir bétonnées."},
         {m:"rupture",n:"Chars de rupture d'Ashkar",q:24,un:"chars",d:"La réserve de la garnison, gardée pour une percée ennemie. Ils sont entretenus chaque semaine et n'ont jamais servi."},
         {m:"blinde",n:"Transports d'Ashkar",q:2600,un:"transports",d:"De quoi déplacer la moitié de l'infanterie en une fois. L'autre moitié tiendrait la Redoute."}],
      fl:[{m:"transport",n:"Transports de la 88e",q:2,noms:["Expiation","Dette de Krieg"],d:"Ils ont amené la 88e et restent en orbite, sans escorte et sans ordre de départ. Krieg nomme ses coques d'après la rébellion qu'elle expie."}]},
    "redoute-ashkar":{ab:"Siège de deux ans",t:["Champs de tir sur trente kilomètres, munitions pour un siège de deux ans"],
      u:[{m:"macro",n:"Batteries de la Redoute",q:1380,un:"pièces fixes",d:"Elles défendent la forteresse contre un débarquement. Polies chaque semaine depuis cinq cent septante ans, elles n'ont jamais tiré."}]},
    "echos-shard":{ab:"61 techno-augures",
      u:[{m:"augure",n:"Station de la Faille",q:61,un:"techno-augures",d:"Ils étudient l'acoustique de la Faille d'Écho depuis deux cent trente ans. Occludus Rha n'a pas répondu à leur dernier rapport."}]},
    "champ-tarn":{ab:"Aucune garnison",t:["Équipes de récupération, par saison"]},
    "frostmark-carcer":{c:2e5,ab:"200 000 gardiens",t:["Station de veille en orbite, siège administratif"],
      u:[{m:"gardien",n:"Gardiens de Frostmark",q:188000,un:"gardiens",d:"Ils tiennent les complexes chauffés et distribuent les vivres. Il n'y a pas de murs : dehors, le froid suffit."},
         {m:"gardien",n:"Rabatteurs",q:12000,un:"hommes",d:"Ils pistent dans la neige les condamnés qui s'échappent. À moins soixante, ils ont quelques heures pour les retrouver."},
         {m:"marcheur",n:"Marcheurs de crête",q:340,un:"marcheurs",d:"Ils relient les complexes pendant les tempêtes, quand plus rien d'autre ne circule. Leur projecteur guide les relèves."}]},

    "w-vharn-solace":{c:118e6,ab:"~6,3 M soldats",
      u:[{m:"garde",n:"Garde planétaire de Solace",q:6300000,un:"hommes, en 48 régiments",d:"Levée pour intervenir dans tout le sous-secteur. Depuis que le trafic s'est effondré, elle garde les entrepôts de la dîme."},
         {m:"parade",n:"Garde des palais administratifs",q:28000,un:"gardes",d:"Elle garde les palais du Gouverneur et ouvre les audiences de Lord Corvusk."},
         {m:"arbitre",n:"Arbites du tribunal",q:22400,un:"Arbites",d:"La plus haute cour de Cythonis. Une affaire de Cytherea met un à deux mois pour y arriver."},
         {m:"blinde",n:"Transports de Solace",q:9800,un:"transports",d:"Leurs pièces venaient du reste du secteur. La route est coupée, et un sur trois roule encore."},
         {m:"porteur",n:"Porteurs de la dîme",q:640,un:"porteurs",d:"Conçus pour monter la dîme en orbite. Depuis neuf ans, aucun vaisseau du secteur ne vient la prendre."}],
      fl:[{m:"croiseur",n:"Croiseur léger Dauntless",q:1,noms:["Autorité de Cythonis"],d:"Le seul croiseur de la Marine dans le sous-secteur. Sa coque attend des plaques que seul Voidhold peut fabriquer."},
          {m:"fregate",n:"Frégates Sword",q:3,noms:["Aquilarum","Messis","Ferrique"],d:"L'escorte du croiseur. Chacune porte le nom de la route warp dont elle a la garde."},
          {m:"transport",n:"Transports de la dîme",q:4,d:"Chargés pour le Secteur Vharnaal l'année où la Cicatrix s'est ouverte. Ils sont restés en orbite, cales scellées."},
          {m:"moniteur",n:"Moniteurs de Solace",q:2,d:"Sans moteur Warp. Ils défendent l'orbite de la capitale."},
          {m:"cotre",n:"Patrouilleurs de la Garde",q:5,d:"Ils contrôlent les arrivées et font la police de l'orbite."}]},
    "w-draev-kolt":{c:74e6,ab:"~214 000 Skitarii, 11 Titans",
      u:[{m:"skitarii",n:"Maniples de Draev Kolt",q:214000,un:"Skitarii",d:"L'armée du Fabricator Locum. La moitié garde les mines, y compris celles qui sont épuisées."},
         {m:"servitor",n:"Servitors de la forge",q:380000,un:"servitors",d:"Ils travaillent aux fours et combattent quand la forge est menacée. Ce sont d'anciens condamnés."},
         {m:"fulgurant",n:"Prêtres fulgurants",q:4200,un:"prêtres",d:"Ils entretiennent les réacteurs et portent leur décharge au combat. Chaque manufactorum a les siens."},
         {m:"automate",n:"Automates de Draev Kolt",q:640,un:"automates",d:"Ils gardent les coulées les plus précieuses. Chacun obéit à un seul prêtre."},
         {m:"arpenteur",n:"Arpenteurs des filons",q:900,un:"arpenteurs",d:"Ils sondent les anciennes galeries à la recherche de minerai. Les filons de Draev Kolt se tarissent."},
         {m:"teclaireur",n:"Éclaireurs de la Legio Vharnalis",q:7,un:"Titans",d:"Des Titans légers, qui consomment peu. Ce sont les seuls que la forge peut encore faire marcher tous ensemble."},
         {m:"tbataille",n:"Titans de la Legio Vharnalis",q:3,un:"Titans",noms:["Honor Vharnalis","Ferrum Obscuri","Custos Cythonis"],d:"Ils portent le nom de ce qu'ils défendent : le Secteur, le Segmentum, le sous-secteur. La forge n'a plus de quoi en alimenter qu'un sur trois."},
         {m:"tsiege",n:"Doyen de la Legio",q:1,un:"Titan",noms:["Porta Cythonis"],d:"« La Porte de Cythonis » avance jusqu'aux murailles derrière ses deux remparts. Il est trop lourd pour les réserves de la forge, et n'a pas marché depuis un siècle."},
         {m:"char",n:"Parc blindé",q:5200,un:"chars",d:"Un tiers des châssis attend son blindage. L'acier dépend du minerai de Solferrum."},
         {m:"chasseur",n:"Chasseurs de Draev Kolt",q:1900,un:"chars",d:"Un canon de char, sans tourelle. La forge les préfère, parce qu'ils demandent moins d'acier."},
         {m:"obusier",n:"Obusiers de Draev Kolt",q:760,un:"obusiers",d:"Commandés par Solace et prêts à partir. Il manque un convoi pour les livrer."}],
      fl:[{m:"croiseur",n:"Croiseur léger du Mechanicus",q:1,noms:["Premier Filon"],d:"Le navire du Fabricator Locum, qui obéit à la forge et non à la Marine. Il porte le nom de la mine fondatrice, épuisée depuis."},
          {m:"fregate",n:"Frégates du Mechanicus",q:3,noms:["Enclume","Marteau","Soufflet"],d:"Elles escortent les convois d'armement sur la Voie Ferrique, jusqu'à Cytherea. La forge les a baptisées comme ses outils."},
          {m:"transport",n:"Transport de Titans",q:1,noms:["Arche Vharnalis"],d:"Le seul vaisseau du sous-secteur capable de porter un Titan. Il n'a pas quitté l'orbite depuis la Cicatrix."},
          {m:"transport",n:"Transports d'armement",q:2,noms:["Quota de Solace","Quota de Cytherea"],d:"Ils livrent blindages, armes lourdes et pièces de machine. Chacun porte le nom de son client."},
          {m:"barge",n:"Barges à minerai",q:6,civ:1,d:"Vides, en orbite d'attente. Elles devaient repartir charger à Solferrum."}]},
    "w-hesper":{c:8.2e6,ab:"~880 000 miliciens",
      u:[{m:"garde",n:"Milice des silos",q:880000,un:"miliciens",d:"Levée après les deux mauvaises récoltes, pour garder ce qui reste. Hesper n'a aucun vaisseau de guerre."},
         {m:"semi",n:"Camions des silos",q:2400,un:"véhicules",d:"Des véhicules de récolte, blindés sur place avec des tôles de silo. Ils livrent les rations aux villes."}],
      fl:[{m:"barge",n:"Barges à grain",q:11,civ:1,d:"Elles étaient quarante avant la Cicatrix. Les autres ont été vendues, ou démontées pour leurs pièces."}]},
    "w-anselms-reach":{c:5.6e6,ab:"~64 000 douaniers",t:["Les seuls Navigateurs encore à louer du sous-secteur"],
      u:[{m:"douane",n:"Douaniers de la station",q:64000,un:"douaniers",d:"Ils inspectent tout ce qui traverse le sous-secteur, puisque tout passe par ici. Les contrebandiers prennent d'autres passages."}],
      fl:[{m:"cotre",n:"Vaisseaux de douane",q:4,noms:["Premier Seuil","Deuxième Seuil","Troisième Seuil","Relève"],d:"Un vaisseau pour chacun des trois seuils warp, et un quatrième pour les relever."},
          {m:"moniteur",n:"Moniteurs de la station",q:2,d:"Sans moteur Warp. Ils défendent la station et ses quais."},
          {m:"transport",n:"Marchands en attente",q:31,civ:1,d:"Ils attendent un Navigateur. C'est le dernier endroit du sous-secteur où l'on peut encore en engager un."}]},
    "w-vorn-tessine":{c:6.1e6,ab:"~210 000 gardes privés",
      u:[{m:"parade",n:"Gardes des grandes familles",q:210000,un:"gardes, pour 17 maisons",d:"Dix-sept familles, dix-sept gardes privées. Elles ne répondent plus aux convocations de Solace."},
         {m:"marcheur",n:"Marcheurs des maisons",q:150,un:"marcheurs",d:"Ils gardent les domaines, peints aux couleurs de leur famille."}],
      fl:[{m:"yacht",n:"Yachts armés",q:6,d:"Des navires de plaisance, du temps où la noblesse venait ici en villégiature. Trois familles les ont armés pour leur compte."}]}
  },
  systemes:{
    "sys-solace":{m:"w-vharn-solace",st:"Deux ans de réserves",etat:"tendu",dep:["Sans Cytherea, Solace affame ses propres mondes en deux ans.","La dîme s'entasse dans les entrepôts, plus personne ne vient la chercher."],im:["Lord Corvusk a fait recalculer deux fois la réserve de grain. Le second chiffre est plus bas que le premier, et seul le premier circule."]},
    "sys-draev":{m:"w-draev-kolt",st:"Minerai menacé",etat:"menace",dep:["Draev Kolt ne peut pas forger sans le minerai de Solferrum, et les Gueules de Solferrum ont été attaquées.","Si Draev Kolt s'arrête, le sous-secteur cesse de s'armer."],im:["Les convois de Solferrum arrivaient à moitié vides, puis il n'en est plus arrivé. Le Fabricator Locum a fait éteindre une ligne de manufactorum, avec l'ordre de ne pas en parler à Solace."]},
    "sys-hesper":{m:"w-hesper",st:"Nourrie par Masalis",etat:"tendu",dep:["Le rendement a chuté de près d'un tiers. Masalis comble le déficit depuis huit ans."],im:["Le grain de Masalis vient encore, avec des semaines de retard. Sur les quais, on pèse désormais les sacs devant témoins."]},
    "sys-anselm":{m:"w-anselms-reach",st:"Seul carrefour, saturé",etat:"tendu",dep:["Tout passe par ses trois seuils. S'il tombe, les six autres systèmes deviennent six îles séparées.","La 88e de Krieg y a attendu sept mois, avant d'être réaffectée à Bastion Ashkar."],im:["Les capitaines demandent encore le prix d'un Navigateur, pour n'importe quelle destination sauf Cytherea."]},
    "sys-tessine":{m:"w-vorn-tessine",st:"Muette depuis six ans",etat:"tendu",dep:["Le conseil de familles a cessé de répondre aux convocations de Solace.","Un passage de contrebande la relie à Cytherea sans passer par Anselm's Reach."],im:["Des vaisseaux sans pavillon se posent de nuit sur les domaines. Ils amènent les réfugiés de la Ceinture de Kharvos, et le conseil n'en a rien dit à Solace."]},
    "sys-kelmoradh":{st:"",etat:"",t:["Deux expéditions envoyées, aucune revenue"],dep:["Interdit de navigation."]}
  },
  flux:[
    {n:"Minerai",c:"#E07A50",l:[["cytherea","draev"]],d:"des Gueules de Solferrum vers les forges de Draev Kolt"},
    {n:"Grain",c:"#D2CE7A",l:[["cytherea","hesper"],["cytherea","solace"]],d:"de Masalis vers Hesper et Solace"},
    {n:"Coques neuves",c:"#A9CFE4",l:[["cytherea","solace"],["cytherea","draev"]],d:"de Voidhold vers tout le sous-secteur"},
    {n:"Armement",c:"#7FC4B5",l:[["draev","cytherea"],["draev","solace"]],d:"de Draev Kolt : blindages, armes lourdes, pièces de machine"},
    {n:"Pèlerins",c:"#F6CF7E",l:[["solace","cytherea"],["hesper","cytherea"]],d:"de Solace et de Hesper vers Ossiana, souvent sans retour"},
    {n:"Édits et courrier",c:"#E8DEC8",l:[["solace","cytherea"],["anselm","cytherea"]],d:"de Solace, avec les rares Navigateurs d'Anselm's Reach"},
    {n:"Étoffes et vins",c:"#DDA0B6",l:[["tessine","solace"],["tessine","cytherea"]],d:"de Vorn Tessine, pour les flèches et les palais"}
  ]
};
const CAMPAGNE={
  actes:false,   // la barre des actes reste cachée tant que les actes ne sont pas réécrits
  moments:[
    { id:"prologue",
      controle:{
        "kharvos":null, "tarn-voidus":null, "champ-tarn":null,
        "cytherea-prime":{f:["custodes"]},
        "bastion-ashkar":{f:["krieg"]}, "redoute-ashkar":{f:["krieg"]},
        "naogeth":{f:["necrons"]}, "strates-basses":{f:["necrons"]}, "ruche-sepulcre":{f:["necrons"]},
        "ceinture-kharvos":{f:["red-choir"],mode:"ravage"},
        "solferrum":{f:["imperium","red-choir"]}, "gueules-solferrum":{f:["imperium","red-choir"]},
        "vulkanis-rho":{f:["imperium","red-choir"]},
        "seuil-aquila":{f:["treizieme-cantique"],mode:"emprise"},
        "echos-shard":{f:["treizieme-cantique"],mode:"emprise"}, "faille-echo":{f:["treizieme-cantique"],mode:"emprise"}
      },
      mouvements:[
        {f:"red-choir",de:"ceinture-kharvos",a:"solferrum"}, {f:"red-choir",de:"solferrum",a:"vulkanis-rho"},
        {f:"krieg",de:"dehors",a:"bastion-ashkar"}, {f:"treizieme-cantique",de:"dehors",a:"seuil-aquila"}
      ],
      monde:[
        {id:"contact",lieu:"plaine-de-verre",quand:"Jour du contact",titre:"Neuf secondes",
          texte:"Le Mechanicus met le Nœud de Résonance sous tension. Neuf secondes plus tard, trois cents kilomètres de plaine sont devenus du verre noir. Le rapport final tient en une ligne : contact établi, opération suspendue."},
        {id:"reveil",lieu:"naogeth",f:"necrons",quand:"Le même jour",titre:"Les dynasties se relèvent",
          texte:"Sous la Ruche Sépulcre, les crypte-stases s'ouvrent par strates et les émetteurs dynastiques se rallument. Personne, sur Cytherea Prime, ne regarde vers la huitième orbite."},
        {id:"reponse",lieu:"faille-echo",f:"treizieme-cantique",quand:"Six jours après",titre:"La Faille répond",
          texte:"La Faille d'Écho émet sans qu'aucun son n'y soit entré. La station transmet son rapport à Occludus Rha et n'obtient jamais de réponse. Le Treizième Cantique, lui, a entendu."},
        {id:"sans-code",lieu:"seuil-aquila",quand:"Treize jours après",titre:"Un vaisseau sans code",
          texte:"La balise du Seuil consigne l'émergence d'un vaisseau que l'officier de quart ne sait pas identifier. Il ne répond à aucun appel. L'entrée est classée le jour même."},
        {id:"ecoutes",lieu:"bastion-ashkar",f:"necrons",titre:"Les écoutes s'éteignent",
          texte:"Dix-sept stations d'écoute se taisent une à une, le long de l'arc qui fait face au huitième corps."},
        {id:"tarn",lieu:"champ-tarn",titre:"Deux équipes perdues",
          texte:"Deux équipes de récupération cessent d'émettre à trois semaines d'intervalle. L'Escadre de Picket classe l'affaire sous « risque de navigation connu »."},
        {id:"conseil",lieu:"trone-fer-blanc",f:"custodes",titre:"Douze voix contre zéro",
          texte:"Un Custodien entre seul dans la salle du Trône de Fer-Blanc. L'autorité militaire du système passe aux Talons de l'Empereur. La séance dure sept minutes."},
        {id:"ceinture",lieu:"ceinture-kharvos",f:"red-choir",titre:"La Ceinture se tait",
          texte:"Les habitats creusés dans les astéroïdes sont abordés un par un, dans l'ordre où ils se présentent. L'Escadre de Picket l'apprend par les rares réfugiés.",
          bilan:"200 000 clandestins avant l'abordage, de rares réfugiés après"},
        {id:"gueules",lieu:"gueules-solferrum",f:"red-choir",titre:"L'assaut des Gueules",
          texte:"Les vaisseaux d'assaut percent l'écran de poussière rouge et ignorent le minerai. Ils cherchent les hommes. Les baraquements de la milice minière sont éventrés avant que les sirènes ne portent."},
        {id:"vulkanis",lieu:"vulkanis-rho",f:"red-choir",titre:"Les chaînes tournent encore",
          texte:"Les premiers guerriers touchent le sol de Vulkanis Rho au milieu des manufactorum en marche. Personne n'a le temps de proposer une reddition."},
        {id:"redoute",lieu:"bastion-ashkar",f:"krieg",titre:"La Redoute a un maître",
          texte:"La 88e débarque par le seuil militaire. Kessler prend le commandement dans l'heure, oriente ses tubes vers le huitième corps et fait creuser."},
        {id:"tache",lieu:"seuil-aquila",f:"treizieme-cantique",titre:"La tache violette",
          texte:"Une tache s'étend pendant dix jours aux marges du système. Plusieurs observateurs notent sa beauté dans leur journal de bord, puis cessent d'écrire."},
        {id:"note",lieu:"voidhold",f:"treizieme-cantique",titre:"Une note sur toutes les fréquences",
          texte:"Les opérateurs vox de Voidhold signalent une note tenue, sans modulation. Le Mechanicus la classe en anomalie de relevé. La Faille d'Écho se met à la reprendre."}
      ]},
    { id:"1",
      controle:{   // s'ajoute à celui du moment précédent
        "cytherea-prime":{f:["custodes","red-choir"]}, "plaine-de-verre":{f:["red-choir"]},
        "echos-shard":{f:["treizieme-cantique"]}, "faille-echo":{f:["treizieme-cantique"]},
        "ruche-sepulcre":{f:["necrons","custodes"]}
      },
      mouvements:[],
      monde:[
        {id:"resonance",lieu:"plaine-de-verre",titre:"La première résonance",
          texte:"Elle ne dure qu'un battement de cœur. Assez pour que, d'un bout à l'autre du système, cinq forces lèvent la tête en même temps."},
        {id:"marche",lieu:"ruche-sepulcre",f:"necrons",titre:"La marche sans bruit",
          texte:"Les Éveillés progressent sans bruit vers la Ruche Sépulcre."}
      ]}
  ],
  releves:{}
};
