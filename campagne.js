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
   Tout vient du dossier (systeme.js, page d'accueil). Rien de réservé au
   maître de campagne : ni vulnérabilités, ni soupçons.
   forces : c  = effectif « militaires et administratifs » du recensement
            ab = la même chose en court, pour la carte
            t  = unités et défenses connues
            fl = vaisseaux [nom, nombre]
   systemes (sous-secteur) : st = ligne courte sur la carte, etat = 'menace' | 'tendu',
            dep = ce que le dossier dit de sa dépendance
   flux   : ce qui part de Cytherea vers les autres systèmes
   Une entrée { p:true, x:'…' } est une proposition, jamais mise en ligne.
   ------------------------------------------------------------ */
const FORCES={
  lieux:{
    "cytherea-prime":{c:180e6,ab:"~180 M mil. et admin.",t:["Precinct-Fortress de l'Adeptus Arbites","Autorité militaire du système : la Garde Cytheréenne, effectif inconnu du Conseil"]},
    "cytherea-minor":{c:12e6,ab:"~12 M, macro-canons",t:["Batteries de macro-canons","Stations d'écoute orbitale"]},
    "voidhold":{c:90e3,ab:"~90 000, Escadre de Picket",t:["Trois cales sèches, seul chantier de coques neuves du sous-secteur"],fl:[["Frégate Sword",3],["Destroyer Cobra",2],["Transport",1]]},
    "seuil-aquila":{ab:"Balise gardée",t:["Balise astropathique, entretenue par un détachement de l'Escadre de Picket"],fl:[["Frégate Sword, en rotation depuis Voidhold",2]],prete:true},
    "ceinture-kharvos":{ab:"Une patrouille par an",t:["Aucune garnison. L'Escadre de Picket passe une semaine par an, avec la même trajectoire"]},
    "solferrum":{c:3e6,ab:"~3 M, milice minière",t:["Milice minière"]},
    "masalis":{c:9e6,ab:"~9 M, milice",t:["Milice de Masalis : quatorze émeutes de la faim réprimées en trois siècles, aucun ennemi extérieur","Augures orbitaux"]},
    "vulkanis-rho":{c:60e6,ab:"~60 M mil. et admin.",t:["Arme le système : lasguns, blindage, munitions, moteurs"]},
    "occludus-rha":{c:4e5,ab:"~400 000, Skitarii",t:["Skitarii du Mechanicus","Choralis Cytherea : cent quarante Astropathes sous double surveillance"]},
    "ossiana":{c:2e6,ab:"~2 M mil. et admin.",t:["Autorité du Cardinal d'Ossiana"]},
    "naogeth":{ab:"Accès interdit",t:["Aucune force autorisée : Décret d'Interdiction Lachrymae"]},
    "bastion-ashkar":{c:132e3,ab:"~132 000 soldats, 88e de Krieg",t:["Un régiment complet de garde planétaire, renouvelé tous les vingt ans","La 88e de Krieg, commandée par Kessler, artillerie pointée vers le huitième corps"]},
    "redoute-ashkar":{ab:"Siège de deux ans",t:["Murailles étagées, champs de tir sur trente kilomètres, silos de défense dans la roche","Munitions pour un siège de deux ans, canons jamais tirés en cinq cent septante ans"]},
    "seuil-ashkar":{ab:"Tenu par la garnison",t:["Réservé au Munitorum et à la Marine Impériale, surveillé par la garnison d'Ashkar"]},
    "champ-tarn":{ab:"Aucune garnison",t:["Équipes de récupération, par saison"]},
    "echos-shard":{ab:"Station de techno-augures",t:["Une petite station de techno-augures, sans garnison connue"]},
    "frostmark-carcer":{c:2e5,ab:"~200 000 gardiens",t:["Deux cent mille gardiens pour quatorze millions de condamnés","Station de veille en orbite"]}
  },
  systemes:{
    "sys-solace":{st:"Deux ans de réserves",etat:"tendu",t:["Tribunal de l'Adeptus Arbites"],dep:["Sans Cytherea, Solace affame ses propres mondes en deux ans.","La dîme s'entasse dans les entrepôts, plus personne ne vient la chercher."]},
    "sys-draev":{st:"Minerai menacé",etat:"menace",t:[],dep:["Draev Kolt ne peut pas forger sans le minerai de Solferrum, et les Gueules de Solferrum ont été attaquées.","Si Draev Kolt s'arrête, le sous-secteur cesse de s'armer."]},
    "sys-hesper":{st:"Nourrie par Masalis",etat:"tendu",t:[],dep:["Le rendement a chuté de près d'un tiers. Masalis comble le déficit depuis huit ans."]},
    "sys-anselm":{st:"Seul carrefour, saturé",etat:"tendu",t:["Les seuls Navigateurs encore à louer du sous-secteur","La 88e de Krieg y a attendu sept mois, avant d'être réaffectée à Bastion Ashkar"],dep:["Tout passe par ses trois seuils. S'il tombe, les six autres systèmes deviennent six îles séparées."]},
    "sys-tessine":{st:"Muette depuis six ans",etat:"tendu",t:[],dep:["Le conseil de familles a cessé de répondre aux convocations de Solace.","Un passage de contrebande la relie à Cytherea sans passer par Anselm's Reach."]},
    "sys-kelmoradh":{st:"",etat:"",t:["Deux expéditions envoyées, aucune revenue"],dep:["Interdit de navigation."]}
  },
  flux:[{n:"Minerai",de:"Solferrum",a:["draev"],c:"#E07A50"},{n:"Grain",de:"Masalis",a:["hesper","solace"],c:"#D2CE7A"},{n:"Coques neuves",de:"Voidhold",vers:"tout le sous-secteur",a:["solace","draev"],c:"#A9CFE4"}]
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
