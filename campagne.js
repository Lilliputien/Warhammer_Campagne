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
const CAMPAGNE={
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
