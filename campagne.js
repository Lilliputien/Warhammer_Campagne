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
    moniteur:{n:"Plateforme d'armes",t:"2,4 km",eq:["Équipage : 2 300","Tous feux éteints"]}
  },
  lieux:{
    "cytherea-prime":{c:180e6,ab:"~21,4 M soldats",
      u:[{m:"garde",n:"Garde planétaire de Cytherea Prime",q:21400000,un:"hommes, en 162 régiments",d:"Recrutée dans les strates moyennes de la ruche. Un soldat sur vingt a déjà quitté la planète."},
         {m:"char",n:"Colonnes blindées",q:9600,un:"chars",d:"Sortis des chaînes de Vulkanis Rho. Ils gardent les artères au pied des flèches, seul endroit de la ruche où un char peut manœuvrer."},
         {m:"blinde",n:"Transports de la Garde",q:22800,un:"transports",d:"Une nef blindée pour deux escouades. Les équipages prient avant d'abaisser le pont-levis."},
         {m:"marcheur",n:"Marcheurs de patrouille",q:6400,un:"marcheurs",d:"Ils montent les rampes des strates moyennes, trop étroites pour un char."},
         {m:"arbitre",n:"Adeptus Arbites",q:48200,un:"Arbites",d:"Ils tiennent la Precinct-Fortress. Leurs rapports partent vers le tribunal de Solace, jamais vers le Conseil Système."},
         {m:"ombre",n:"La Garde Cytheréenne",q:null,un:"Effectif inconnu",d:"L'autorité militaire du système lui revient. Le Conseil ignore son nombre et sa position, et deux augures n'ont jamais rendu la même image."}]},
    "cytherea-minor":{c:12e6,ab:"~3 M servants, macro-canons",
      u:[{m:"macro",n:"Batteries de macro-canons",q:1140,un:"pièces",d:"Pointées vers l'espace, au-dessus des hab-dômes. Un tir d'exercice par an, annoncé une semaine à l'avance."},
         {m:"garde",n:"Servants et artilleurs",q:3050000,un:"hommes et femmes",d:"On naît artilleur sur Minor. Les postes passent de parent à enfant avec le logement."},
         {m:"augure",n:"Stations d'écoute orbitale",q:62,un:"stations",d:"Tournées vers les deux seuils du système."}]},
    "voidhold":{c:90e3,ab:"Escadre de Picket",t:["Trois cales sèches, seul chantier de coques neuves du sous-secteur"],
      u:[{m:"douane",n:"Fusiliers de bord",q:11800,un:"fusiliers",d:"Ils tiennent les sas et les coursives. Aucun d'eux n'a jamais marché sur une planète."},
         {m:"porteur",n:"Porteurs de Voidhold",q:84,un:"porteurs",d:"Ils descendent les relèves sur Cytherea Prime et remontent les blessés."}],
      fl:[{m:"fregate",n:"Frégate Sword",q:1,noms:["Dernière Dîme"],d:"Au mouillage, entre deux rotations au Seuil de l'Aquila."},
          {m:"destroyer",n:"Destroyer Cobra",q:1,noms:["Patience de Vhalen"],d:"Prêt à appareiller en neuf heures, quand ses équipages sont à bord."},
          {m:"transport",n:"Transport",q:1,noms:["Grâce d'Ossiana"],d:"Il relève les détachements et ravitaille la balise."}]},
    "seuil-aquila":{ab:"Balise gardée",
      u:[{m:"douane",n:"Détachement de la balise",q:900,un:"hommes",d:"Relevés tous les huit mois. Ils surveillent un point de l'espace où presque plus rien n'émerge."}],
      fl:[{m:"fregate",n:"Frégate Sword",q:2,noms:["Serment Tenu","Longue Veille"],d:"Détachées de l'Escadre de Picket, en rotation permanente."}]},
    "seuil-ashkar":{ab:"Tenu par la garnison",
      fl:[{m:"moniteur",n:"Plateforme de surveillance",q:1,noms:["Station Secundus"],d:"Réservée au Munitorum et à la Marine Impériale. Elle ne figure sur aucune carte commerciale."},
          {m:"destroyer",n:"Destroyer Cobra",q:1,noms:["Croc d'Ashkar"],d:"Détaché de l'Escadre de Picket, posté dans l'ombre de la plateforme."}]},
    "ceinture-kharvos":{ab:"Une patrouille par an",t:["Aucune garnison. L'Escadre de Picket passe une semaine par an, avec la même trajectoire"]},
    "solferrum":{c:3e6,ab:"~640 000 miliciens",
      u:[{m:"mineur",n:"Milice minière",q:640000,un:"miliciens",d:"Levée dans les équipes de fond, une semaine sur neuf. Le chiffre date d'avant l'attaque des Gueules."},
         {m:"semi",n:"Convois de fond",q:3100,un:"véhicules",d:"Ils mènent les équipes au bord des puits. Au retour, ils ramènent aussi les morts."}],
      fl:[{m:"barge",n:"Barge à minerai",q:14,civ:1,d:"Elles chargent au bord des puits et partent en convoi vers Vulkanis Rho et Draev Kolt."}]},
    "masalis":{c:9e6,ab:"~2,2 M miliciens",
      u:[{m:"cavalier",n:"Milice montée",q:310000,un:"cavaliers",d:"Des bergers en armes. Ils suivent les troupeaux le jour, les routes du grain la nuit."},
         {m:"garde",n:"Milice à pied",q:1900000,un:"miliciens",d:"Quatorze émeutes de la faim réprimées en trois siècles. Aucun ennemi extérieur."},
         {m:"semi",n:"Escorte du grain",q:5200,un:"véhicules",d:"Ils accompagnent les récoltes jusqu'aux quais d'embarquement, en convoi serré."},
         {m:"augure",n:"Augures orbitaux",q:96,un:"satellites",d:"Ils comptent les bêtes et les récoltes. Ils peuvent compter autre chose."}],
      fl:[{m:"barge",n:"Barge à grain",q:9,civ:1,d:"Une rotation continue vers Voidhold, Cytherea Prime et Anselm's Reach."}]},
    "vulkanis-rho":{c:60e6,ab:"~6,8 M gardes",
      u:[{m:"garde",n:"Gardes des districts",q:6800000,un:"gardes",d:"Chaque Overseer entretient les siens. Ils surveillent d'abord le district voisin."},
         {m:"char",n:"Chars en attente de livraison",q:14300,un:"chars",d:"Alignés sous la fumée, sans équipage. La plupart sont promis à Draev Kolt et à Solace."},
         {m:"rupture",n:"Chars de rupture en chantier",q:9,un:"chars",d:"Un seul quitte la chaîne chaque année. Les autres attendent leur blindage, puis leur bénédiction."}],
      fl:[{m:"barge",n:"Navette-cargo lourde",q:5,civ:1,d:"Une rotation toutes les onze minutes vers Voidhold, avec des pièces de coque."}]},
    "occludus-rha":{c:4e5,ab:"~38 000 Skitarii",t:["Choralis Cytherea : cent quarante Astropathes, sous double surveillance"],
      u:[{m:"skitarii",n:"Skitarii d'Occludus Rha",q:38400,un:"Skitarii",d:"Ils gardent les tours-temples et ce qu'elles archivent. Une cohorte entière escortait l'expédition de la Plaine de Verre."},
         {m:"augure",n:"Prêtres-augures",q:21600,un:"prêtres",d:"Ils interrogent, indexent et préservent. En silence, la règle est liturgique."},
         {m:"servitor",n:"Servitors de garde",q:96000,un:"servitors",d:"Ils tournent autour des tours-temples, toujours dans le même sens. Plus personne ne sait qui a donné l'ordre."},
         {m:"automate",n:"Automates des archives",q:212,un:"automates",d:"Un par salle scellée. Ils s'écartent devant le Magos Dominus, et devant personne d'autre."},
         {m:"arpenteur",n:"Arpenteurs du plateau",q:130,un:"arpenteurs",d:"Ils mesurent le vent, la poussière et les distances. Le canon sert rarement."}]},
    "ossiana":{c:2e6,ab:"~420 000 gardiens",
      u:[{m:"pelerin",n:"Gardiens du pèlerinage",q:420000,un:"gardiens",d:"Le Decree Passive interdit à l'Ecclesiarchie d'entretenir des hommes en armes. Ils portent donc des bâtons."}]},
    "naogeth":{ab:"Accès interdit",t:["Aucune force autorisée : Décret d'Interdiction Lachrymae"]},
    "bastion-ashkar":{c:132e3,ab:"132 000 soldats, 88e de Krieg",
      u:[{m:"krieg",n:"La 88e de Krieg",q:46000,un:"hommes",d:"Commandée par Kessler. Elle creuse face au huitième corps, sur un monde où personne ne lui a demandé de creuser."},
         {m:"artillerie",n:"Artillerie de siège de la 88e",q:620,un:"pièces",d:"Débarquée la première. Tous les tubes sont orientés vers Naogeth."},
         {m:"semi",n:"Convois de la 88e",q:1100,un:"véhicules",d:"Ils montent les obus et repartent à vide. Personne ne demande à redescendre."},
         {m:"garde",n:"Infanterie d'Ashkar",q:112000,un:"hommes",d:"Le gros du régiment, renouvelé tous les vingt ans. Aucun n'a vu de combat."},
         {m:"artillerie",n:"Artillerie d'Ashkar",q:1450,un:"pièces, 14 000 servants",d:"Entretenue à la perfection, comme tout le reste."},
         {m:"char",n:"Blindés d'Ashkar",q:896,un:"chars",d:"Ils sortent des hangars deux fois par an, pour la parade. Six mille hommes servent l'ensemble des chars d'Ashkar."},
         {m:"chasseur",n:"Chasseurs d'Ashkar",q:260,un:"chars",d:"Enterrés jusqu'à la casemate le long de la Redoute. Le béton a pris autour des chenilles."},
         {m:"rupture",n:"Chars de rupture d'Ashkar",q:24,un:"chars",d:"Chacun porte un nom, une chapelle et un registre de guerre vierge."},
         {m:"blinde",n:"Transports d'Ashkar",q:2600,un:"transports",d:"De quoi déplacer un tiers de l'infanterie. L'exercice complet a été annulé onze fois."}],
      fl:[{m:"transport",n:"Transport de troupes de la 88e",q:2,noms:["Sans Retour","Le Compte Exact"],d:"Vides, moteurs froids. Aucun ordre de rembarquement n'a été donné."}]},
    "redoute-ashkar":{ab:"Siège de deux ans",t:["Champs de tir sur trente kilomètres, munitions pour un siège de deux ans"],
      u:[{m:"macro",n:"Batteries de la Redoute",q:1380,un:"pièces fixes",d:"Polies chaque semaine depuis cinq cent septante ans. Elles n'ont jamais tiré."}]},
    "echos-shard":{ab:"61 techno-augures",
      u:[{m:"augure",n:"Station de la Faille",q:61,un:"techno-augures",d:"Une curiosité géologique, disaient les registres. Plus personne ne répond à leurs rapports."}]},
    "champ-tarn":{ab:"Aucune garnison",t:["Équipes de récupération, par saison"]},
    "frostmark-carcer":{c:2e5,ab:"200 000 gardiens",t:["Station de veille en orbite, siège administratif"],
      u:[{m:"gardien",n:"Gardiens de Frostmark",q:188000,un:"gardiens",d:"Le froid garde les prisonniers. Eux comptent les corps, une fois par an."},
         {m:"gardien",n:"Rabatteurs",q:12000,un:"hommes",d:"Ils suivent les traces dans la neige quand un condamné tente sa chance. Ils reviennent souvent sans lui, rarement pour la même raison."},
         {m:"marcheur",n:"Marcheurs de crête",q:340,un:"marcheurs",d:"Leurs projecteurs balaient la glace toute la nuit. Depuis les baraquements, on compte les lumières."}]},

    "w-vharn-solace":{c:118e6,ab:"~6,3 M soldats",
      u:[{m:"garde",n:"Garde planétaire de Solace",q:6300000,un:"hommes, en 48 régiments",d:"Dimensionnée pour un sous-secteur relié au reste de l'Imperium. Elle garde surtout des entrepôts."},
         {m:"parade",n:"Garde des palais administratifs",q:28000,un:"gardes",d:"Plus souvent en parade qu'à l'exercice."},
         {m:"arbitre",n:"Arbites du tribunal",q:22400,un:"Arbites",d:"La plus haute cour de Cythonis. Les affaires de Cytherea arrivent avec deux mois de retard."},
         {m:"blinde",n:"Transports de Solace",q:9800,un:"transports",d:"Garés en rangs entre les entrepôts de la dîme. Un sur trois démarre."},
         {m:"porteur",n:"Porteurs de la dîme",q:640,un:"porteurs",d:"Ils volent encore pour les cérémonies. La dîme, elle, reste au sol."}],
      fl:[{m:"croiseur",n:"Croiseur léger Dauntless",q:1,noms:["Autorité de Cythonis"],d:"À quai faute de pièces de coque. Seule Voidhold pourrait les fournir."},
          {m:"cotre",n:"Cotre de la Garde",q:5,d:"Les seuls vaisseaux de Solace encore en état de patrouiller."}]},
    "w-draev-kolt":{c:74e6,ab:"~214 000 Skitarii, 11 Titans",
      u:[{m:"skitarii",n:"Maniples de Draev Kolt",q:214000,un:"Skitarii",d:"La moitié garde les filons épuisés."},
         {m:"servitor",n:"Servitors de la forge",q:380000,un:"servitors",d:"D'anciens ouvriers, condamnés pour vol ou pour retard. La forge ne gaspille rien."},
         {m:"fulgurant",n:"Prêtres fulgurants",q:4200,un:"prêtres",d:"Ils bénissent les réacteurs à mains nues. Les plus vieux n'ont plus besoin de bâton."},
         {m:"automate",n:"Automates de Draev Kolt",q:640,un:"automates",d:"Alignés le long des quais de coulée. On les réveille une fois par an, pour vérifier."},
         {m:"arpenteur",n:"Arpenteurs des filons",q:900,un:"arpenteurs",d:"Ils cherchent du minerai dans des galeries déjà vidées trois fois."},
         {m:"teclaireur",n:"Éclaireurs de la Legio Vharnalis",q:7,un:"Titans",d:"Ils patrouillent entre les terrils. Leurs cloches sonnent à chaque pas, et la forge règle ses quarts dessus."},
         {m:"tbataille",n:"Titans de la Legio Vharnalis",q:3,un:"Titans",noms:["Colère Patiente","Juge de Fer","Vigile des Cendres"],d:"Trois machines debout. La forge n'a plus de quoi en faire marcher qu'une à la fois."},
         {m:"tsiege",n:"Le doyen de la Legio",q:1,un:"Titan",noms:["Basilique Errante"],d:"Il n'a plus bougé depuis un siècle. On y célèbre encore l'office, tous les soirs, sous la coupole."},
         {m:"char",n:"Parc blindé",q:5200,un:"chars",d:"Un tiers attend un acier qui n'arrive plus."},
         {m:"chasseur",n:"Chasseurs de Draev Kolt",q:1900,un:"chars",d:"Pas de tourelle, donc moins d'acier. La forge n'assemble presque plus que cela."},
         {m:"obusier",n:"Obusiers de Draev Kolt",q:760,un:"obusiers",d:"Commandés par Solace, payés d'avance, jamais livrés."}],
      fl:[{m:"transport",n:"Transport d'armement",q:2,noms:["Ferrum Constans","Onzième Quota"],d:"Ils relient la forge à Solace et à Cytherea."},
          {m:"barge",n:"Barge à minerai",q:6,civ:1,d:"Vides, en orbite d'attente. Elles devaient repartir vers Solferrum."}]},
    "w-hesper":{c:8.2e6,ab:"~880 000 miliciens",
      u:[{m:"garde",n:"Milice des silos",q:880000,un:"miliciens",d:"Levée parmi les récoltants. Elle n'a aucun vaisseau armé."},
         {m:"semi",n:"Camions des silos",q:2400,un:"véhicules",d:"Des véhicules de récolte, blindés à la hâte avec des portes de silo."}],
      fl:[{m:"barge",n:"Barge à grain",q:11,civ:1,d:"Autrefois quarante. Le reste a été vendu, ou attend des pièces."}]},
    "w-anselms-reach":{c:5.6e6,ab:"~64 000 douaniers",t:["Les seuls Navigateurs encore à louer du sous-secteur"],
      u:[{m:"douane",n:"Douaniers de la station",q:64000,un:"douaniers",d:"Ils fouillent tout ce qui accoste. Ce qui passe ailleurs, ils ne le voient pas."}],
      fl:[{m:"cotre",n:"Vaisseau de douane",q:4,noms:["Sceau Rompu","Octroi","Troisième Seuil","Bonne Foi"],d:"Quatre coques pour trois seuils à surveiller."},
          {m:"transport",n:"Marchand en attente",q:31,civ:1,d:"Ils patientent des semaines pour un Navigateur."}]},
    "w-vorn-tessine":{c:6.1e6,ab:"~210 000 gardes privés",
      u:[{m:"parade",n:"Gardes des grandes familles",q:210000,un:"gardes, pour 17 maisons",d:"Aucun commandement commun. Chaque maison compte les hommes de la voisine."},
         {m:"marcheur",n:"Marcheurs des maisons",q:150,un:"marcheurs",d:"Peints aux couleurs des familles. Ils servent aux chasses et aux querelles de bornage."}],
      fl:[{m:"yacht",n:"Yacht armé",q:6,d:"Ils appartiennent à trois familles. Leurs journaux de bord sont vierges depuis des mois."}]}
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
