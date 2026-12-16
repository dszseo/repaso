// Mecanografía: lecciones en orden. Cada lección enseña unas teclas nuevas y tiene cuatro ejercicios
// (teclas, mezcla, palabras y un texto). Las de la 1 a la 8 solo usan minúsculas sin tilde;
// luego vienen mayúsculas, coma y punto, tildes y, al final, textos normales.

export type TipoEjercicio = 'teclas' | 'mezcla' | 'palabras' | 'texto'

export interface Leccion {
  id: string
  titulo: string
  /** teclas nuevas (minúsculas) */
  nuevas: string[]
  explicacion: string
  /** texto final de la lección */
  texto?: string
  /** solo la lección de textos */
  textos?: { titulo: string; texto: string }[]
  modo?: 'mayus' | 'puntuacion' | 'tildes'
}

// Palabras de uso corriente (comprobadas con el diccionario). Cada lección usa las que se pueden
// escribir con las teclas que ya conoce.
export const PALABRAS = `
sal sala salas las la da das ala alas falla fallas falda faldas salsa dada faja
de el se si sed seda fe fea fiel idea ideas ida dile dije deja deje silla sillas fila filas isla islas
sea seis lee lees sale salida desde lado lados ella ellas
sur rueda ruedas sus usa usar sudar duda dudas duro dura rara raro risa risas leer real rey aire
faro faros fuera fuerte arde arder dudar serio seria sierra furia jarra jarras ruido
todo toda todos todas tos tu tus te tierra tarde tardes taller toro toros tela otro otra otros oro
olor lodo loro oso osos ola olas osa rato ratos ruta rutas alto alta salto saltar susto suelo sol
sola solo tiro foto fotos fresa fresas feo dato datos lata latas tarta tartas fruta frutas dos
otoño año años sueño sueños dueño
gato gatos gota gotas hoja hojas hora horas hola huerto hielo hilo hija hijo hijos hijas hada hadas
hogar higo higos agua lago lagos lugar fuego juego juegos jugar jugo sigue gorra gorro gallo gallina
gusta gusto hoguera
noche noches mano manos mesa mesas mar cama camas casa casas cine coche coches cosa cosas cara
comer come comida cuento cuentos cuatro cinco once nada nadar nadie nunca menos mucho mucha muchos
mismo mundo madre monte noticia luna lunas camino caminos ciudad canto mono monos nieve nieto nieta
cielo mercado escena tienda cocina marcha semana semanas mochila
pato patos perro perros pan papel pera peras playa playas pelota pelotas pie pies plato platos
pueblo vaca vacas vida vaso vasos verde verano viento ventana ventanas voy vamos vuelo yate ya yo
yema puerta puertas parque parques pino pinos pluma plumas paseo payaso vela velas uva uvas oveja
ovejas viaje viajes nuevo nueva playa mayo rayo joya joyas suave leyenda leyendas
barco barcos boca bola bolas bosque bosques bueno buena zapato zapatos zorro zorros queso quesos
que quien quiero taza tazas pez azul azules zumo nariz luz vez cruz bici caballo caballos abuelo
abuela beber brazo brazos lobo lobos kiwi taxi examen extra boxeo querer quedar bonito bonita
biblioteca cabeza pizarra plaza plazas raqueta tabla
`.trim().split(/\s+/)

export const NOMBRES = `Ana Luis Marta Pablo Elena Hugo Sara Daniel Lucas Irene Carlos Julia Diego Laura
Toledo Cuenca Madrid Sevilla Valencia Bilbao Granada Europa Tajo Teide`.split(/\s+/)

export const CON_TILDE = `está también árbol lápiz jardín rincón canción camión ratón león café sofá mamá papá
música fácil difícil rápido pájaro águila último después además aquí allí así días había tenía
quería país maíz sábado búho azúcar médico teléfono película plátano cómodo frío tío tía río
línea lámpara montón corazón balcón pantalón avión autobús jamás según`.split(/\s+/)

export const CON_DIERESIS = 'pingüino pingüinos cigüeña vergüenza bilingüe agüita paragüero'.split(' ')

export const LECCIONES: Leccion[] = [
  {
    id: 'base', titulo: 'La fila del medio', nuevas: ['a', 's', 'd', 'f', 'j', 'k', 'l', 'ñ'],
    explicacion: 'Pon los dedos en la fila del medio. Mano izquierda: meñique en la A, anular en la S, corazón en la D e índice en la F. Mano derecha: índice en la J, corazón en la K, anular en la L y meñique en la Ñ. Los pulgares descansan en la barra espaciadora. La F y la J tienen una rayita para encontrarlas sin mirar.',
    texto: 'la sala las salas la falda las faldas da la sal ala alas la salsa falla las fallas',
  },
  {
    id: 'ei', titulo: 'E e I', nuevas: ['e', 'i'],
    explicacion: 'La E la pulsa el dedo corazón izquierdo: sube desde la D y vuelve. La I, el corazón derecho: sube desde la K y vuelve. Los demás dedos se quedan en su sitio.',
    texto: 'ella deja la seda de la falda le dije a ella las ideas dile si deja la isla',
  },
  {
    id: 'ru', titulo: 'R y U', nuevas: ['r', 'u'],
    explicacion: 'La R la pulsa el índice izquierdo, subiendo desde la F. La U, el índice derecho, subiendo desde la J.',
    texto: 'el aire sale fuera de la sierra la rueda es dura le dije a ella su idea real',
  },
  {
    id: 'ot', titulo: 'O y T', nuevas: ['o', 't'],
    explicacion: 'La O la pulsa el anular derecho, subiendo desde la L. La T, el índice izquierdo: sube desde la F y un poco hacia la derecha.',
    texto: 'todo el otoño la sierra es de los osos el sol sale tarde a lo lejos la fruta de la tierra se trae del taller',
  },
  {
    id: 'gh', titulo: 'G y H', nuevas: ['g', 'h'],
    explicacion: 'Las dos están en el centro de la fila del medio. La G la pulsa el índice izquierdo, moviéndose a la derecha desde la F. La H, el índice derecho, moviéndose a la izquierda desde la J.',
    texto: 'el gato salta al huerto a la hora de la siesta el sol tuesta las hojas de la higuera el agua del lago se ha helado',
  },
  {
    id: 'nmc', titulo: 'N, M y C', nuevas: ['n', 'm', 'c'],
    explicacion: 'Ahora bajamos a la fila de abajo. La N y la M las pulsa el índice derecho, bajando desde la J. La C, el corazón izquierdo, bajando desde la D.',
    texto: 'mi madre canta en la cocina mientras cae la noche en casa comemos sano los gatos duermen en mi cama',
  },
  {
    id: 'pvy', titulo: 'P, V e Y', nuevas: ['p', 'v', 'y'],
    explicacion: 'La P la pulsa el meñique derecho, subiendo desde la Ñ. La V, el índice izquierdo, bajando desde la F. La Y, el índice derecho: sube desde la J y un poco hacia la izquierda.',
    texto: 'ayer fuimos a la playa con mi prima el agua era muy clara y vimos peces de colores por la tarde paseamos por el puerto',
  },
  {
    id: 'bzq', titulo: 'B, Z, Q, X y W', nuevas: ['b', 'z', 'q', 'x', 'w'],
    explicacion: 'Las últimas letras. La B, el índice izquierdo, bajando desde la F hacia la derecha. La Z, el meñique izquierdo, bajando desde la A. La Q, el meñique izquierdo, subiendo desde la A. La X, el anular izquierdo, bajando desde la S. La W, el anular izquierdo, subiendo desde la S.',
    texto: 'la abuela nos explica que el zorro vive en el bosque y sale de noche a buscar comida de postre tomamos un kiwi y una taza de leche',
  },
  {
    id: 'mayus', titulo: 'Mayúsculas', nuevas: [], modo: 'mayus',
    explicacion: 'Para una mayúscula se mantiene pulsada la tecla de mayúsculas (la flecha hacia arriba) con el meñique de la OTRA mano, y a la vez se pulsa la letra. Si la letra es de la mano izquierda, el Mayús lo pulsa el meñique derecho. Si es de la derecha, el izquierdo.',
    texto: 'Marta y Pablo viven en Toledo con sus padres pero sus abuelos son de Cuenca y en verano van todos juntos a Valencia',
  },
  {
    id: 'puntuacion', titulo: 'Coma y punto', nuevas: [',', '.'], modo: 'puntuacion',
    explicacion: 'La coma la pulsa el corazón derecho, bajando desde la K. El punto, el anular derecho, bajando desde la L. Después de la coma y del punto va un espacio, y después del punto, mayúscula.',
    texto: 'Esta tarde vamos al parque con Lucas, Irene y Daniel. Llevamos una pelota, agua y fruta. Si llueve, volvemos a casa pronto.',
  },
  {
    id: 'tildes', titulo: 'Tildes', nuevas: ['á', 'é', 'í', 'ó', 'ú', 'ü'], modo: 'tildes',
    explicacion: 'La tilde está a la derecha de la Ñ y la pulsa el meñique derecho. Primero se pulsa la tilde y se suelta: no aparece nada todavía. Después se pulsa la vocal y sale ya con su tilde. Para la diéresis de pingüino se pulsa esa misma tecla con Mayús y luego la U.',
    texto: 'El sábado fuimos al río con mi tío. Vimos un águila, un búho y muchos pájaros. Después comimos en el jardín y mi tía preparó un café.',
  },
  {
    id: 'textos', titulo: 'Textos', nuevas: [],
    explicacion: 'Ya conoces todas las letras. Ahora, textos normales con mayúsculas, tildes, comas y puntos. Sin prisa: lo importante es no mirar el teclado.',
    textos: [
      { titulo: 'La liebre y la tortuga', texto: 'Una liebre se reía de una tortuga porque caminaba muy despacio. La tortuga, cansada de oírla, le propuso una carrera. La liebre salió corriendo y, al ver que le sacaba mucha ventaja, se tumbó a dormir bajo un árbol. La tortuga siguió andando sin parar, paso a paso. Cuando la liebre despertó, ya era tarde. La tortuga había llegado a la meta.' },
      { titulo: 'La cigarra y la hormiga', texto: 'Durante todo el verano, la cigarra se pasó los días cantando al sol. Mientras tanto, la hormiga iba y venía cargando granos de trigo para guardarlos en su casa. Cuando llegó el invierno, la cigarra no tenía nada que comer y fue a pedir ayuda a la hormiga. Desde entonces, la cigarra aprendió que hay que pensar también en el mañana.' },
      { titulo: 'El león y el ratón', texto: 'Un león dormía tranquilo cuando un ratón le pasó por encima y lo despertó. El león lo atrapó con su enorme pata, pero el ratón le pidió que lo dejara marchar y prometió que algún día le devolvería el favor. El león se rio y lo soltó. Poco después, el león cayó en la red de unos cazadores. El ratón oyó sus rugidos, corrió hasta él y royó las cuerdas una a una hasta dejarlo libre.' },
      { titulo: 'El otoño', texto: 'En otoño los días se acortan y el aire se vuelve más fresco. Los árboles cambian de color y sus hojas se llenan de tonos amarillos, naranjas y marrones. Poco a poco caen al suelo y forman una alfombra que cruje al pisarla. Es la época de las castañas, de las setas y de las primeras lluvias, que dejan el campo con olor a tierra mojada.' },
      { titulo: 'La zorra y las uvas', texto: 'Una zorra hambrienta vio unos racimos de uvas que colgaban de una parra muy alta. Saltó una y otra vez para alcanzarlos, pero no llegaba. Al final se dio la vuelta y se marchó diciendo que las uvas estaban verdes y que no le apetecían. A veces fingimos que no queremos lo que no hemos podido conseguir.' },
      { titulo: 'Las abejas', texto: 'Las abejas viven en colmenas donde cada una tiene su tarea. Unas limpian, otras cuidan de las crías y otras salen a buscar el néctar de las flores. Con ese néctar fabrican la miel, que guardan en pequeñas celdas de cera. Al pasar de flor en flor, también llevan el polen de unas plantas a otras. Gracias a ese trabajo crecen muchas de las frutas que comemos.' },
      { titulo: 'El pastor y el lobo', texto: 'Un joven pastor cuidaba sus ovejas cerca de un pueblo. Como se aburría, un día gritó que venía el lobo. Los vecinos dejaron su trabajo y subieron corriendo a ayudarle, pero allí no había ningún lobo. El pastor repitió la broma varias veces. Una tarde apareció el lobo de verdad. El chico pidió ayuda, pero esta vez nadie le creyó.' },
      { titulo: 'El mar', texto: 'Desde la orilla, el mar parece tranquilo, pero bajo el agua hay un mundo lleno de vida. Entre las rocas se esconden cangrejos, estrellas de mar y pequeños peces de colores. Más lejos nadan los delfines, que suelen viajar en grupo y se comunican con silbidos. Las algas se mueven con las olas y sirven de casa y de alimento a muchos animales.' },
      { titulo: 'El ratón de campo y el ratón de ciudad', texto: 'Un ratón de ciudad fue a visitar a su primo, que vivía en el campo. Allí comieron bellotas y raíces, y el ratón de ciudad pensó que aquella vida era muy pobre. Lo invitó a su casa, donde había queso, pan y dulces. Sin embargo, cada vez que empezaban a comer, aparecía un gato y tenían que esconderse. Al final, el ratón de campo prefirió volver a su vida sencilla y tranquila.' },
      { titulo: 'La biblioteca', texto: 'La biblioteca del barrio es un lugar tranquilo donde se puede leer, estudiar o buscar un libro para llevar a casa. Las estanterías están ordenadas por temas, y cada libro tiene una etiqueta que ayuda a encontrarlo. Si no sabes por dónde empezar, el bibliotecario te puede recomendar alguna novela de aventuras o de misterio.' },
    ],
  },
]
