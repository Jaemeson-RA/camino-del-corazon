// Banque du plateau « De Bruselas a Caracas » : quiz a 3 options.
// Jaemeson repond sur le Venezuela (ids v…), Alejandra sur la Belgique (ids b…).
// Format : [id, categorie, question, [bonne reponse, fausse, fausse], dato]
// Les ids sont stables (historique Firebase « -quiz ») : ajouter en fin de bloc,
// ne jamais renumeroter ni reutiliser un id.
import { pick } from './util.js?v=202612090035';

export const CATS = {
  historia: { label: 'Historia', icon: '🏛️' },
  geo: { label: 'Geografía', icon: '🗺️' },
  comida: { label: 'Sabores', icon: '🍽️' },
  arte: { label: 'Arte y música', icon: '🎨' },
  gente: { label: 'Gente y deporte', icon: '⭐' },
  costumbres: { label: 'Fiestas', icon: '🎉' },
  idioma: { label: 'Palabras', icon: '💬' },
};

// Pays sur lequel chaque joueur est interroge, et qui en est « l'expert ».
export const LEARNS = { A: 'be', J: 've' };
export const COUNTRIES = {
  be: { name: 'Bélgica', city: 'Bruselas', native: 'J', flag: 'assets/viaje/flag-be.svg' },
  ve: { name: 'Venezuela', city: 'Caracas', native: 'A', flag: 'assets/viaje/flag-ve.svg' },
};

const Q = [
  // ------------------------------------------------------------ Belgica
  ["bh01", "historia", "¿En qué año nació Bélgica como país independiente?", ["1830", "1789", "1914"], "La revolución estalló en Bruselas a la salida de una función de ópera."],
  ["bh02", "historia", "¿De qué país se separó Bélgica al independizarse?", ["De los Países Bajos", "De Francia", "De Alemania"], "Desde 1815 formaba parte del Reino Unido de los Países Bajos."],
  ["bh03", "historia", "¿Quién fue el primer rey de los belgas?", ["Leopoldo I", "Alberto I", "Balduino"], "Era un príncipe alemán y tío de la reina Victoria de Inglaterra."],
  ["bh04", "historia", "¿Qué día es la fiesta nacional de Bélgica?", ["El 21 de julio", "El 14 de julio", "El 11 de noviembre"], "Ese día de 1831 juró el primer rey. Hay desfile y fuegos artificiales en Bruselas."],
  ["bh05", "historia", "¿Qué batalla de 1815, la derrota final de Napoleón, se libró en suelo belga?", ["Waterloo", "Austerlitz", "Trafalgar"], "Waterloo queda a unos 20 km de Bruselas. Una colina con un león domina el campo de batalla."],
  ["bh06", "historia", "¿Cómo se llama el rey actual de Bélgica?", ["Felipe", "Alberto", "Leopoldo"], "Reina desde 2013, cuando abdicó su padre Alberto II. La reina se llama Matilde."],
  ["bh07", "historia", "¿Qué país africano fue colonia belga hasta 1960?", ["El Congo", "Angola", "Kenia"], "Es unas 75 veces más grande que Bélgica."],
  ["bh08", "historia", "¿Qué organización internacional tiene su sede central en Bruselas?", ["La OTAN", "La ONU", "La FIFA"], "Y también las principales instituciones de la Unión Europea: por eso la llaman «la capital de Europa»."],
  ["bh09", "historia", "¿Qué emperador del siglo XVI, también rey de España, nació en Gante?", ["Carlos V", "Felipe II", "Carlomagno"], "Nació en Gante en 1500. En España reinó como Carlos I."],
  ["bh10", "historia", "¿Qué flor recuerda en Bélgica a los soldados de la Primera Guerra Mundial?", ["La amapola", "El tulipán", "La rosa blanca"], "Viene del poema «In Flanders Fields», escrito en el frente de Flandes en 1915."],
  ["bh11", "historia", "Entre 2010 y 2011, Bélgica pasó 541 días sin…", ["gobierno", "lluvia", "cerveza"], "Fue récord mundial en su momento… y el país siguió funcionando."],
  ["bh12", "historia", "¿Cuántos reyes ha tenido Bélgica desde 1831?", ["Siete", "Tres", "Quince"], "Leopoldo I, Leopoldo II, Alberto I, Leopoldo III, Balduino, Alberto II y Felipe."],

  ["bg01", "geo", "¿Cuántos idiomas oficiales tiene Bélgica?", ["Tres", "Uno", "Dos"], "Neerlandés, francés y alemán."],
  ["bg02", "geo", "¿Con cuántos países tiene frontera Bélgica?", ["Cuatro", "Dos", "Seis"], "Francia, Países Bajos, Alemania y Luxemburgo."],
  ["bg03", "geo", "¿Qué mar baña la costa belga?", ["El mar del Norte", "El Mediterráneo", "El mar Báltico"], "La costa mide unos 65 km y un tranvía, el Kusttram, la recorre de punta a punta."],
  ["bg04", "geo", "¿Qué ciudad belga llaman «la Venecia del Norte»?", ["Brujas", "Lieja", "Charleroi"], "Por sus canales. Su centro medieval es Patrimonio de la Humanidad."],
  ["bg05", "geo", "¿Qué ciudad belga es la capital mundial del diamante?", ["Amberes", "Bruselas", "Namur"], "Además tiene uno de los puertos más grandes de Europa."],
  ["bg06", "geo", "¿Cómo se llama la región de bosques y colinas del sur de Bélgica?", ["Las Ardenas", "Los Alpes", "La Selva Negra"], "Ideal para caminar, remar en kayak y comer jamón ahumado."],
  ["bg07", "geo", "¿Cuánto mide el punto más alto de Bélgica?", ["694 metros", "2 694 metros", "4 694 metros"], "Es la Signal de Botrange. ¡El pico Bolívar es siete veces más alto!"],
  ["bg08", "geo", "¿Cuántas veces cabe Bélgica dentro de Venezuela?", ["Unas 30 veces", "Unas 3 veces", "Unas 300 veces"], "Bélgica mide unos 30 700 km², más o menos como el estado Monagas."],
  ["bg09", "geo", "¿En cuántas regiones se divide Bélgica?", ["Tres", "Diez", "Veintitrés"], "Flandes al norte, Valonia al sur y Bruselas-Capital en el medio."],
  ["bg10", "geo", "¿Cuántos habitantes tiene Bélgica, más o menos?", ["Casi 12 millones", "Unos 3 millones", "Unos 45 millones"], "Es uno de los países más densamente poblados de Europa."],
  ["bg11", "geo", "¿Qué río atraviesa Lieja y Namur?", ["El Mosa", "El Rin", "El Sena"], "En francés se llama «la Meuse» y en neerlandés «Maas»."],
  ["bg12", "geo", "¿Qué idioma se habla en Flandes, la mitad norte del país?", ["Neerlandés", "Francés", "Alemán"], "Al neerlandés de Bélgica se le suele llamar «flamenco»."],

  ["bc01", "comida", "¿Con qué salsa se comen tradicionalmente las papas fritas en Bélgica?", ["Mayonesa", "Kétchup", "Salsa de queso"], "Se fríen dos veces y se sirven en un cono de papel."],
  ["bc02", "comida", "¿Cuál es el plato más típico de Bélgica?", ["Mejillones con papas fritas", "Fondue de queso", "Salchichas con chucrut"], "«Moules-frites»: una olla entera de mejillones por persona."],
  ["bc03", "comida", "¿Qué es un «speculoos»?", ["Una galleta de especias", "Un queso fuerte", "Una cerveza oscura"], "Lleva canela y azúcar morena. Es la galletica que acompaña el café."],
  ["bc04", "comida", "¿Qué inventó Jean Neuhaus en Bruselas en 1912?", ["El bombón relleno", "El chocolate con leche", "El chocolate blanco"], "En Bélgica, una «praline» es un bombón relleno."],
  ["bc05", "comida", "Las «carbonnades flamandes» son un guiso de carne cocinado con…", ["cerveza", "vino tinto", "leche"], "Se sirven, claro, con papas fritas."],
  ["bc06", "comida", "¿Qué tiene de especial el gofre (waffle) de Lieja?", ["Trozos de azúcar caramelizado", "Queso derretido por dentro", "Se come siempre salado"], "El de Bruselas es rectangular y ligero; el de Lieja, más denso y dulce."],
  ["bc07", "comida", "¿Qué tradición belga es Patrimonio Inmaterial de la Humanidad desde 2016?", ["La cultura de la cerveza", "El chocolate", "Los gofres"], "Hay más de mil cervezas belgas distintas, y cada una tiene su propio vaso."],
  ["bc08", "comida", "¿Quiénes elaboran las cervezas «trapenses»?", ["Monjes, en sus abadías", "La familia real", "Los mineros de Valonia"], "Chimay, Orval, Westmalle, Rochefort… se hacen dentro del monasterio."],
  ["bc09", "comida", "¿Qué es el «waterzooi», típico de Gante?", ["Un guiso cremoso de pollo o pescado", "Un postre de manzana", "Un licor de hierbas"], "Lleva verduras, crema y yema de huevo."],
  ["bc10", "comida", "¿Qué es un «cuberdon»?", ["Un caramelo en forma de cono", "Un pan de centeno", "Una salchicha"], "Es de frambuesa, morado y líquido por dentro. En Gante lo llaman «naricita»."],
  ["bc11", "comida", "¿A qué fruta sabe la cerveza «kriek»?", ["A cereza", "A manzana", "A durazno"], "Se hace macerando cerezas ácidas en cerveza lambic."],
  ["bc12", "comida", "¿Cómo se llama el puesto donde se compran las papas fritas?", ["Friterie (o fritkot)", "Brasserie", "Chocolaterie"], "Hay miles en todo el país, muchas en un simple quiosco en la plaza."],

  ["ba01", "arte", "¿Quién creó a Tintín?", ["Hergé", "Peyo", "Goscinny"], "«Hergé» son las iniciales de Georges Remi al revés: R. G."],
  ["ba02", "arte", "¿Cómo se llama el perro de Tintín?", ["Milú", "Idéfix", "Rantanplán"], "En francés se llama Milou. Es un fox terrier blanco."],
  ["ba03", "arte", "¿Qué personajes azules creó el dibujante belga Peyo?", ["Los Pitufos", "Los Snorkels", "Los Minions"], "En francés son «les Schtroumpfs»."],
  ["ba04", "arte", "¿Qué pintor belga pintó una pipa con la frase «Esto no es una pipa»?", ["René Magritte", "Salvador Dalí", "Pablo Picasso"], "También pintó hombres con sombrero hongo y manzanas flotando. Tiene su museo en Bruselas."],
  ["ba05", "arte", "¿Qué instrumento inventó el belga Adolphe Sax?", ["El saxofón", "El acordeón", "La trompeta"], "Nació en Dinant, donde hay saxofones gigantes por toda la ciudad."],
  ["ba06", "arte", "¿Qué cantante belga hizo famosa «Ne me quitte pas»?", ["Jacques Brel", "Édith Piaf", "Charles Aznavour"], "Brel nació en Bruselas en 1929."],
  ["ba07", "arte", "¿Qué artista belga canta «Alors on danse» y «Papaoutai»?", ["Stromae", "Angèle", "David Guetta"], "«Stromae» es «maestro» con las sílabas al revés."],
  ["ba08", "arte", "¿En qué ciudad vivió y trabajó el pintor Rubens?", ["Amberes", "París", "Ámsterdam"], "Allí está su casa-taller, la Rubenshuis."],
  ["ba09", "arte", "¿Qué vaquero «más rápido que su sombra» creó el belga Morris?", ["Lucky Luke", "Woody", "El Llanero Solitario"], "Su caballo se llama Jolly Jumper."],
  ["ba10", "arte", "El detective Hércules Poirot, de Agatha Christie, es…", ["belga", "francés", "suizo"], "Y se ofende cada vez que lo confunden con un francés."],
  ["ba11", "arte", "¿Qué estilo hizo famoso en Bruselas el arquitecto Victor Horta?", ["El art nouveau", "El gótico", "El barroco"], "Curvas, hierro y vidrio: varias de sus casas son Patrimonio de la Humanidad."],
  ["ba12", "arte", "¿En qué ciudad está «La Adoración del Cordero Místico», de los hermanos Van Eyck?", ["Gante", "Brujas", "Lovaina"], "Es una de las obras de arte más robadas de la historia."],
  ["ba13", "arte", "¿Qué comisario creó el escritor belga Georges Simenon?", ["Maigret", "Montalbano", "Clouseau"], "Simenon nació en Lieja y escribió cientos de novelas."],

  ["bp01", "gente", "¿En qué deporte fue leyenda Eddy Merckx, «el Caníbal»?", ["Ciclismo", "Boxeo", "Fórmula 1"], "Ganó cinco Tours de Francia y cinco Giros de Italia."],
  ["bp02", "gente", "¿Cómo apodan a la selección belga de fútbol?", ["Los Diablos Rojos", "Los Leones", "La Naranja Mecánica"], "«Les Diables Rouges» o «de Rode Duivels», según el idioma."],
  ["bp03", "gente", "¿En qué puesto terminó Bélgica en el Mundial de Rusia 2018?", ["Tercera", "Campeona", "Eliminada en octavos"], "Su mejor Mundial: eliminó a Brasil y le ganó a Inglaterra el tercer puesto."],
  ["bp04", "gente", "¿Qué actor de acción es «los Músculos de Bruselas»?", ["Jean-Claude Van Damme", "Arnold Schwarzenegger", "Jason Statham"], "Nació en Bruselas en 1960 y practicó karate desde niño antes de hacer cine."],
  ["bp05", "gente", "¿Qué actriz, estrella de «Desayuno en Tiffany's», nació en Bruselas?", ["Audrey Hepburn", "Grace Kelly", "Marilyn Monroe"], "Nació en 1929 en Ixelles, un barrio de Bruselas."],
  ["bp06", "gente", "¿Qué teoría propuso el sacerdote y físico belga Georges Lemaître?", ["El Big Bang", "La relatividad", "La evolución"], "Él lo llamaba «el átomo primitivo». Era profesor en Lovaina."],
  ["bp07", "gente", "¿En qué deporte fueron número 1 del mundo Justine Henin y Kim Clijsters?", ["Tenis", "Golf", "Natación"], "Dos belgas en la cima del tenis en la misma época, a principios de los 2000."],
  ["bp08", "gente", "¿Qué famoso circuito de Fórmula 1 está en las Ardenas belgas?", ["Spa-Francorchamps", "Monza", "Silverstone"], "Con su curva Eau Rouge, es el favorito de muchos pilotos."],
  ["bp09", "gente", "¿En qué posición juega Thibaut Courtois?", ["Portero", "Delantero", "Lateral derecho"], "Mide dos metros y ataja en el Real Madrid."],
  ["bp10", "gente", "¿Qué campeón de Fórmula 1 nació en Hasselt, Bélgica?", ["Max Verstappen", "Lewis Hamilton", "Charles Leclerc"], "Corre con bandera neerlandesa, pero su mamá es belga."],
  ["bp11", "gente", "¿En qué prueba ganó Nafi Thiam tres oros olímpicos seguidos?", ["Heptatlón", "Maratón", "Salto con garrocha"], "Río 2016, Tokio 2020 y París 2024."],
  ["bp12", "gente", "¿En qué deporte ganó Remco Evenepoel dos oros en París 2024?", ["Ciclismo", "Judo", "Esgrima"], "Ganó la contrarreloj y la prueba en ruta."],

  ["bf01", "costumbres", "¿Quién les trae regalos a los niños belgas el 6 de diciembre?", ["San Nicolás", "Los Reyes Magos", "El Niño Jesús"], "Los niños le dejan un zapato, con una zanahoria para su animal."],
  ["bf02", "costumbres", "¿Cuánto mide la estatua del Manneken Pis?", ["Unos 55 centímetros", "Unos 2 metros", "Unos 10 metros"], "Es chiquitico, pero tiene más de mil trajes y lo visten varias veces por semana."],
  ["bf03", "costumbres", "¿De qué está hecha la alfombra gigante que cubre la Grand-Place cada dos años?", ["De flores", "De chocolate", "De encaje"], "Cientos de miles de begonias, durante unos pocos días de agosto."],
  ["bf04", "costumbres", "¿Qué lanzan los «Gilles» en el carnaval de Binche?", ["Naranjas", "Caramelos", "Monedas"], "Recibir una trae suerte. El carnaval es Patrimonio de la Humanidad."],
  ["bf05", "costumbres", "¿Qué representa el Atomium?", ["Un cristal de hierro gigante", "El sistema solar", "Una molécula de agua"], "Ampliado 165 mil millones de veces. Se construyó para la Expo de 1958."],
  ["bf06", "costumbres", "¿Cuántos besos se dan normalmente los belgas al saludarse?", ["Uno", "Dos", "Cuatro"], "Y tres en las grandes ocasiones, como un cumpleaños."],
  ["bf07", "costumbres", "¿Qué festival de música electrónica se celebra en Boom, Bélgica?", ["Tomorrowland", "Coachella", "Lollapalooza"], "Cada verano recibe gente de unos 200 países."],
  ["bf08", "costumbres", "¿Qué se ve pintado en muchas fachadas de Bruselas?", ["Personajes de cómic", "Recetas de cocina", "Retratos de reyes"], "Hay toda una «ruta del cómic» con decenas de murales: Tintín, Lucky Luke, los Pitufos…"],
  ["bf09", "costumbres", "El Manneken Pis tiene una «hermana» en Bruselas. ¿Cómo se llama?", ["Jeanneke Pis", "Mannekina", "Madame Pis"], "Y también hay un perro: Zinneke Pis."],
  ["bf10", "costumbres", "¿Qué combate se representa cada año en el «Doudou» de Mons?", ["San Jorge contra el dragón", "David contra Goliat", "Tintín contra el yeti"], "La gente intenta arrancarle un pelo de la cola al dragón: da suerte todo el año."],
  ["bf11", "costumbres", "¿Qué se conmemora en Bélgica cada 11 de noviembre?", ["El fin de la Primera Guerra Mundial", "La independencia", "El cumpleaños del rey"], "Es feriado: el armisticio de 1918."],
  ["bf12", "costumbres", "¿Qué dulce se regala en Bélgica cuando nace un bebé?", ["Almendras confitadas", "Galletas speculoos", "Bombones de licor"], "Se llaman «dragées» o «suikerbonen» y se reparten a quien visita al recién nacido."],

  ["bi01", "idioma", "En Bélgica, «70» no se dice «soixante-dix», sino…", ["septante", "sextante", "sept-dix"], "Mucho más lógico que el «sesenta-diez» de los franceses."],
  ["bi02", "idioma", "¿Y «90»? En Bélgica se dice…", ["nonante", "novante", "neuf-dix"], "En Francia dicen «quatre-vingt-dix»: cuatro-veinte-diez."],
  ["bi03", "idioma", "Para un estudiante belga, ¿qué es un «kot»?", ["Su cuarto de estudiante", "Un examen difícil", "Una fiesta"], "Quien comparte el kot contigo es tu «cokoteur»."],
  ["bi04", "idioma", "Si un belga dice «il drache», ¿qué está pasando?", ["Llueve a cántaros", "Hace muchísimo calor", "Hay una tranca"], "Y pasa a menudo: en Bélgica llueve unos 200 días al año."],
  ["bi05", "idioma", "¿Cómo se dice «gracias» en neerlandés?", ["Dank u", "Tak", "Grazie"], "«Dank u wel» si quieres decir «muchas gracias»."],
  ["bi06", "idioma", "¿Cómo se dice «buenos días» en neerlandés?", ["Goedemorgen", "Buongiorno", "God morgon"], "La «g» suena como una jota suave."],
  ["bi07", "idioma", "En Bélgica, «le déjeuner» es…", ["el desayuno", "el almuerzo", "la cena"], "Desayuno «déjeuner», almuerzo «dîner» y cena «souper». En Francia, cada palabra se corre una comida."],
  ["bi08", "idioma", "¿Qué es un «GSM» para un belga?", ["El celular", "El carro", "El control remoto"], "En Francia dicen «portable»."],
  ["bi09", "idioma", "En Bruselas, si alguien responde «Non, peut-être!», quiere decir…", ["«¡Claro que sí!»", "«No»", "«No sé»"], "Y «Oui, sans doute!» quiere decir que no. Humor bruselense."],
  ["bi10", "idioma", "¿Cuál es el lema nacional de Bélgica?", ["La unión hace la fuerza", "Libertad, igualdad, fraternidad", "Dios y mi derecho"], "«L'union fait la force», «Eendracht maakt macht»."],
  ["bi11", "idioma", "¿Cómo se dice «te quiero» en neerlandés?", ["Ik hou van jou", "Ich liebe dich", "Jag älskar dig"], "Se pronuncia más o menos «ik jau fan yau»."],
  ["bi12", "idioma", "En Bélgica, el mesero te trae el café y dice «s'il vous plaît». ¿Qué quiere decir?", ["«Aquí tiene»", "«Pague, por favor»", "«¿Algo más?»"], "Viene del neerlandés «alstublieft», que sirve para pedir y para dar."],
  ["bi13", "idioma", "¿Qué muletilla usan los franceses para imitar a los belgas?", ["«Une fois»", "«Oh là là»", "«Voilà voilà»"], "«Tu viens, une fois?» En realidad casi solo se oye en Bruselas."],

  // ---------------------------------------------------------- Venezuela
  ["vh01", "historia", "¿Qué día se firmó el Acta de la Independencia de Venezuela?", ["El 5 de julio de 1811", "El 19 de abril de 1810", "El 24 de junio de 1821"], "Fue la primera colonia española de América en declarar su independencia."],
  ["vh02", "historia", "¿Qué pasó en Caracas el 19 de abril de 1810?", ["El pueblo destituyó al gobernador español", "Nació Simón Bolívar", "Un terremoto destruyó la ciudad"], "El capitán general Emparan preguntó desde el balcón si lo querían… y el padre Madariaga hizo señas de «no»."],
  ["vh03", "historia", "¿Qué batalla de 1821 selló la independencia de Venezuela?", ["Carabobo", "Boyacá", "Ayacucho"], "Fue el 24 de junio. Boyacá liberó a Colombia y Ayacucho, al Perú."],
  ["vh04", "historia", "¿En qué ciudad nació Simón Bolívar?", ["Caracas", "Bogotá", "Cartagena"], "El 24 de julio de 1783. Su casa natal está en el centro de Caracas."],
  ["vh05", "historia", "¿Con qué título se conoce a Simón Bolívar?", ["El Libertador", "El Precursor", "El Gran Mariscal"], "Liberó lo que hoy son Venezuela, Colombia, Ecuador, Perú, Bolivia y Panamá."],
  ["vh06", "historia", "¿Quién creó la bandera tricolor y es llamado «el Precursor»?", ["Francisco de Miranda", "Antonio José de Sucre", "José Antonio Páez"], "Peleó en tres revoluciones y su nombre está grabado en el Arco del Triunfo de París."],
  ["vh07", "historia", "¿De dónde viene el nombre «Venezuela»?", ["De «pequeña Venecia»", "Del nombre de un cacique", "De la diosa Venus"], "Los palafitos del lago de Maracaibo les recordaron Venecia a los exploradores, en 1499."],
  ["vh08", "historia", "¿Qué navegante llegó a Venezuela en 1498 y la llamó «Tierra de Gracia»?", ["Cristóbal Colón", "Fernando de Magallanes", "Hernán Cortés"], "Fue en su tercer viaje: la primera vez que pisó el continente."],
  ["vh09", "historia", "¿Qué país lleva su nombre en honor a Bolívar?", ["Bolivia", "Colombia", "Ecuador"], "Y la moneda venezolana también: el bolívar."],
  ["vh10", "historia", "¿Cuántas estrellas tiene la bandera de Venezuela?", ["Ocho", "Siete", "Diez"], "La octava se añadió en 2006 por la provincia de Guayana, como había pedido Bolívar."],
  ["vh11", "historia", "¿Qué gran república formó Venezuela con Colombia, Ecuador y Panamá hasta 1830?", ["La Gran Colombia", "El Virreinato del Perú", "La Confederación Andina"], "Era el sueño de Bolívar: una sola nación grande y unida."],
  ["vh12", "historia", "¿Quién gobernó Venezuela cuando se separó de la Gran Colombia en 1830?", ["José Antonio Páez", "Simón Bolívar", "Francisco de Miranda"], "Lo llamaban «el Centauro de los Llanos»."],
  ["vh13", "historia", "¿Qué riqueza cambió a Venezuela a partir de 1914, con el pozo Zumaque I?", ["El petróleo", "El oro", "El café"], "Antes del petróleo, el país vivía del café y del cacao."],

  ["vg01", "geo", "¿Cuál es la cascada más alta del mundo?", ["El Salto Ángel", "Las cataratas del Iguazú", "Las cataratas del Niágara"], "979 metros de caída desde el Auyantepuy. Su nombre pemón es Kerepakupai Merú."],
  ["vg02", "geo", "¿Cuál es la montaña más alta de Venezuela?", ["El pico Bolívar", "El pico Humboldt", "El Roraima"], "4 978 metros, en los Andes de Mérida."],
  ["vg03", "geo", "¿Cuál es el río más importante de Venezuela?", ["El Orinoco", "El Amazonas", "El Magdalena"], "Recorre más de 2 000 km y desemboca en un delta enorme."],
  ["vg04", "geo", "¿Qué fenómeno ilumina el cielo del lago de Maracaibo casi todas las noches?", ["El relámpago del Catatumbo", "La aurora boreal", "Las luciérnagas gigantes"], "Tiene el récord Guinness de más relámpagos por kilómetro cuadrado."],
  ["vg05", "geo", "¿Qué isla es «la Perla del Caribe»?", ["Margarita", "Aruba", "Trinidad"], "Su patrona es la Virgen del Valle."],
  ["vg06", "geo", "¿Qué montaña separa a Caracas del mar Caribe?", ["El Ávila", "El Roraima", "El pico Espejo"], "Su nombre indígena es Waraira Repano. Se sube en teleférico."],
  ["vg07", "geo", "¿Cuál es el ave nacional de Venezuela?", ["El turpial", "La guacamaya", "El cóndor"], "Es amarillo-naranja y negro, y canta precioso."],
  ["vg08", "geo", "¿Cuál es el árbol nacional de Venezuela?", ["El araguaney", "El samán", "La ceiba"], "Florece todo amarillo, sin hojas, hacia el final de la sequía."],
  ["vg09", "geo", "¿Qué son los «tepuyes»?", ["Montañas de cima plana", "Ríos subterráneos", "Casas indígenas"], "Están entre las formaciones más antiguas del planeta e inspiraron la película «Up»."],
  ["vg10", "geo", "¿Cómo se llama en Venezuela el roedor más grande del mundo?", ["Chigüire", "Lapa", "Rabipelado"], "En otros países es el capibara. Vive en los Llanos."],
  ["vg11", "geo", "¿Con qué tres países tiene frontera Venezuela?", ["Colombia, Brasil y Guyana", "Colombia, Brasil y Perú", "Colombia, Ecuador y Guyana"], "Y al norte, casi 3 000 km de costa caribeña."],
  ["vg12", "geo", "¿Qué archipiélago venezolano es un parque nacional de aguas turquesa?", ["Los Roques", "Las Galápagos", "San Blas"], "Más de 300 islas y cayos, a unos 40 minutos de avioneta de Caracas."],
  ["vg13", "geo", "¿Qué paisaje inesperado hay junto a la ciudad de Coro?", ["Un desierto de dunas", "Un glaciar", "Un volcán activo"], "Los Médanos de Coro: dunas que el viento mueve sin parar."],
  ["vg14", "geo", "¿Hasta qué altura sube el teleférico de Mérida?", ["Unos 4 765 metros", "Unos 1 500 metros", "Unos 8 000 metros"], "Llega al pico Espejo y es de los más altos y largos del mundo."],
  ["vg15", "geo", "¿Cuál es la flor nacional de Venezuela?", ["La orquídea", "La rosa", "El girasol"], "La «flor de mayo», una orquídea lila que crece en las montañas de la costa."],

  ["vc01", "comida", "¿Qué lleva la arepa «Reina Pepiada»?", ["Pollo, aguacate y mayonesa", "Carne mechada y queso amarillo", "Caraotas y queso blanco"], "Se creó en honor a Susana Duijm, Miss Mundo 1955."],
  ["vc02", "comida", "¿Qué lleva el pabellón criollo?", ["Carne mechada, caraotas, arroz y tajadas", "Pescado frito, yuca y ensalada", "Pollo, papas y maíz"], "Con un huevo frito encima se llama «pabellón a caballo»."],
  ["vc03", "comida", "¿Qué plato navideño venezolano se envuelve en hojas de plátano?", ["La hallaca", "El pan de jamón", "El pernil"], "Hacerlas es un trabajo de toda la familia. Y la mejor siempre es la de mamá."],
  ["vc04", "comida", "¿Qué es un tequeño?", ["Un palito de queso envuelto en masa", "Un dulce de coco", "Un jugo de frutas"], "No hay fiesta venezolana sin tequeños. Dicen que nacieron en Los Teques."],
  ["vc05", "comida", "¿Qué es una cachapa?", ["Una torta de maíz tierno", "Una arepa frita", "Un pescado de río"], "Dulcita, doblada en dos y rellena de queso de mano."],
  ["vc06", "comida", "¿De qué se hace el «papelón con limón»?", ["De panela de caña, agua y limón", "De papaya y limón", "De té negro y limón"], "El papelón es jugo de caña solidificado en forma de cono."],
  ["vc07", "comida", "¿Qué lleva por dentro el pan de jamón de Navidad?", ["Jamón, pasas y aceitunas", "Jamón, queso y piña", "Jamón, huevo y pimentón"], "Nació en una panadería de Caracas hacia 1905."],
  ["vc08", "comida", "¿Qué es la guasacaca?", ["Una salsa de aguacate", "Una sopa de pescado", "Un baile de tambor"], "Con cilantro, ají y vinagre. Va con la parrilla, las empanadas, la yuca…"],
  ["vc09", "comida", "¿Qué lleva una arepa «dominó»?", ["Caraotas negras y queso blanco", "Pollo y aguacate", "Jamón y queso amarillo"], "Negro y blanco, como las fichas del dominó."],
  ["vc10", "comida", "¿De qué se hace la chicha criolla que venden los chicheros?", ["De arroz y leche", "De cebada", "De uva"], "Bien fría, espesa y con canela por encima."],
  ["vc11", "comida", "Si pides un «marrón» en una panadería venezolana, te dan…", ["un café con leche", "un pan dulce", "un refresco"], "Y hay más: negrito, guayoyo, con leche, tetero…"],
  ["vc12", "comida", "¿Qué es un golfeado?", ["Un rollo dulce con papelón y anís", "Una empanada de cazón", "Un trago de ron"], "Se come con una lonja de queso de mano encima."],
  ["vc13", "comida", "¿De qué pueblo costero viene uno de los cacaos más finos del mundo?", ["Chuao", "Tucacas", "Puerto La Cruz"], "Solo se llega en lancha. Los grandes chocolateros se pelean por su cosecha."],
  ["vc14", "comida", "¿Qué son las tajadas?", ["Plátano maduro frito", "Lonjas de tocino", "Tortillas de yuca"], "Dulces y doraditas: el acompañante de casi todo."],
  ["vc15", "comida", "¿Qué es el ponche crema?", ["Un licor cremoso de Navidad", "Un helado de frutas", "Una sopa fría"], "Con leche, huevo y ron. Se toma bien frío en diciembre."],

  ["va01", "arte", "¿Quién escribió la novela «Doña Bárbara»?", ["Rómulo Gallegos", "Gabriel García Márquez", "Arturo Uslar Pietri"], "Además fue presidente de Venezuela en 1948."],
  ["va02", "arte", "¿Qué canción es considerada el «segundo himno» de Venezuela?", ["Alma Llanera", "Caballo Viejo", "Moliendo Café"], "Las fiestas venezolanas suelen terminar cuando suena «Alma Llanera»."],
  ["va03", "arte", "¿Quién compuso «Caballo Viejo»?", ["Simón Díaz", "Oscar D'León", "Franco De Vita"], "El «Tío Simón». De esa canción sale el «Bamboléo» de los Gipsy Kings."],
  ["va04", "arte", "¿Cuál es el baile nacional de Venezuela?", ["El joropo", "La cumbia", "El merengue"], "Se baila zapateando, al son de arpa, cuatro y maracas."],
  ["va05", "arte", "¿Cuántas cuerdas tiene el «cuatro» venezolano?", ["Cuatro", "Seis", "Doce"], "Parece una guitarrita y está en casi toda la música del país."],
  ["va06", "arte", "¿Qué director de orquesta venezolano es famoso en todo el mundo?", ["Gustavo Dudamel", "Plácido Domingo", "Daniel Barenboim"], "Nació en Barquisimeto y se formó en El Sistema."],
  ["va07", "arte", "¿Qué artista creó el piso de colores del aeropuerto de Maiquetía?", ["Carlos Cruz-Diez", "Jesús Soto", "Armando Reverón"], "Pisar ese mosaico es la foto de despedida de muchísimos venezolanos."],
  ["va08", "arte", "¿Qué música del Zulia suena en toda Venezuela en diciembre?", ["La gaita", "El vallenato", "La bachata"], "Con furro, tambora, charrasca y cuatro."],
  ["va09", "arte", "¿Quién fundó «El Sistema» de orquestas juveniles?", ["José Antonio Abreu", "Aldemaro Romero", "Simón Díaz"], "Desde 1975 les ha puesto un instrumento en las manos a cientos de miles de niños."],
  ["va10", "arte", "¿A qué salsero venezolano llaman «el Sonero del Mundo»?", ["Oscar D'León", "Héctor Lavoe", "Rubén Blades"], "El de «Llorarás». Canta mientras baila con su contrabajo."],
  ["va11", "arte", "¿Qué universidad de Caracas es Patrimonio de la Humanidad?", ["La Ciudad Universitaria (UCV)", "La Simón Bolívar", "La Católica Andrés Bello"], "Obra de Carlos Raúl Villanueva, con las «Nubes» de Calder en el Aula Magna."],
  ["va12", "arte", "¿Qué instrumento tocaba Teresa Carreño?", ["El piano", "El violín", "El arpa"], "De niña tocó para Abraham Lincoln en la Casa Blanca. El gran teatro de Caracas lleva su nombre."],
  ["va13", "arte", "¿Cómo empieza el himno nacional de Venezuela?", ["Gloria al bravo pueblo", "Oh, gloria inmarcesible", "Oíd, mortales"], "Las otras dos son los himnos de Colombia y de Argentina."],
  ["va14", "arte", "¿Cómo se llaman las obras de Jesús Soto en las que caminas entre hilos colgantes?", ["Penetrables", "Laberintos", "Cortinas"], "Soto nació en Ciudad Bolívar y es un maestro del arte cinético."],

  ["vp01", "gente", "¿Cuál es el deporte más popular de Venezuela?", ["El béisbol", "El fútbol", "El baloncesto"], "Es el único país de Sudamérica donde la pelota manda más que el fútbol."],
  ["vp02", "gente", "¿Cómo apodan a la selección venezolana de fútbol?", ["La Vinotinto", "La Tricolor", "La Canarinha"], "Por el color de su camiseta."],
  ["vp03", "gente", "¿Qué dos equipos juegan el gran clásico del béisbol venezolano?", ["Leones y Magallanes", "Tiburones y Tigres", "Águilas y Cardenales"], "Leones del Caracas contra Navegantes del Magallanes: los «eternos rivales»."],
  ["vp04", "gente", "¿En qué prueba es Yulimar Rojas campeona olímpica y récord mundial?", ["Salto triple", "100 metros planos", "Lanzamiento de jabalina"], "Oro en Tokio 2020. Su récord: 15,74 metros."],
  ["vp05", "gente", "¿Qué pelotero venezolano ganó la Triple Corona en 2012?", ["Miguel Cabrera", "José Altuve", "Félix Hernández"], "Nadie lo lograba en las Grandes Ligas desde 1967."],
  ["vp06", "gente", "¿Qué venezolano fue el Jugador Más Valioso de la Liga Nacional en 2023?", ["Ronald Acuña Jr.", "Salvador Pérez", "Gleyber Torres"], "El primero de la historia con 40 jonrones y 70 bases robadas en una temporada."],
  ["vp07", "gente", "¿Qué inventó el científico venezolano Humberto Fernández-Morán?", ["El bisturí de diamante", "El marcapasos", "El horno microondas"], "Hasta trabajó con la NASA en el programa Apolo."],
  ["vp08", "gente", "¿A quién llaman «el médico de los pobres», canonizado en 2025?", ["José Gregorio Hernández", "Jacinto Convit", "Luis Razetti"], "Es el primer santo venezolano, junto con la madre Carmen Rendiles."],
  ["vp09", "gente", "¿Cuántas coronas de Miss Universo ha ganado Venezuela?", ["Siete", "Dos", "Doce"], "Solo Estados Unidos tiene más."],
  ["vp10", "gente", "¿Contra qué enfermedad desarrolló una vacuna el doctor Jacinto Convit?", ["La lepra", "La malaria", "La gripe"], "Vivió 100 años y trabajó casi hasta el final."],
  ["vp11", "gente", "¿Qué piloto venezolano ganó un Gran Premio de Fórmula 1 en 2012?", ["Pastor Maldonado", "Johnny Cecotto", "Ernesto Viso"], "Fue en España, con un Williams, por delante de Fernando Alonso."],
  ["vp12", "gente", "¿A qué se dedica la venezolana Carolina Herrera?", ["Al diseño de moda", "A la pintura", "Al cine"], "Nació en Caracas. Sus perfumes y vestidos se venden en todo el mundo."],
  ["vp13", "gente", "¿En qué deporte ganó Venezuela su primer oro olímpico, en 1968?", ["Boxeo", "Natación", "Béisbol"], "Lo ganó Francisco «Morochito» Rodríguez, en México."],
  ["vp14", "gente", "¿Quién es el máximo goleador de la historia de la Vinotinto?", ["Salomón Rondón", "Juan Arango", "Josef Martínez"], "Lo apodan «el Gladiador»."],

  ["vf01", "costumbres", "¿Quién les trae los regalos de Navidad a los niños venezolanos?", ["El Niño Jesús", "Papá Noel", "Los Reyes Magos"], "Los niños le escriben su cartica y los regalos aparecen el 24 a medianoche."],
  ["vf02", "costumbres", "¿Quiénes bailan con máscaras el día de Corpus Christi en San Francisco de Yare?", ["Los Diablos Danzantes", "Los Reyes Magos", "Los Santos Inocentes"], "Vestidos de rojo, se rinden ante el Santísimo. Son Patrimonio de la Humanidad."],
  ["vf03", "costumbres", "¿En qué ciudad sale la procesión de la Divina Pastora cada 14 de enero?", ["Barquisimeto", "Maracaibo", "Valencia"], "Es una de las procesiones más grandes del mundo: millones de personas."],
  ["vf04", "costumbres", "¿Cómo llaman con cariño a la Virgen de Chiquinquirá en el Zulia?", ["La Chinita", "La Morenita", "La Pastora"], "Su feria es en noviembre, en Maracaibo, con gaitas hasta el amanecer."],
  ["vf05", "costumbres", "¿Quién es la patrona de Venezuela?", ["La Virgen de Coromoto", "La Virgen del Valle", "La Virgen de Guadalupe"], "Se le apareció al cacique Coromoto en 1652, cerca de Guanare."],
  ["vf06", "costumbres", "¿Qué hacen los niños en las «patinatas» de diciembre?", ["Patinar en la calle", "Cantar en la iglesia", "Volar papagayos"], "Se cierran calles para que patinen, a menudo después de las misas de aguinaldo."],
  ["vf07", "costumbres", "En las bolas criollas, ¿cómo se llama la bolita a la que hay que acercarse?", ["El mingo", "El boliche", "La perla"], "Se juega en equipos, con bolas rojas y verdes… y una cervecita en la mano."],
  ["vf08", "costumbres", "¿Qué le pide un venezolano a sus padres, tíos y abuelos al saludarlos?", ["La bendición", "Permiso", "Un abrazo"], "«¡Bendición, mamá!» — «Dios te bendiga, mi amor»."],
  ["vf09", "costumbres", "¿Qué es la «hora loca» en una fiesta venezolana?", ["El momento de máscaras, pitos y cotillón", "La hora de irse a casa", "El brindis de los novios"], "Llega de madrugada, cuando la fiesta empieza a decaer… y la revive."],
  ["vf10", "costumbres", "¿Qué muñeco se quema el Domingo de Resurrección?", ["El de Judas", "El del Año Viejo", "El del Carnaval"], "Suele parecerse a algún personaje del que todo el mundo quiere quejarse."],
  ["vf11", "costumbres", "¿Qué canción se canta en los cumpleaños venezolanos?", ["«Ay, qué noche tan preciosa»", "«Las mañanitas»", "«Alma Llanera»"], "Es laaarga: se canta entera antes de soplar las velas."],
  ["vf12", "costumbres", "En Año Nuevo, ¿para qué sale la gente corriendo con una maleta a medianoche?", ["Para viajar mucho ese año", "Para atraer dinero", "Para mudarse pronto"], "También se comen doce uvas y hay quien usa ropa interior amarilla."],
  ["vf13", "costumbres", "¿Qué pueblo minero tiene un carnaval de calipso, Patrimonio de la Humanidad?", ["El Callao", "Carúpano", "Choroní"], "Con madamas, diablos y «medio pintos» que te manchan si no les das una moneda."],
  ["vf14", "costumbres", "¿Qué es el liquiliqui?", ["El traje típico de los llaneros", "Un dulce de leche", "Un tambor"], "Chaqueta de cuello cerrado y pantalón del mismo color. Se usa hasta para casarse."],

  ["vi01", "idioma", "¿Qué significa «chamo»?", ["Muchacho", "Jefe", "Carro"], "«¡Chamo!» sirve también para llamar a cualquier amigo."],
  ["vi02", "idioma", "¿Qué es un «pana»?", ["Un amigo", "Un pan dulce", "Un policía"], "«Ese es mi pana» = ese es mi amigo de verdad."],
  ["vi03", "idioma", "Si algo está «chévere», está…", ["genial", "dañado", "carísimo"], "La palabra más venezolana que hay."],
  ["vi04", "idioma", "¿Qué son las «cotufas»?", ["Palomitas de maíz", "Medias gruesas", "Cosquillas"], "Dicen que viene del inglés «corn to fry»."],
  ["vi05", "idioma", "¿Qué es un «cambur»?", ["Una banana", "Un autobús", "Un billete"], "Ojo: el plátano es el grande, el que se fríe."],
  ["vi06", "idioma", "¿Qué son las «caraotas»?", ["Frijoles", "Zanahorias", "Caras largas"], "Negras, y con su debate eterno: ¿con azúcar o sin azúcar?"],
  ["vi07", "idioma", "¿Qué fruta es la «patilla»?", ["La sandía", "La piña", "El durazno"], "Nada que ver con las patillas de la barba."],
  ["vi08", "idioma", "¿Qué fruta es la «parchita»?", ["El maracuyá", "La mandarina", "La guayaba"], "El jugo de parchita es un clásico."],
  ["vi09", "idioma", "En Venezuela, ¿qué es un «pitillo»?", ["Una pajita para beber", "Un cigarrillo", "Un silbato"], "En España sí es un cigarrillo. ¡Cuidado con los malentendidos!"],
  ["vi10", "idioma", "¿Qué fruta es la «lechosa»?", ["La papaya", "El coco", "La guanábana"], "Con ella se hace el dulce de lechosa de Navidad."],
  ["vi11", "idioma", "Si un venezolano amanece «enratonado», tiene…", ["resaca", "hambre", "gripe"], "Tener «ratón» es pagar la fiesta de anoche."],
  ["vi12", "idioma", "«Echarle los perros» a alguien es…", ["coquetearle", "regañarlo", "perseguirlo"], "¿Quién le echó los perros a quién en esta pareja?"],
  ["vi13", "idioma", "Si un amigo te dice «dame la cola», te pide…", ["que lo lleves en tu carro", "pegamento", "que le guardes el puesto"], "«Dar la cola» es llevar a alguien de pasada."],
  ["vi14", "idioma", "¿Qué quiere decir «¡Épale!»?", ["¡Hola!", "¡Cuidado!", "¡Adiós!"], "«¡Épale, mi pana! ¿Qué más?»"],
  ["vi15", "idioma", "En Caracas, «burda» significa…", ["muchísimo", "feo", "mentira"], "«Está burda de bueno» = está buenísimo."],
  ["vi16", "idioma", "¿Qué son los «corotos»?", ["Las cosas, los cachivaches", "Los zapatos viejos", "Los vecinos"], "«Recoge tus corotos» = recoge tus cosas."],
  ["vi17", "idioma", "¿De qué ciudad es típica la exclamación «¡Na' guará!»?", ["Barquisimeto", "Maracaibo", "Mérida"], "Sirve para todo: sorpresa, alegría, susto…"],
  ["vi18", "idioma", "Un «catire» es alguien…", ["rubio", "tacaño", "muy alto"], "O sea, Jaemeson."],
  ["vi19", "idioma", "Una «guachafita» es…", ["un desorden divertido", "una sopa de pescado", "una hamaca"], "Bulla, chistes y relajo: lo contrario de la seriedad."],
];

export const QUIZ = Q.map(([id, cat, q, opts, fact]) => ({ id, cat, q, opts, fact, country: id[0] === 'b' ? 'be' : 've' }));
export const QZBY = Object.fromEntries(QUIZ.map((q) => [q.id, q]));

// Tire une question du pays et de la categorie, hors `seen` si possible.
export function drawQuiz(country, cat, seen = [], avoid = []) {
  const pool = QUIZ.filter((q) => q.country === country && q.cat === cat);
  const s = new Set(seen);
  const a = new Set(avoid);
  let cand = pool.filter((q) => !s.has(q.id) && !a.has(q.id));
  if (!cand.length) cand = pool.filter((q) => !a.has(q.id));
  if (!cand.length) cand = pool;
  return pick(cand);
}

// Champs de carte pour une question : options melangees, index de la bonne.
export function quizFields(q) {
  const order = [0, 1, 2];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    q: q.q, opts: order.map((i) => q.opts[i]), ci: order.indexOf(0), fact: q.fact,
    cat: q.cat, country: q.country, qid: q.id, label: CATS[q.cat].label,
  };
}

// Retos culturels : celui qui tombe dessus joue avec le pays de l'autre.
// {o} = prenom de l'autre joueur.
export const RETOS_CULT = {
  be: [
    ['kb01', 'Di tres veces seguidas, sin reírte: «septante-sept speculoos».'],
    ['kb02', 'Imita la pose del Manneken Pis durante 5 segundos (con ropa, por favor).'],
    ['kb03', 'Pide unas papas fritas con mayonesa en francés, como en una friterie de Bruselas.'],
    ['kb04', 'Canta un trocito de «Alors on danse» de Stromae… o invéntalo con mucha actitud.'],
    ['kb05', 'Dile a {o} «te quiero» en neerlandés: «Ik hou van jou».'],
    ['kb06', 'Di en francés de Bélgica, sin equivocarte: 70, 80 y 90.'],
    ['kb07', 'Nombra tres cosas típicas de Bélgica en 10 segundos.'],
    ['kb08', 'Brinda a la belga con {o}: mirándole a los ojos y diciendo «Santé!».'],
    ['kb09', 'Pídele a {o} una palabra en neerlandés y repítela tres veces con buen acento.'],
  ],
  ve: [
    ['kv01', 'Baila 10 segundos de joropo (o lo que tú creas que es el joropo).'],
    ['kv02', 'Di con tu mejor acento venezolano: «¡Épale, chamo! ¿Qué más? Todo chévere».'],
    ['kv03', 'Pídele la bendición a {o} como si fuera tu abuela venezolana.'],
    ['kv04', 'Canta el comienzo de «Ay, qué noche tan preciosa»… o tararéalo.'],
    ['kv05', 'Nombra tres rellenos de arepa en 10 segundos.'],
    ['kv06', 'Di tres frutas con su nombre venezolano.'],
    ['kv07', 'Suelta un «¡Na\' guará!» bien sentido, como un auténtico guaro.'],
    ['kv08', 'Imita a {o} cuando habla con su familia por teléfono.'],
    ['kv09', 'Pídele a {o} una palabra venezolana nueva y úsala en una frase.'],
  ],
  both: [
    ['kc01', 'Enséñale a {o} una expresión de tu país que todavía no conozca.'],
    ['kc02', 'Tararea una canción de tu país: {o} tiene que adivinar cuál es.'],
    ['kc03', 'Describe en 20 segundos tu lugar favorito de tu país, para que a {o} le den ganas de ir.'],
    ['kc04', 'Cuéntale a {o} un recuerdo de tu infancia ligado a una comida de tu país.'],
  ],
};

// Tire un reto culturel pour `country`, hors `used` ({id: 1}) si possible.
export function drawReto(country, used = {}) {
  const pool = [...RETOS_CULT[country], ...RETOS_CULT.both];
  const cand = pool.filter(([id]) => !used[id]);
  return pick(cand.length ? cand : pool);
}

// ------------------------------------------------------------------ carte « Música »
// Chansons du pays de l'autre, lues dans le lecteur YouTube integre a la carte.
// Format : [id, titre, artiste, annee (0 = non affichee), id de la video YouTube, dato, 'i' si instrumental]
// Ids stables : ajouter en fin de bloc, ne jamais renumeroter.
export const SONGS = {
  be: [
    ['mb01', 'Alors on danse', 'Stromae', 2009, 'VHoT4N43jK8', '«Stromae» es «maestro» con las sílabas al revés. Con esta canción fue n.º 1 en media Europa.'],
    ['mb02', 'Papaoutai', 'Stromae', 2013, 'oiKj0Z_Xnjc', 'El título suena como «Papa, où t’es ?» («Papá, ¿dónde estás?»). El padre de Stromae, ruandés, murió en el genocidio de 1994.'],
    ['mb03', 'Formidable', 'Stromae', 2013, 'S_xH7noaqTA', 'El videoclip se grabó con cámara oculta en Bruselas: Stromae se hizo el borracho en la parada de tranvía de Louise.'],
    ['mb04', 'Ne me quitte pas', 'Jacques Brel', 1959, 'oR_SZR_tmxM', 'Brel nació en Schaerbeek, en Bruselas. Es una de las canciones en francés más versionadas del mundo.'],
    ['mb05', 'Balance ton quoi', 'Angèle', 2018, 'Hi7Rx3En7-k', 'Angèle es de Bruselas y hermana del rapero Roméo Elvis. Esta canción se volvió un himno contra el machismo.'],
    ['mb06', 'Bruxelles je t’aime', 'Angèle', 2021, 'a79iLjV-HKw', 'Una declaración de amor a su ciudad, que echa de menos cuando está en París. Hasta menciona las tensiones entre flamencos y francófonos.'],
    ['mb07', 'Pump Up the Jam', 'Technotronic', 1989, '9EcjWd-O4jI', 'Nació en Bélgica en plena ola del «new beat» y llegó al n.º 2 en Estados Unidos.'],
    ['mb08', 'Ça plane pour moi', 'Plastic Bertrand', 1977, 'Ln31raI2ezY', 'Punk belga que dio la vuelta al mundo. Años después se supo que la voz del disco era la del productor, Lou Deprijck.'],
    ['mb09', 'Are You With Me', 'Lost Frequencies', 2014, 'VjHMDlAPMUw', 'Lost Frequencies es Felix De Laet, un DJ de Bruselas. Con este tema fue el primer belga n.º 1 en el Reino Unido.'],
    ['mb10', 'Somebody That I Used to Know', 'Gotye', 2011, '8UVNT4wvIGY', 'Gotye nació en Brujas y creció en Australia. Su nombre artístico viene de «Gauthier», su nombre en francés.'],
    ['mb11', 'Tombe la neige', 'Adamo', 1963, 'oNLmwz8A9_I', 'Salvatore Adamo nació en Sicilia y creció en Bélgica, donde su padre era minero. Grabó esta canción en varios idiomas, hasta en japonés.'],
    ['mb12', 'Dominique', 'Sœur Sourire', 1963, 'Un_P5dyRfrY', 'La cantaba una monja belga, Sœur Sourire. Fue n.º 1 en Estados Unidos a finales de 1963.'],
    ['mb13', 'Mad About You', 'Hooverphonic', 2000, 'xVKGXgHDMvQ', 'Hooverphonic es de Sint-Niklaas, en Flandes. Representó a Bélgica en Eurovisión 2021.'],
    ['mb14', 'Minor Swing', 'Django Reinhardt', 1937, 'uTlo809EIlo', 'Django nació en Liberchies, Bélgica, en una caravana gitana. Tras un incendio tocaba con solo dos dedos útiles en la mano izquierda.', 'i'],
    ['mb15', 'Bluesette', 'Toots Thielemans', 1962, 'yKnG_9q4crA', 'Toots nació en los Marolles, el barrio popular de Bruselas. Tocaba la armónica y silbaba a la vez que la guitarra.', 'i'],
    ['mb16', 'J’aime la vie', 'Sandra Kim', 1986, 'AT3c41gi3B4', 'La única victoria de Bélgica en Eurovisión. Sandra Kim tenía 13 años: sigue siendo la ganadora más joven.'],
    ['mb17', 'Nah Neh Nah', 'Vaya Con Dios', 1990, '7LUm-E4GPU8', 'Un grupo de Bruselas con nombre en español. La voz es la de Dani Klein.'],
    ['mb18', 'Tata Yoyo', 'Annie Cordy', 1980, 'rKOup6j8B34', 'Annie Cordy nació en Laeken, en Bruselas. El rey la nombró baronesa.'],
    ['mb19', 'Bruxelles', 'Jacques Brel', 1962, 'aZlPYZ7onXM', 'Brel canta la Bruselas de 1900 y hasta inventa un verbo: «bruxeller».'],
    ['mb20', 'Raggamuffin', 'Selah Sue', 2010, '-IunmW3wI5Q', 'Selah Sue creció cerca de Lovaina. Mezcla soul y reggae, y canta en inglés.'],
    ['mb21', 'Rhythm Inside', 'Loïc Nottet', 2015, '5c_rUBH52C4', 'Con esta canción Bélgica quedó 4.ª en Eurovisión 2015. Loïc tenía 19 años.'],
    ['mb22', 'Je t’aime', 'Lara Fabian', 1997, 'bVvkcaY5khc', 'Lara Fabian nació en Etterbeek, en Bruselas, de padre belga y madre siciliana.'],
    ['mb23', 'Santé', 'Stromae', 2021, 'P3QS83ubhHE', 'Un brindis por los que trabajan mientras los demás están de fiesta.'],
    ['mb24', 'Quand on n’a que l’amour', 'Jacques Brel', 1956, 'Vl3k5cwQ94Y', 'El primer gran éxito de Brel: un himno al amor como única arma.'],
  ],
  ve: [
    ['mv01', 'Caballo viejo', 'Simón Díaz', 1980, 'uotJrjQ6tKw', 'Una de las canciones venezolanas más versionadas. Los Gipsy Kings la metieron en su «Bamboléo».'],
    ['mv02', 'Alma llanera', 'Orquesta Sinfónica Simón Bolívar · Gustavo Dudamel', 1914, 'oLfWPHZzJdQ', 'Es el «segundo himno» de Venezuela. Nació en 1914 dentro de una zarzuela y se toca para cerrar las fiestas.', 'i'],
    ['mv03', 'Moliendo café', 'Hugo Blanco', 1961, 'p0x1V4gY8RA', 'Tiene cientos de versiones en todo el mundo. La hinchada de Boca Juniors la canta en la cancha.', 'i'],
    ['mv04', 'Llorarás', 'Oscar D’León con la Dimensión Latina', 1975, 'gxlB1B9emDc', 'Oscar D’León fue taxista en Caracas antes de la fama. Canta mientras toca el bajo… y baila con él.'],
    ['mv05', 'Un buen perdedor', 'Franco De Vita', 1984, 'XuCd3Qj6C08', 'Franco De Vita nació en Caracas, hijo de inmigrantes italianos.'],
    ['mv06', 'Tan enamorados', 'Ricardo Montaner', 1988, 'QTYJkS6bTOQ', 'Montaner nació en Argentina y creció en Maracaibo. Esta balada es la versión de un tema italiano.'],
    ['mv07', 'Niña bonita', 'Chino & Nacho', 2010, 'Oe1fRwgGu5E', 'El disco de esta canción, «Mi niña bonita», ganó un Latin Grammy en 2010.'],
    ['mv08', 'Colgando en tus manos', 'Carlos Baute con Marta Sánchez', 2008, 'qExd-3oCTl4', 'Carlos Baute es caraqueño. Este dúo fue n.º 1 en España durante meses.'],
    ['mv09', 'Me rehúso', 'Danny Ocean', 2016, 'LbKcHy9cav0', 'La escribió al emigrar de Caracas a Miami, pensando en la novia que dejaba atrás.'],
    ['mv10', 'Feriado', 'Rawayana', 0, 'ASWXB7seEj0', 'Rawayana es de Caracas y llama a su estilo «trippy pop». Ganó un Grammy en 2025.'],
    ['mv11', 'Mentiras', 'Los Amigos Invisibles', 2009, '6g-qZIktAtc', 'Banda caraqueña de funk y disco. Los descubrió David Byrne, de Talking Heads.'],
    ['mv12', 'Tiembla', 'Desorden Público', 1994, 'mdhtB668b0E', 'La gran banda de ska de Venezuela, activa desde 1985.'],
    ['mv13', 'La grey zuliana', 'Ricardo Aguirre', 1968, 'SdAmu7YhQHs', 'Es el himno de la gaita zuliana, la música de la Navidad venezolana. A Ricardo Aguirre lo llaman «el Monumental».'],
    ['mv14', 'Lo eres todo', 'Guaco', 0, '9K-52HzMJgA', 'Guaco nació en Maracaibo como grupo de gaita y hoy es «la Súper Banda de Venezuela».'],
    ['mv15', 'Agárrense de las manos', 'José Luis Rodríguez «El Puma»', 0, 'qCRZysxi60Q', 'Su apodo, «El Puma», viene de un personaje que interpretó en una telenovela.'],
    ['mv16', 'Manantial de corazón', 'Yordano', 1984, '_eK3n4f_2Qs', 'Yordano nació en Roma y creció en Caracas. Su hermano Evio fundó Adrenalina Caribe.'],
    ['mv17', 'Woman del Callao', 'Un Solo Pueblo', 0, 'A3yR5fxiIoM', 'Es un calipso de El Callao, cuyo carnaval es Patrimonio de la Humanidad. Mezcla español e inglés.'],
    ['mv18', 'La muerte del Rucio Moro', 'Reynaldo Armas', 0, 'staveuRJdFE', 'Un pasaje llanero que llora a un caballo. A Reynaldo Armas lo llaman «el Cardenal Sabanero».'],
    ['mv19', 'Una fan enamorada', 'Servando y Florentino', 1997, '0zIt81EicKs', 'Servando y Florentino son hermanos, hijos del cantautor Alí Primera.'],
    ['mv20', 'Ay, qué noche tan preciosa', 'El cumpleaños venezolano', 0, 'xWD5u5p-vhw', 'En Venezuela se canta entera antes de soplar las velas… y es larga. La compuso Luis Cruz.'],
    ['mv21', 'Ojos marrones', 'Lasso', 2022, '2BabCBQysrU', 'Lasso es caraqueño. La canción se hizo viral en TikTok en 2022.'],
    ['mv22', 'Cerro Ávila', 'Ilan Chester', 0, 'zTIo7ROCSp8', 'Le canta a la montaña que separa Caracas del mar. Su nombre indígena es Waraira Repano.'],
    ['mv23', 'Veneka', 'Rawayana & Akapellah', 2024, 'mjJ8nM_YoYs', 'Le da la vuelta a un insulto contra las venezolanas emigradas y lo vuelve orgullo.'],
    ['mv24', 'Tonada de luna llena', 'Simón Díaz', 0, 'htszY_XK87A', 'Las tonadas son los cantos de ordeño de los Llanos. Caetano Veloso grabó esta.'],
    ['mv25', 'María Antonia', 'Gualberto Ibarreto', 0, 'nBTL5ddzuUI', 'Gualberto Ibarreto es la gran voz del oriente venezolano.'],
    ['mv26', 'Pajarillo verde', 'Cecilia Todd', 0, 'smWN1AahT74', 'Cecilia Todd se acompaña con el cuatro, el instrumento nacional de Venezuela.'],
    ['mv27', 'Báilame', 'Nacho', 2017, 'a1J44C-PZ3E', 'Nacho es de Lechería. Fue su primer gran éxito en solitario, después de Chino & Nacho.'],
    ['mv28', 'Me lo merezco', 'Elena Rose', 0, 'vhUUoo1hfs4', 'Elena Rose nació en Miami y creció entre Venezuela y Puerto Rico. Antes escribía éxitos para otros artistas.'],
  ],
};

// Mini retos pour ecouter ensemble : [id, texte, 1 si la chanson doit avoir des paroles]. {o} = prenom de l'autre.
export const MUSIC_TASKS = [
  ['mt01', 'Escuchen juntos un minuto de la canción y dile a {o} en tres palabras qué te hace sentir.'],
  ['mt02', 'Baila 30 segundos de esta canción… y saca a bailar a {o}.'],
  ['mt03', 'Escucha un minuto y luego tararea la melodía sin la música.'],
  ['mt04', 'Escucha un minuto y adivina de qué habla la canción. {o} te dice si te acercaste.', 1],
  ['mt05', 'Ponle una nota del 1 al 10 a la canción y defiéndela ante {o}.'],
  ['mt06', 'Repite una frase del estribillo con tu mejor acento.', 1],
  ['mt07', 'Pregúntale a {o} qué recuerdo le trae esta canción, y escúchalo hasta el final.'],
  ['mt08', 'Escucha un minuto con los ojos cerrados y describe el videoclip que te imaginas.'],
  ['mt09', 'Inventa un paso de baile para esta canción y enséñaselo a {o}.'],
  ['mt10', '¿En qué momento del día pondrías esta canción? Escúchala un rato y convence a {o}.'],
  ['mt11', 'Canten juntos el estribillo, aunque sea inventando la letra.', 1],
  ['mt12', 'Escucha un minuto y nombra tres instrumentos o sonidos que reconozcas.'],
];

// Tire une chanson de `country` et un mini reto, hors `used` ({id: 1}) si possible.
// only = ids permis (plateau du francais : chansons en francais), tasks = autre liste de mini retos.
export function drawSong(country, used = {}, { only = null, tasks: list = MUSIC_TASKS } = {}) {
  const pool = SONGS[country].filter(([id]) => !only || only.includes(id));
  const cand = pool.filter(([id]) => !used[id]);
  const [id, t, a, y, yt, fact, inst] = pick(cand.length ? cand : pool);
  const tasks = list.filter(([, , lyr]) => !(inst && lyr));
  const free = tasks.filter(([tid]) => !used[tid]);
  const [tid, task] = pick(free.length ? free : tasks);
  return { id, tid, task, fact, mus: { id, yt, t, a, y } };
}

// Bilan par joueur a partir de l'historique permanent ({ id: { qid, by, ok, at, g } }).
export function quizStats(hist) {
  const out = { A: {}, J: {} };
  const rows = Object.values(hist || {}).filter((r) => r && QZBY[r.qid] && out[r.by]).sort((a, b) => (a.at || 0) - (b.at || 0));
  for (const r of rows) {
    const e = out[r.by][r.qid] || (out[r.by][r.qid] = { ok: 0, ko: 0, last: 0, lastOk: false });
    if (r.ok) e.ok += 1; else e.ko += 1;
    e.last = r.at || 0;
    e.lastOk = !!r.ok;
  }
  return out;
}
