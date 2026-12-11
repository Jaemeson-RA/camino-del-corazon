// Mode « Clase de francés » : Alejandra apprend, Jaemeson enseigne.
// Banque tiree du cours « Petit à petit » (memes lecons, meme vocabulaire),
// rangee par lecon. L'etiquette de la lecon s'ecrit sur la dalle.
// Les consignes sont en espagnol et s'adressent toujours a Alejandra.
import { PLAYERS, other } from './content.js?v=202612111531';
import { pick } from './util.js?v=202612111531';

/** Qui apprend (l'autre enseigne). */
export const FR_LEARNER = 'A';

/** Niveaux = modules du cours (le module 0 « Los sonidos » fait partie du niveau 1). */
export const FR_LEVELS = {
  1: 'Primeros pasos', 2: 'La vida cotidiana', 3: 'Salir y moverse',
  4: 'Hablar del pasado', 5: 'Expresarte con matices', 6: 'Hacia la autonomía',
};
export const FR_MAX = 6;

// cle de lecon (module + lecon) -> [etiquette de la dalle, niveau]
const LESSONS = {
  '01': ['El alfabeto 🔤', 1], '02': ['La U y la R 👄', 1], '03': ['Vocales nasales 🥖', 1], '04': ['Letras mudas 🤫', 1],
  11: ['Saludos 👋', 1], 12: ['Los números 🔢', 1], 13: ['Pronombres 🧍', 1], 14: ['El verbo être ✨', 1],
  15: ['Avoir y la edad 🎂', 1], 16: ['Los artículos 📚', 1], 17: ['Colores y adjetivos 🎨', 1], 18: ['Negar y preguntar ❓', 1],
  21: ['Verbos en -ER 🗣️', 2], 22: ['La hora ⏰', 2], 23: ['La rutina 🌅', 2], 24: ['La familia 👪', 2],
  25: ['La casa 🏠', 2], 26: ['¿Dónde está? 📍', 2], 27: ['La comida 🧀', 2], 28: ['Aller, faire, prendre 🚌', 2],
  31: ['La ciudad 🚇', 3], 32: ['Países y lugares 🌍', 3], 33: ['Futur proche 🔮', 3], 34: ['Gustos y hobbies 💃', 3],
  35: ['Verbos en -IR 🏁', 3], 36: ['El clima ☀️', 3], 37: ['Poder, querer, deber 💪', 3],
  41: ['Passé composé ⏪', 4], 42: ['Participios raros 🌀', 4], 43: ['Pasado con être 🚶', 4], 44: ['Le, la, les 🎯', 4],
  45: ['El imparfait 🕰️', 4], 46: ['Contar una historia 📖', 4], 47: ['Lui y leur 💌', 4],
  51: ['Comparar ⚖️', 5], 52: ['Tu opinión 💭', 5], 53: ['Futur simple 🚀', 5], 54: ['El condicional 🌈', 5],
  55: ['Conectores 🔗', 5], 56: ['Qui, que, où 🧩', 5],
  61: ['El cuerpo 🩺', 6], 62: ['En e Y 🧭', 6], 63: ['El trabajo 💼', 6], 64: ['El mail formal ✉️', 6],
  65: ['Expresiones 🐇', 6], 66: ['El subjonctif 🎓', 6],
  a1: ['Francés para enamorar 💘', 1], a2: ['Francés para enamorar 💘', 2], a3: ['Francés para enamorar 💘', 3],
};

const D = (es) => `¿Cómo se dice «${es}» en francés?`;
const S = (fr) => `¿Qué significa «${fr}»?`;
const T = (es) => `Traduce al francés: «${es}»`;
const C = (fr) => `Completa: «${fr}»`;

// Par lecon : [question, reponse attendue, astuce facultative]. {o} = prenom du profe.
// L'identifiant d'une question vient de sa POSITION dans la lecon (f11a, f11b...) et
// sert a l'historique : toujours ajouter EN FIN de lecon, ne jamais reordonner ni
// supprimer (pour retirer une question, la remplacer par null).
const BANK = {
  // ------------------------------------------------------------ nivel 1 · los sonidos
  '01': [
    [D('el chico'), 'le garçon', 'La «ç» suena como una «s».'],
    [D('la estación de tren'), 'la gare'],
    [S('la fête'), 'la fiesta'],
    [T('Me llamo Alejandra.'), "Je m'appelle Alejandra."],
    ['Deletrea tu nombre en francés, letra por letra.', 'A · L · E · J · A · N · D · R · A', 'Suena: «a, el, e (casi "eu"), yi, a, en, de, er, a».'],
    [T('¿Cómo se escribe?'), "Comment ça s'écrit?"],
  ],
  '02': [
    [D('la calle'), 'la rue', 'Ojo: «la roue» es la rueda. La U francesa: boca de «u», lengua de «i».'],
    [D('muchas gracias'), 'merci beaucoup'],
    [S('le jus'), 'el jugo'],
    [T('Me encanta la música.'), "J'adore la musique."],
    ['Di en voz alta «la rue» y «la roue». ¿Cuál de las dos es la calle?', '«la rue» = la calle · «la roue» = la rueda'],
    [T('Quisiera un jugo de naranja.'), "Je voudrais un jus d'orange."],
  ],
  '03': [
    [D('el pan'), 'le pain'],
    [D('el vino'), 'le vin'],
    [S('la maison'), 'la casa'],
    [T('El pan está muy rico.'), 'Le pain est très bon.'],
    ['Di en voz alta: «un bon vin blanc». ¿Qué significa?', 'un buen vino blanco', 'Cuatro vocales nasales seguidas: la «n» no se pronuncia.'],
    [T('La casa es grande.'), 'La maison est grande.'],
  ],
  '04': [
    [D('mucho'), 'beaucoup', 'La «p» final es muda: suena «bocú».'],
    [S('petit'), 'pequeño / chiquito'],
    ['¿Qué letra no se pronuncia en «Paris»?', 'La «s» final: se dice «Parí».'],
    [T('Son las tres.'), 'Il est trois heures.', 'Liaison: «trois‿heures» suena «truazér».'],
    ['¿Cómo se pronuncia «les enfants»?', '«lezanfán»: la «s» de «les» se une a la vocal (liaison) y el final «-ts» es mudo.'],
    [T('Muchas gracias, señora.'), 'Merci beaucoup, madame.'],
  ],
  // ------------------------------------------------------------ nivel 1 · primeros pasos
  11: [
    [D('buen día'), 'bonjour'],
    [D('por favor'), "s'il vous plaît", "Con confianza (de tú): «s'il te plaît»."],
    [D('de nada'), 'de rien'],
    [S('au revoir'), 'chau / hasta luego'],
    [T('Hola, ¿todo bien?'), 'Salut, ça va?'],
    [T('Disculpe, no entiendo.'), 'Excusez-moi, je ne comprends pas.'],
    ['¿Cuándo se dice «bonsoir»?', 'Al saludar de noche, cuando llegas. Para irse a dormir se dice «bonne nuit».'],
    [T('Encantada, me llamo Alejandra.'), "Enchantée, je m'appelle Alejandra."],
  ],
  12: [
    ['Cuenta del 1 al 10 en francés.', 'un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix'],
    [D('quince'), 'quinze'],
    [D('veinte'), 'vingt', 'Suena «van» (nasal), sin «g» ni «t».'],
    ['¿Qué número es «seize»?', '16'],
    ['Cuenta del 11 al 16 en francés.', 'onze, douze, treize, quatorze, quinze, seize'],
    [T('Un café y dos medialunas, por favor.'), "Un café et deux croissants, s'il vous plaît."],
    ['¿Cómo se dice 17, 18 y 19 en francés?', 'dix-sept, dix-huit, dix-neuf'],
  ],
  13: [
    [D('nosotros'), 'nous', 'Al hablar, casi siempre se usa «on».'],
    [D('ellas'), 'elles'],
    ['¿Cuál es la diferencia entre «tu» y «vous»?', '«tu» = tú (confianza) · «vous» = usted o ustedes'],
    [T('¿Cómo te llamas?'), "Tu t'appelles comment? / Comment tu t'appelles?"],
    [C("___ m'appelle Alejandra."), 'Je'],
    ['¿Qué quiere decir «on» en «On parle français ici»?', '«Nosotros» informal (o «la gente»): acá hablamos francés.'],
    [T('Me llamo Alejandra, ¿y tú?'), "Je m'appelle Alejandra, et toi?"],
  ],
  14: [
    ['Conjuga «être» con je, tu, il.', 'je suis, tu es, il est'],
    ['Conjuga «être» con nous, vous, ils.', 'nous sommes, vous êtes, ils sont'],
    [T('Estamos en París.'), 'Nous sommes à Paris.'],
    [C('Ils ___ très sympas.'), 'sont'],
    ['Dile a {o} en francés de dónde eres.', 'Je suis vénézuélienne. / Je viens du Venezuela.'],
    ['Pregúntale a {o} en francés si es belga.', 'Tu es belge? / Est-ce que tu es belge?'],
    [T('Ella es de Buenos Aires.'), 'Elle est de Buenos Aires.'],
  ],
  15: [
    ['Conjuga «avoir» con je, tu, il.', "j'ai, tu as, il a"],
    ['Conjuga «avoir» con nous, vous, ils.', 'nous avons, vous avez, ils ont'],
    ['Di tu edad en francés.', "J'ai … ans.", '¡Con «avoir», no con «être»!'],
    [T('Tengo hambre y tengo sed.'), "J'ai faim et j'ai soif."],
    ['Pregúntale a {o} en francés cuántos años tiene.', 'Tu as quel âge? / Quel âge as-tu?'],
    [C('Elles ___ dix-huit ans.'), 'ont'],
    [T('Tienen un gato.'), 'Ils ont un chat.'],
  ],
  16: [
    ["¿Le, la o l'? ___ livre · ___ table · ___ hôtel", "le livre · la table · l'hôtel"],
    [D('una manzana'), 'une pomme'],
    [D('el auto'), 'la voiture', '¡En francés es femenino!'],
    [S('le lait'), 'la leche', '¡En francés es masculino!'],
    [C('Il y a ___ livres ici.'), 'des'],
    [T('Tengo un auto y una bici.'), "J'ai une voiture et un vélo."],
    [D('la llave'), 'la clé'],
  ],
  17: [
    [D('rojo'), 'rouge'],
    ['Di tres colores en francés.', 'rouge, bleu, vert, jaune, noir, blanc, gris…'],
    [S('joli'), 'lindo'],
    ['¿Cuál es el femenino de «blanc»?', 'blanche'],
    [T('La casa es chica.'), 'La maison est petite.'],
    ['Describe a {o} en francés con dos adjetivos.', 'Il est grand et blond. / Il est beau et gentil…', '«Il est…» + adjetivos en masculino.'],
    [T('Tiene los ojos azules.'), 'Il a les yeux bleus.'],
  ],
  18: [
    [D('¿dónde?'), 'où'],
    ['¿Cómo se dice «¿por qué?» y «porque» en francés?', 'pourquoi? · parce que'],
    [T('No soy francesa.'), 'Je ne suis pas française.'],
    [T('¿Dónde está la estación?'), 'Où est la gare?'],
    ['Pon en negativo: «Je suis fatiguée.»', 'Je ne suis pas fatiguée.', '«ne … pas» abraza al verbo.'],
    [S('combien'), 'cuánto'],
    [T('¿De dónde eres?'), "Tu es d'où? / D'où es-tu?"],
    ['Hazle a {o} una pregunta en francés con «Est-ce que…».', 'Est-ce que tu es fatigué? / Est-ce que tu as faim?…'],
  ],
  // ------------------------------------------------------------ nivel 2 · la vida cotidiana
  21: [
    ['Conjuga «parler» en presente (je, tu, il, nous, vous, ils).', 'je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent'],
    [D('trabajar'), 'travailler'],
    [S('chercher'), 'buscar'],
    [T('Hablo un poco de francés.'), 'Je parle un peu français.'],
    [T('Vivimos en Buenos Aires.'), 'Nous habitons à Buenos Aires. / On habite à Buenos Aires.'],
    [C('Ils ___ la télé le soir. (regarder)'), 'regardent', 'La terminación «-ent» no se pronuncia.'],
    [T('¿Te gusta el café?'), 'Tu aimes le café?'],
  ],
  22: [
    [T('¿Qué hora es?'), 'Quelle heure est-il?'],
    [T('Son las ocho.'), 'Il est huit heures.'],
    ['¿Cómo se dice «y cuarto» e «y media» al dar la hora?', 'et quart · et demie'],
    [T('Son las siete menos cuarto.'), 'Il est sept heures moins le quart.'],
    ['¿Qué significan «midi» y «minuit»?', 'el mediodía · la medianoche'],
    ['Mira la hora y dila en francés.', 'Il est … heures (et quart / et demie / moins le quart).'],
  ],
  23: [
    [D('levantarse'), 'se lever'],
    [S('se coucher'), 'acostarse'],
    [T('Me despierto a las siete.'), 'Je me réveille à sept heures.'],
    [C('Tu ___ couches tard?'), 'te'],
    [D('el desayuno'), 'le petit-déjeuner'],
    ['Di en francés a qué hora te levantas.', 'Je me lève à … heures.'],
    [T('A la noche cenamos juntos.'), 'Le soir, on dîne ensemble.'],
  ],
  24: [
    [D('la hermana'), 'la sœur'],
    [D('los padres'), 'les parents'],
    [S('le mari'), 'el marido'],
    ['¿Mon, ma o mes? ___ père · ___ mère · ___ parents', 'mon père · ma mère · mes parents'],
    [T('Mi hermana se llama Manon.'), "Ma sœur s'appelle Manon."],
    ['¿Por qué se dice «mon amie» y no «ma amie»?', 'Porque «amie» empieza con vocal: delante de vocal se usa «mon», aunque sea femenino.'],
    ['Presenta en francés a alguien de tu familia.', "Ma mère s'appelle … / Mon frère habite à …"],
  ],
  25: [
    [D('la cocina'), 'la cuisine'],
    [D('el dormitorio'), 'la chambre'],
    [S('la salle de bain'), 'el baño'],
    [D('la cama'), 'le lit'],
    [T('¿Dónde está el baño?'), 'Où est la salle de bain?'],
    [T('Vivo en un departamento chico.'), "J'habite dans un petit appartement."],
  ],
  26: [
    [D('debajo de'), 'sous'],
    [D('al lado de'), 'à côté de'],
    [S('derrière'), 'detrás de'],
    ['¿Cuál es la diferencia entre «sur» y «sous»?', '«sur» = sobre, arriba de · «sous» = debajo de'],
    [T('El gato está debajo de la mesa.'), 'Le chat est sous la table.'],
    [T('Las llaves están en el bolso.'), 'Les clés sont dans le sac.'],
    ['Di en francés dónde está tu teléfono ahora.', 'Mon téléphone est sur la table / dans mon sac / à côté de moi…'],
  ],
  27: [
    [D('el queso'), 'le fromage'],
    [D('las verduras'), 'les légumes'],
    [S('le beurre'), 'la manteca'],
    ["¿Du, de la, de l' o des? ___ pain · ___ viande · ___ eau · ___ fruits", "du pain · de la viande · de l'eau · des fruits"],
    [T('Quisiera pan, por favor.'), "Je voudrais du pain, s'il vous plaît."],
    [T('No como carne.'), 'Je ne mange pas de viande.', 'En negativo, el partitivo se vuelve «de».'],
    ['Di en francés qué quieres comer hoy.', 'Je voudrais du / de la / des …'],
  ],
  28: [
    ['Conjuga «aller» con je, tu, il.', 'je vais, tu vas, il va'],
    ['Conjuga «aller» con nous, vous, ils.', 'nous allons, vous allez, ils vont'],
    [T('Voy al mercado.'), 'Je vais au marché.'],
    [T('¿Qué haces?'), "Qu'est-ce que tu fais?"],
    [C('Nous ___ du sport. (faire)'), 'faisons'],
    [T('¿Tomas el colectivo?'), 'Tu prends le bus?'],
    [D('hacer las compras'), 'faire les courses'],
  ],
  // ------------------------------------------------------------ nivel 3 · salir y moverse
  31: [
    [D('el subte'), 'le métro'],
    ['¿Cómo se dice «a la izquierda» y «a la derecha» en francés?', 'à gauche · à droite'],
    [S('tout droit'), 'derecho, todo recto', 'No confundir con «à droite» (a la derecha).'],
    [T('¿Dónde está la estación, por favor?'), "Où est la gare, s'il vous plaît?"],
    [T('¿Hay una farmacia cerca de acá?'), "Il y a une pharmacie près d'ici?"],
    [T('Voy a la estación a pie.'), 'Je vais à la gare à pied.'],
  ],
  32: [
    ["¿À, au o en? «J'habite ___ Buenos Aires.»", 'à', 'Con ciudades, siempre «à».'],
    ['¿À, au o en? «Nous allons ___ France.»', 'en', 'Países femeninos (terminan en -e): «en».'],
    ['¿À, au o en? «Mon frère habite ___ Canada.»', 'au', 'Países masculinos: «au». En plural: «aux États-Unis».'],
    [D('la playa'), 'la plage'],
    [T('Voy al cine.'), 'Je vais au cinéma.'],
    ['Di en francés dónde vives.', "J'habite à Buenos Aires, en Argentine."],
    [T('Vamos juntos a Bélgica.'), 'Nous allons en Belgique ensemble. / On va en Belgique ensemble.'],
  ],
  33: [
    ['¿Cómo se forma el «futur proche»?', '«aller» en presente + infinitivo: je vais manger.'],
    [T('Voy a comer contigo.'), 'Je vais manger avec toi.'],
    [T('Mañana no voy a trabajar.'), 'Je ne vais pas travailler demain.'],
    [S('ce week-end'), 'este finde'],
    [S('chez moi'), 'en mi casa', '«chez» = en lo de, en casa de.'],
    ['Di en francés qué vas a hacer este fin de semana.', 'Ce week-end, je vais + infinitivo (dormir, sortir, cuisiner…).'],
    [T('Va a llover este finde.'), 'Il va pleuvoir ce week-end.'],
  ],
  34: [
    [D('me encanta'), "j'adore"],
    [D('odio'), 'je déteste'],
    [T('Me encanta la música argentina.'), "J'adore la musique argentine."],
    [T('Nos gusta mucho bailar.'), 'Nous aimons beaucoup danser. / On aime beaucoup danser.'],
    ['Di en francés algo que te encanta y algo que odias.', "J'adore … / Je déteste …", "Con artículo: «J'adore le chocolat»."],
    [C('Il joue ___ tennis.'), 'au'],
    [D('cocinar'), 'cuisiner'],
  ],
  35: [
    ['Conjuga «finir» con je, tu, il.', 'je finis, tu finis, il finit'],
    ['Conjuga «finir» con nous, vous, ils.', 'nous finissons, vous finissez, ils finissent'],
    [S('choisir'), 'elegir'],
    [T('¿Sales esta noche?'), 'Tu sors ce soir?'],
    [T('Me voy de vacaciones mañana.'), 'Je pars en vacances demain.'],
    [C('Ils ___ beaucoup. (dormir)'), 'dorment'],
  ],
  36: [
    [T('Hace calor.'), 'Il fait chaud.'],
    [T('Llueve.'), 'Il pleut.'],
    ['Di las cuatro estaciones del año en francés.', "le printemps, l'été, l'automne, l'hiver"],
    [S('il fait beau'), 'está lindo el día'],
    ['Di en francés qué tiempo hace hoy.', "Aujourd'hui, il fait beau / chaud / froid · il pleut."],
    ['Di en francés la fecha de tu cumpleaños.', 'Mon anniversaire est le … (día + mes).', 'Sin «de»: «le dix mars».'],
    [D('hoy'), "aujourd'hui"],
  ],
  37: [
    ['Conjuga con «je»: pouvoir, vouloir, devoir.', 'je peux, je veux, je dois'],
    [T('¿Puedo pagar con tarjeta?'), 'Je peux payer par carte?'],
    [T('¿Quieres venir con nosotros?'), 'Tu veux venir avec nous?'],
    [T('Tengo que trabajar este sábado.'), 'Je dois travailler ce samedi.'],
    [S("d'accord"), 'dale / de acuerdo'],
    [T('Quisiera un café, por favor.'), "Je voudrais un café, s'il vous plaît."],
    [T('Ella no puede venir esta noche.'), 'Elle ne peut pas venir ce soir.'],
  ],
  // ------------------------------------------------------------ nivel 4 · hablar del pasado
  41: [
    ['¿Cómo se forma el «passé composé»?', "«avoir» (o «être») en presente + participio: j'ai mangé."],
    [T('Ayer comí un panqueque.'), "Hier, j'ai mangé une crêpe."],
    [T('¿Compraste pan?'), 'Tu as acheté du pain?'],
    [T('Esta mañana no comí.'), "Je n'ai pas mangé ce matin."],
    ['¿Cómo se dice «ayer» y «anoche» en francés?', 'hier · hier soir'],
    ['¿Cuál es el participio de «finir» y de «choisir»?', 'fini · choisi'],
  ],
  42: [
    ['¿Cuál es el participio de «faire»?', "fait (j'ai fait = hice)"],
    ['¿Cuál es el participio de «voir» y de «boire»?', 'vu · bu'],
    ['¿Cuál es el participio de «avoir» y de «être»?', 'eu · été'],
    [T('¿Viste esta película?'), 'Tu as vu ce film?'],
    [T('Tomamos el tren al mediodía.'), 'Nous avons pris le train à midi. / On a pris le train à midi.'],
    [S("j'ai lu"), 'leí'],
  ],
  43: [
    [T('Esta mañana fui al mercado.'), 'Je suis allée au marché ce matin.'],
    ['¿Por qué «je suis allée» lleva una «e» al final?', 'Con «être», el participio concuerda con el sujeto: una mujer escribe «allée».'],
    [T('Nací en Venezuela.'), 'Je suis née au Venezuela.'],
    ['Di tres verbos que usan «être» en el passé composé.', 'aller, venir, arriver, partir, sortir, rester, tomber, naître, monter, rentrer…'],
    [T('Ella se quedó en casa.'), 'Elle est restée à la maison.'],
    [C('Nous ___ partis tôt.'), 'sommes'],
  ],
  44: [
    ['Reemplaza por un pronombre: «Je vois Juliette.»', 'Je la vois.', 'El pronombre va delante del verbo.'],
    ['Reemplaza por un pronombre: «Je cherche les clés.»', 'Je les cherche.'],
    [T('No lo conozco.'), 'Je ne le connais pas.'],
    [T('La voy a ver mañana.'), 'Je vais la voir demain.'],
    ["Responde en francés: «Tu m'aimes?»", "Oui, je t'aime!"],
  ],
  45: [
    ['¿Para qué sirve el «imparfait»?', 'Para descripciones y costumbres del pasado: «era», «tenía», «jugaba».'],
    ['Di en francés dónde vivías cuando eras chica.', "Quand j'étais petite, j'habitais à …"],
    [T('Había mucha gente.'), 'Il y avait beaucoup de monde.'],
    [T('Antes jugaba al tenis.'), 'Avant, je jouais au tennis.'],
    ["¿Qué significan «j'étais» y «j'avais»?", 'era / estaba · tenía'],
    [C('Il ___ beau tous les jours. (faire)'), 'faisait'],
  ],
  46: [
    [T('Llovía cuando salí.'), 'Il pleuvait quand je suis sortie.', 'El decorado va en imparfait, la acción en passé composé.'],
    [T('Estaba durmiendo cuando sonó el teléfono.'), 'Je dormais quand le téléphone a sonné.'],
    [D('de repente'), 'soudain / tout à coup'],
    ["¿Qué significan «d'abord», «ensuite» y «enfin»?", 'primero · después · por fin'],
    ['Cuenta en francés qué hiciste ayer (dos frases).', "Hier, j'ai … Ensuite, je suis …"],
    ['Cuenta en francés cómo conociste a {o}.', "Un jour, j'ai rencontré {o}. C'était …"],
  ],
  47: [
    ['Reemplaza por un pronombre: «Je parle à Margaux.»', 'Je lui parle.'],
    ['Reemplaza por un pronombre: «Je téléphone à mes parents.»', 'Je leur téléphone.'],
    [T('Le voy a mandar un mensaje.'), 'Je vais lui envoyer un message.'],
    [D('un regalo'), 'un cadeau'],
    [T('No le contesto.'), 'Je ne lui réponds pas.'],
  ],
  // ------------------------------------------------------------ nivel 5 · expresarte con matices
  51: [
    [T('París es más grande que Lyon.'), 'Paris est plus grand que Lyon.'],
    [T('Mi hermana es tan alta como yo.'), 'Ma sœur est aussi grande que moi.'],
    ['¿Cuál es la diferencia entre «meilleur» y «mieux»?', '«meilleur» es adjetivo (un meilleur vin) · «mieux» es adverbio (elle chante mieux).'],
    [T('Es la ciudad más linda del mundo.'), "C'est la plus belle ville du monde."],
    ['Compárate con {o} en francés.', 'Je suis plus / moins / aussi … que {o}.'],
  ],
  52: [
    [D('creo que'), 'je crois que / je pense que'],
    [T('Tienes razón.'), 'Tu as raison.'],
    [T('No estoy de acuerdo contigo.'), "Je ne suis pas d'accord avec toi."],
    [S('à mon avis'), 'en mi opinión'],
    [S('peut-être'), 'quizás / capaz'],
    ['Da tu opinión en francés sobre este juego.', "À mon avis, … / Je pense que c'est …"],
  ],
  53: [
    ['¿Cómo se forma el «futur simple» de los verbos regulares?', 'Infinitivo + -ai, -as, -a, -ons, -ez, -ont: je parlerai.'],
    ['¿Cuál es el futuro de «être», «avoir» y «aller» con «je»?', "je serai · j'aurai · j'irai"],
    [T('Algún día hablaré bien francés.'), 'Un jour, je parlerai bien français.'],
    [T('Este verano iremos a la playa.'), 'Nous irons à la plage cet été. / On ira à la plage cet été.'],
    ['Di en francés algo que harás el año que viene.', "L'année prochaine, je …rai (voyagerai, travaillerai…)."],
  ],
  54: [
    [T('Me gustaría vivir a orillas del mar.'), "J'aimerais vivre au bord de la mer."],
    [T('¿Me podrías ayudar, por favor?'), "Tu pourrais m'aider, s'il te plaît?"],
    [T('Si tuviera tiempo, viajaría.'), "Si j'avais le temps, je voyagerais.", '«Si» + imparfait → condicional.'],
    [S('à ta place'), 'en tu lugar'],
    ["Termina la frase en francés: «Si j'étais riche, …»", "Si j'étais riche, j'achèterais … / je voyagerais …"],
  ],
  55: [
    ['¿Cómo se dice «pero» y «así que» en francés?', 'mais · donc'],
    [S('cependant'), 'sin embargo'],
    [T('Me quedo en casa porque llueve.'), "Je reste à la maison parce qu'il pleut."],
    [T('Estoy cansada, así que me quedo acá.'), 'Je suis fatiguée, donc je reste ici.'],
    [C('Je voudrais sortir, ___ je suis trop fatiguée.'), 'mais'],
  ],
  56: [
    [C('La fille ___ parle est ma sœur.'), 'qui', '«qui» es el sujeto del verbo que sigue.'],
    [C('Le livre ___ je lis est génial.'), 'que'],
    [C("C'est la ville ___ je suis née."), 'où'],
    [T('Me encanta el café que preparas.'), "J'aime le café que tu prépares."],
    ["Termina la frase hablando de {o}: «C'est l'homme qui…»", "C'est l'homme qui me fait rire. / C'est l'homme que j'aime…"],
  ],
  // ------------------------------------------------------------ nivel 6 · hacia la autonomia
  61: [
    [T('Me duele la cabeza.'), "J'ai mal à la tête."],
    ["¿À la, au o aux? «J'ai mal ___ ventre · ___ jambes · ___ gorge»", 'au ventre · aux jambes · à la gorge'],
    [D('la espalda'), 'le dos'],
    [S('une ordonnance'), 'una receta médica'],
    [T('Quisiera sacar turno con el médico.'), 'Je voudrais prendre rendez-vous avec le médecin.'],
    [T('Tengo fiebre.'), "J'ai de la fièvre."],
  ],
  62: [
    ['Responde con «en»: «Tu veux du pain?»', "Oui, j'en veux. / Non, je n'en veux pas."],
    ['Responde con «y»: «Tu vas à Paris?»', "Oui, j'y vais."],
    [S('On y va?'), '¿Vamos?'],
    [T('Pienso en eso todos los días.'), "J'y pense tous les jours."],
    ['Responde con «en»: «Tu as des frères et sœurs?»', "Oui, j'en ai … (un, deux, trois). / Non, je n'en ai pas."],
  ],
  63: [
    ['Di en francés en qué trabajas.', "Je suis manipulatrice en radiologie. / Je travaille à l'hôpital."],
    [D('el jefe'), 'le patron'],
    [S('le boulot'), 'el laburo (el trabajo, en familiar)'],
    [T('Tengo una reunión a las diez.'), "J'ai une réunion à dix heures."],
    [T('Trabajo en el hospital desde hace cinco años.'), "Je travaille à l'hôpital depuis cinq ans."],
    [D('una entrevista de trabajo'), "un entretien d'embauche"],
  ],
  64: [
    ['¿Cómo se empieza un mail formal en francés?', 'Madame, Monsieur, (o «Bonjour Madame …,»)'],
    ['¿Cómo se termina un mail formal en francés?', 'Cordialement, / Bien à vous,'],
    [T('Le escribo para pedir un turno.'), 'Je vous écris pour demander un rendez-vous.'],
    [S('la pièce jointe'), 'el archivo adjunto'],
    [T('Quisiera cancelar mi turno del lunes.'), 'Je voudrais annuler mon rendez-vous de lundi.'],
  ],
  65: [
    [S('Il pleut des cordes.'), 'Llueve a cántaros.'],
    [S('avoir un coup de foudre'), 'enamorarse a primera vista (un flechazo)'],
    [S('poser un lapin'), 'dejar plantado/a'],
    [S('avoir la flemme'), 'tener fiaca, pereza'],
    [S('être dans la lune'), 'estar en las nubes'],
    [D('cuesta un ojo de la cara'), 'ça coûte les yeux de la tête'],
    [S('tomber dans les pommes'), 'desmayarse'],
  ],
  66: [
    [T('Me tengo que ir ahora.'), 'Il faut que je parte maintenant.', '«Il faut que» + subjonctif.'],
    [T('Quiero que estés acá.'), 'Je veux que tu sois là.'],
    ['¿Cuál es el subjonctif de «faire» y de «aller» con «je»?', "que je fasse · que j'aille"],
    [T('Tenemos que hablar.'), 'Il faut que nous parlions.'],
    [T('Me gustaría que vengas conmigo.'), 'Je voudrais que tu viennes avec moi.'],
  ],
  // ------------------------------------------------------------ fuera del curso : para enamorar
  a1: [
    [D('te amo'), "je t'aime"],
    [D('mi amor'), 'mon amour'],
    [D('un beso'), 'un bisou', 'Más formal: «un baiser».'],
    ["¿Qué es más fuerte: «je t'aime» o «je t'aime beaucoup»?", "«Je t'aime», a secas. Con «beaucoup» o «bien» pasa a ser un «te quiero mucho» de amigos."],
    [T('Eres muy lindo.'), 'Tu es très beau.', 'A una mujer: «Tu es très belle».'],
  ],
  a2: [
    [T('Te extraño.'), 'Tu me manques.', 'Al revés que en español: literalmente «tú me faltas».'],
    [T('Buenas noches, que sueñes lindo.'), 'Bonne nuit, fais de beaux rêves.'],
    [D('mi corazón'), 'mon cœur'],
    [T('Pienso en ti.'), 'Je pense à toi.'],
    [T('¿Me das un beso?'), 'Tu me fais un bisou?'],
  ],
  a3: [
    [T('Me enamoré de ti.'), 'Je suis tombée amoureuse de toi.'],
    [T('Quiero estar contigo.'), 'Je veux être avec toi.'],
    [T('Eres el hombre de mi vida.'), "Tu es l'homme de ma vie."],
    ['Dile a {o} algo lindo en francés, lo que tú quieras.', 'Respuesta libre: ¡{o} decide si vale!'],
  ],
};

const PROFE = PLAYERS[other(FR_LEARNER)].name;
const named = (s) => String(s || '').replaceAll('{o}', PROFE);

/** Sortes de questions du plateau « Petit à petit » : une couleur de dalle chacune. */
export const FR_CATS = {
  voc: { icon: '📖', img: 'assets/clase/icons/voc.svg', name: 'Vocabulario' },
  fra: { icon: '💬', img: 'assets/clase/icons/fra.svg', name: 'Frases' },
  gra: { icon: '✏️', img: 'assets/clase/icons/gra.svg', name: 'Gramática' },
  hab: { icon: '🗣️', img: 'assets/clase/icons/hab.svg', name: 'A hablar' },
};
// la sorte se deduit de la consigne : mot a traduire, phrase a traduire, consigne orale, sinon grammaire
const catOf = (q) => {
  if (/^¿(Cómo se dice|Qué significan?|Qué número|Qué quiere decir) /.test(q)) return 'voc';
  if (q.startsWith('Traduce al francés')) return 'fra';
  if (/^(Di|Dile|Cuenta|Pregúntale|Termina|Describe|Hazle|Mira|Presenta|Compárate|Da|Deletrea|Responde)[ :,]/.test(q)) return 'hab';
  return 'gra';
};

/** Toutes les questions : { id, fr, type, mood, lesson, label, lvl, cat, q, a, tip }. */
export const FR = [];
for (const [lesson, list] of Object.entries(BANK)) {
  const [label, lvl] = LESSONS[lesson];
  list.forEach((row, i) => {
    if (!row) return;
    FR.push({
      id: 'f' + lesson + String.fromCharCode(97 + i), fr: 1, type: 'frances', mood: 'frances',
      lesson, label, lvl, cat: catOf(row[0]), q: named(row[0]), a: named(row[1]), tip: named(row[2]),
    });
  });
}
export const FRBY = Object.fromEntries(FR.map((x) => [x.id, x]));

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/**
 * Bilan par question a partir de l'historique { <carte>: { qid, at, ok, m, a, g } }.
 * Renvoie { <qid>: { n, ok, ko, last, lastOk, a } } (a = derniere reponse ecrite).
 */
export function frStats(events) {
  const st = {};
  for (const e of Object.values(events || {})) {
    if (!e || !e.qid) continue;
    const s = st[e.qid] || (st[e.qid] = { n: 0, ok: 0, ko: 0, last: 0, lastOk: false, a: '', aAt: 0 });
    const at = e.at || 0;
    s.n += 1;
    if (e.ok) s.ok += 1; else s.ko += 1;
    if (at >= s.last) { s.last = at; s.lastOk = !!e.ok; }
    if (e.a && at >= s.aAt) { s.a = e.a; s.aAt = at; }
  }
  return st;
}

// questions nouvelles : une par lecon a tour de role, en partant du niveau choisi
function spread(list) {
  const by = {};
  for (const q of shuffle([...list])) (by[q.lesson] = by[q.lesson] || []).push(q);
  const lessons = shuffle(Object.keys(by)).sort((a, b) => LESSONS[b][1] - LESSONS[a][1]);
  const out = [];
  for (let more = true; more;) {
    more = false;
    for (const l of lessons) if (by[l].length) { out.push(by[l].pop()); more = true; }
  }
  return out;
}

const REVIEW_MAX = 8;

/**
 * Tire les questions d'une partie de francais : d'abord jusqu'a 8 questions ratees
 * la derniere fois, puis les jamais posees, puis les sues (les plus anciennes d'abord).
 * Les plus faciles sont posees pres du depart. Renvoie { t1: 'f11a', ... }.
 */
export function drawFrances(tiles, { lvl = 1, hist = null } = {}) {
  const st = frStats(hist);
  const pool = FR.filter((q) => q.lvl <= lvl);
  const review = shuffle(pool.filter((q) => st[q.id] && !st[q.id].lastOk)).sort((a, b) => st[b.id].last - st[a.id].last);
  const fresh = spread(pool.filter((q) => !st[q.id]));
  const known = shuffle(pool.filter((q) => st[q.id] && st[q.id].lastOk)).sort((a, b) => st[a.id].last - st[b.id].last);
  const order = [...tiles].sort((a, b) => a - b);
  const chosen = [...review.slice(0, REVIEW_MAX), ...fresh, ...known, ...review.slice(REVIEW_MAX)].slice(0, order.length);
  shuffle(chosen).sort((a, b) => a.lvl - b.lvl);
  const qs = {};
  chosen.forEach((q, i) => { qs['t' + order[i]] = q.id; });
  return qs;
}

/**
 * Tirage du plateau « Petit à petit » : une question par dalle, de la sorte de la dalle
 * (tiles = [{ n, cat }]). Meme priorite que drawFrances : ratees d'abord, puis jamais
 * posees, puis sues ; les plus faciles pres du depart. Renvoie { t1: 'f11a', ... }.
 */
export function drawClase(tiles, { lvl = 1, hist = null } = {}) {
  const st = frStats(hist);
  const pool = FR.filter((q) => q.lvl <= lvl);
  const review = shuffle(pool.filter((q) => st[q.id] && !st[q.id].lastOk)).sort((a, b) => st[b.id].last - st[a.id].last);
  const fresh = spread(pool.filter((q) => !st[q.id]));
  const known = shuffle(pool.filter((q) => st[q.id] && st[q.id].lastOk)).sort((a, b) => st[a.id].last - st[b.id].last);
  const queue = [...review.slice(0, REVIEW_MAX), ...fresh, ...known, ...review.slice(REVIEW_MAX)];
  const order = [...tiles].sort((a, b) => a.n - b.n);
  const used = new Set();
  const qs = {};
  for (const cat of Object.keys(FR_CATS)) {
    const spots = order.filter((t) => t.cat === cat);
    const chosen = queue.filter((q) => q.cat === cat).slice(0, spots.length);
    shuffle(chosen).sort((a, b) => a.lvl - b.lvl);
    chosen.forEach((q, i) => { qs['t' + spots[i].n] = q.id; used.add(q.id); });
  }
  // sorte epuisee a ce niveau : la dalle prend une question d'une autre sorte
  const rest = queue.filter((q) => !used.has(q.id));
  for (const t of order) if (!qs['t' + t.n] && rest.length) qs['t' + t.n] = rest.shift().id;
  return qs;
}

/** « Otra pregunta » en mode francais : une question du niveau, absente du plateau (de la sorte `cat` si possible). */
export function rerollFrances(g, onBoard, cat = '') {
  const lvl = (g && g.frlvl) || 1;
  const seen = new Set((g && g.qseen) || []);
  const all = FR.filter((q) => q.lvl <= lvl && !onBoard.has(q.id));
  const same = cat ? all.filter((q) => q.cat === cat) : [];
  const base = same.length ? same : all;
  const unseen = base.filter((q) => !seen.has(q.id));
  const pool = unseen.length ? unseen : base;
  return pool.length ? pick(pool) : null;
}

// ------------------------------------------------------------------ dalles speciales du plateau « Petit à petit »
// Ids stables : ajouter en fin de liste, ne jamais renumeroter. {o} = prenom de l'autre.

/** « Défi » : un mini reto en francais. A = pour l'apprenante, J = pour le prof. */
export const DEFIS = {
  A: [
    ['da01', 'Cuenta del 1 al 10 en francés, sin parar.'],
    ['da02', 'Señala tres cosas que ves a tu alrededor y dilas en francés.'],
    ['da03', 'Preséntate en francés: tu nombre, de dónde eres y dónde vives.'],
    ['da04', 'Dile a {o} tres cumplidos en francés.'],
    ['da05', 'Pide un café y un croissant en francés, como en una panadería de Bruselas.'],
    ['da06', 'Di los siete días de la semana en francés.'],
    ['da07', 'Di qué hora es ahora mismo… en francés.'],
    ['da08', 'Que {o} te lea este trabalenguas y repítelo: «Un chasseur sachant chasser sait chasser sans son chien.»'],
    ['da09', 'Di cinco colores en francés.'],
    ['da10', 'Describe a {o} en francés con tres adjetivos.'],
    ['da11', 'Di qué desayunaste hoy… en francés (o lo más que puedas).'],
    ['da12', 'Saluda a {o} como en Bélgica: «Salut !» y un solo beso en la mejilla. Después despídete en francés.'],
    ['da13', 'Nombra cinco partes del cuerpo en francés, tocándolas.'],
    ['da14', 'Dile a {o} en francés qué quieres hacer este fin de semana.'],
    ['da15', 'Cuenta de diez en diez hasta 100 en francés. Ojo: en Bélgica 70 es «septante» y 90 es «nonante».'],
    ['da16', 'Di tres comidas que te gustan con «J’aime…» y una que no con «Je n’aime pas…».'],
  ],
  J: [
    ['dj01', 'Enséñale a {o} este trabalenguas y que lo repita: «Les chaussettes de l’archiduchesse sont-elles sèches, archi-sèches ?»'],
    ['dj02', 'Enséñale a {o} una expresión bien belga, por ejemplo «Non, peut-être !» (que quiere decir «¡Claro que sí!»), y que la use en una frase.'],
    ['dj03', 'Dile a {o} una frase en francés, despacio. Tiene que traducirla al español.'],
    ['dj04', 'Descríbele a {o} un objeto de la habitación en francés, sin nombrarlo. Tiene que adivinarlo.'],
    ['dj05', 'Enséñale a {o} tu palabra favorita en francés y cuéntale por qué.'],
    ['dj06', 'Cántale a {o} un pedacito de una canción en francés y explícale qué dice.'],
    ['dj07', 'Hazle a {o} un dictado de tres palabras en francés. Las escribe y tú las corriges.'],
    ['dj08', 'Dile a {o} tres números en francés, entre 1 y 100. Tiene que decirlos en español.'],
    ['dj09', 'Enséñale a {o} a pedir una cerveza en Bruselas: «Une bière, s’il vous plaît !»… y brinden: «Santé !»'],
    ['dj10', 'Dile a {o} un cumplido en francés que todavía no conozca, y explícaselo.'],
    ['dj11', 'Explícale a {o} la diferencia entre «tu» y «vous», con un ejemplo de cada uno.'],
    ['dj12', 'Haz la mímica de un verbo en francés (manger, dormir, danser…). {o} tiene que decirlo en francés.'],
    ['dj13', 'Enséñale a {o} una palabra que solo se dice en Bélgica, por ejemplo «une drache» (un aguacero), y que la repita.'],
    ['dj14', 'Cuéntale a {o} en francés qué hiciste hoy, en tres frases cortas. Tiene que entender al menos una.'],
  ],
};

/** « Chanson » : que faire pendant l'ecoute. Format de MUSIC_TASKS ([id, texte]). */
export const ECOUTES = {
  A: [
    ['ea01', 'Escuchen un minuto de la canción y di tres palabras en francés que hayas reconocido.'],
    ['ea02', 'Escucha el estribillo y repite una frase con tu mejor acento francés.'],
    ['ea03', 'Escucha un minuto y adivina de qué habla la canción. {o} te dice si te acercaste.'],
    ['ea04', 'Escucha un minuto y pregúntale a {o} qué significa una palabra que no entendiste. Después úsala en una frase.'],
    ['ea05', 'Canten juntos el estribillo en francés, aunque sea inventando la letra.'],
    ['ea06', 'Escucha un minuto y dilo en francés: «C’est joyeux» si es alegre, «C’est triste» si es triste. Y explica por qué.'],
  ],
  J: [
    ['ej01', 'Escuchen un minuto de la canción y tradúcele a {o} una frase del estribillo.'],
    ['ej02', 'Escuchen un minuto y enséñale a {o} dos palabras de la canción. Tiene que repetirlas.'],
    ['ej03', 'Cántale a {o} el estribillo y explícale de qué habla la canción.'],
    ['ej04', 'Escuchen un minuto y cuéntale a {o} qué recuerdo te trae esta canción.'],
    ['ej05', 'Párala donde quieras y pregúntale a {o} qué palabra acaba de oír.'],
    ['ej06', 'Bailen juntos un minuto. Después enséñale a {o} cómo se dice «bailar» en francés.'],
  ],
};

/** Chansons belges chantees en francais (ids de SONGS.be dans quiz.js). */
export const CHANSONS_FR = ['mb01', 'mb02', 'mb03', 'mb04', 'mb05', 'mb06', 'mb08', 'mb11', 'mb12', 'mb16', 'mb18', 'mb19', 'mb22', 'mb23', 'mb24'];

/** « Faux ami » : un mot qui ressemble a l'espagnol et veut dire autre chose (on recule de 2). */
export const FAUX_AMIS = [
  ['ff01', '«Constipé» no es «constipado»: es «estreñido». Resfriado se dice «enrhumé».'],
  ['ff02', '«Embrasser» no tiene nada que ver con «embarazar»: es «besar». Embarazada se dice «enceinte».'],
  ['ff03', '«Salir» no es «salir»: es «ensuciar». Salir se dice «sortir».'],
  ['ff04', '«Entendre» no es «entender»: es «oír». Entender se dice «comprendre».'],
  ['ff05', '«Le nombre» no es «el nombre»: es «el número». Tu nombre se dice «ton prénom».'],
  ['ff06', '«Large» no es «largo»: es «ancho». Largo se dice «long».'],
  ['ff07', '«Attendre» no es «atender»: es «esperar». Atender a alguien se dice «s’occuper de».'],
  ['ff08', '«Subir» no es «subir»: es «sufrir» o «aguantar». Subir se dice «monter».'],
  ['ff09', '«La carte» no es «la carta»: es «el mapa» o «el menú». Una carta se dice «une lettre».'],
  ['ff10', '«Débile» no es «débil»: es «tonto». Débil se dice «faible».'],
  ['ff11', '«Le gâteau» no es «el gato»: es «la torta». El gato se dice «le chat».'],
  ['ff12', '«Quitter» no es «quitar»: es «dejar» o «irse de». Quitar se dice «enlever».'],
  ['ff13', '«Discuter» no es «discutir»: es «conversar». Discutir, de pelear, se dice «se disputer».'],
  ['ff14', '«Exprimer» no es «exprimir»: es «expresar». Exprimir una naranja se dice «presser».'],
  ['ff15', '«Pourtant» no es «por tanto»: es «sin embargo». Por tanto se dice «donc».'],
  ['ff16', '«Le sol» no es «el sol»: es «el suelo». El sol se dice «le soleil».'],
  ['ff17', '«L’équipage» no es «el equipaje»: es «la tripulación». El equipaje se dice «les bagages».'],
  ['ff18', '«Rester» no es «restar»: es «quedarse». Restar se dice «soustraire».'],
  ['ff19', '«Contester» no es «contestar»: es «protestar» o «poner en duda». Contestar se dice «répondre».'],
  ['ff20', '«Le timbre» no es «el timbre»: es «la estampilla». El timbre de la puerta se dice «la sonnette».'],
];

const fresh1 = (list, used) => { const c = list.filter(([id]) => !used[id]); return pick(c.length ? c : list); };
/** Tire un defi pour le joueur `k`, hors `used` ({id: 1}) si possible. */
export const drawDefi = (k, used = {}) => fresh1(DEFIS[k] || DEFIS.A, used);
/** Tire un faux ami, hors `used` si possible. */
export const drawFauxAmi = (used = {}) => fresh1(FAUX_AMIS, used);
