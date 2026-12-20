// Literatura 1 de su libro (Radix, mapa de ideas de la pág. 206): qué es la literatura, el verso,
// la rima, las estrofas, los géneros y las figuras literarias. Definiciones y ejemplos del libro;
// los versos son de autores clásicos o sencillos, sin licencias raras (solo sinalefa).
// Las medidas y los esquemas están puestos a mano y las pruebas los comparan con el motor.

export interface Verso { texto: string; medida: number; autor?: string }

export const VERSOS: Verso[] = [
  { texto: 'Verde que te quiero verde', medida: 8, autor: 'Federico García Lorca' },
  { texto: 'Caminante, no hay camino', medida: 8, autor: 'Antonio Machado' },
  { texto: 'se hace camino al andar', medida: 8, autor: 'Antonio Machado' },
  { texto: 'Con diez cañones por banda', medida: 8, autor: 'José de Espronceda' },
  { texto: 'viento en popa a toda vela', medida: 8, autor: 'José de Espronceda' },
  { texto: 'no corta el mar, sino vuela', medida: 8, autor: 'José de Espronceda' },
  { texto: 'un velero bergantín', medida: 8, autor: 'José de Espronceda' },
  { texto: 'Hombres necios que acusáis', medida: 8, autor: 'Sor Juana Inés de la Cruz' },
  { texto: 'sin ver que sois la ocasión', medida: 8, autor: 'Sor Juana Inés de la Cruz' },
  { texto: 'Juventud, divino tesoro', medida: 9, autor: 'Rubén Darío' },
  { texto: 'ya te vas para no volver', medida: 9, autor: 'Rubén Darío' },
  { texto: 'Del salón en el ángulo oscuro', medida: 10, autor: 'Gustavo Adolfo Bécquer' },
  { texto: 'Volverán las oscuras golondrinas', medida: 11, autor: 'Gustavo Adolfo Bécquer' },
  { texto: 'en mi pupila tu pupila azul', medida: 11, autor: 'Gustavo Adolfo Bécquer' },
  { texto: 'Miré los muros de la patria mía', medida: 11, autor: 'Francisco de Quevedo' },
  { texto: 'de la carrera de la edad cansados', medida: 11, autor: 'Francisco de Quevedo' },
  { texto: 'Mi infancia son recuerdos de un patio de Sevilla', medida: 14, autor: 'Antonio Machado' },
  { texto: 'La niña canta', medida: 5 },
  { texto: 'El río va lento', medida: 6 },
  { texto: 'la tarde se ha dormido', medida: 7 },
  { texto: 'la luz de los relámpagos', medida: 7 },
  { texto: 'mirando las luciérnagas', medida: 7 },
  { texto: 'Canta el mar', medida: 4 },
  { texto: 'La luna', medida: 3 },
  { texto: 'Sale la luna redonda', medida: 8 },
  { texto: 'del río que baja helado', medida: 8 },
  { texto: 'Bajaba por el río un pájaro', medida: 9 },
  { texto: 'Por el campo galopa el caballo', medida: 10 },
  { texto: 'Las olas del puerto se rompen cantando', medida: 12 },
  { texto: 'Camina el sol despacio por el cielo', medida: 11 },
]

export type NombreEstrofa = 'Pareado' | 'Terceto' | 'Soleá' | 'Cuarteto' | 'Redondilla' | 'Serventesio' | 'Cuarteta' | 'Copla' | 'Romance'
export const NOMBRES_ESTROFA: NombreEstrofa[] = ['Pareado', 'Terceto', 'Soleá', 'Cuarteto', 'Redondilla', 'Serventesio', 'Cuarteta', 'Copla', 'Romance']

/** Cómo es cada una, como en su libro. */
export const FORMA_ESTROFA: Record<NombreEstrofa, { esquema: string; es: string }> = {
  Pareado: { esquema: 'AA / aa', es: 'dos versos que riman entre sí' },
  Terceto: { esquema: 'A–A', es: 'tres versos de arte mayor; riman el primero y el tercero' },
  'Soleá': { esquema: 'a–a', es: 'tres versos de arte menor; riman el primero y el tercero' },
  Cuarteto: { esquema: 'ABBA', es: 'cuatro versos de arte mayor; riman 1.º con 4.º y 2.º con 3.º' },
  Redondilla: { esquema: 'abba', es: 'cuatro versos de arte menor; riman 1.º con 4.º y 2.º con 3.º' },
  Serventesio: { esquema: 'ABAB', es: 'cuatro versos de arte mayor; rima cruzada' },
  Cuarteta: { esquema: 'abab', es: 'cuatro versos de arte menor; rima cruzada' },
  Copla: { esquema: '–a–a', es: 'cuatro versos de arte menor; solo riman el 2.º y el 4.º' },
  Romance: { esquema: '–8a –8a –8a…', es: 'poema no estrófico: serie de octosílabos con rima en los pares' },
}

export interface Estrofa { id: string; nombre: NombreEstrofa; versos: string[]; esquema: string; autor?: string }

export const ESTROFAS: Estrofa[] = [
  { id: 'pareado', nombre: 'Pareado', esquema: '8a 8a', versos: ['En la orilla de la mar', 'se sentó para pensar.'] },
  { id: 'terceto', nombre: 'Terceto', esquema: '11A 11- 11A', versos: ['Camina el sol despacio por el cielo,', 'las nubes van dejando su camino,', 'la tarde cae lenta sobre el suelo.'] },
  { id: 'solea', nombre: 'Soleá', esquema: '8a 8- 8a', versos: ['Se fue la luna del pozo,', 'el agua se quedó sola', 'y entró la noche hasta el fondo.'] },
  {
    id: 'cuarteto', nombre: 'Cuarteto', esquema: '11A 11B 11B 11A', autor: 'Francisco de Quevedo',
    versos: ['Miré los muros de la patria mía,', 'si un tiempo fuertes, ya desmoronados,', 'de la carrera de la edad cansados,', 'por quien caduca ya su valentía.'],
  },
  {
    id: 'redondilla', nombre: 'Redondilla', esquema: '8a 8b 8b 8a', autor: 'Sor Juana Inés de la Cruz',
    versos: ['Hombres necios que acusáis', 'a la mujer sin razón,', 'sin ver que sois la ocasión', 'de lo mismo que culpáis.'],
  },
  {
    id: 'serventesio', nombre: 'Serventesio', esquema: '14A 14B 14A 14B', autor: 'Antonio Machado',
    versos: ['Mi infancia son recuerdos de un patio de Sevilla,', 'y un huerto claro donde madura el limonero;', 'mi juventud, veinte años en tierras de Castilla;', 'mi historia, algunos casos que recordar no quiero.'],
  },
  { id: 'cuarteta', nombre: 'Cuarteta', esquema: '8a 8b 8a 8b', versos: ['Sale la luna redonda', 'detrás del monte nevado,', 'y se mira en el agua honda', 'del río que baja helado.'] },
  { id: 'copla', nombre: 'Copla', esquema: '8- 8a 8- 8a', versos: ['Cuando paso por tu casa', 'me paro junto a la reja,', 'y en el balcón de la esquina', 'un gorrión canta y se queja.'] },
  {
    id: 'romance', nombre: 'Romance', esquema: '8- 8a 8- 8a', autor: 'Federico García Lorca (Romance sonámbulo, el principio)',
    versos: ['Verde que te quiero verde.', 'Verde viento. Verdes ramas.', 'El barco sobre la mar', 'y el caballo en la montaña.'],
  },
]

/** Pares de palabras para la rima. */
export const PARES_RIMA: { a: string; b: string; rima: 'consonante' | 'asonante' | 'ninguna' }[] = [
  { a: 'rosa', b: 'losa', rima: 'consonante' },
  { a: 'canción', b: 'corazón', rima: 'consonante' },
  { a: 'cielo', b: 'suelo', rima: 'consonante' },
  { a: 'ventana', b: 'mañana', rima: 'consonante' },
  { a: 'perro', b: 'cerro', rima: 'consonante' },
  { a: 'camino', b: 'destino', rima: 'consonante' },
  { a: 'amor', b: 'flor', rima: 'consonante' },
  { a: 'verde', b: 'pierde', rima: 'consonante' },
  { a: 'Sevilla', b: 'Castilla', rima: 'consonante' },
  { a: 'rosa', b: 'bolsa', rima: 'asonante' },
  { a: 'ramas', b: 'montaña', rima: 'asonante' },
  { a: 'casa', b: 'plata', rima: 'asonante' },
  { a: 'pozo', b: 'fondo', rima: 'asonante' },
  { a: 'noche', b: 'sobre', rima: 'asonante' },
  { a: 'cielo', b: 'sueño', rima: 'asonante' },
  { a: 'verde', b: 'muerte', rima: 'asonante' },
  { a: 'tarde', b: 'calle', rima: 'asonante' },
  { a: 'mano', b: 'vaso', rima: 'asonante' },
  { a: 'agua', b: 'casa', rima: 'asonante' },
  { a: 'mesa', b: 'libro', rima: 'ninguna' },
  { a: 'sol', b: 'campo', rima: 'ninguna' },
  { a: 'rosa', b: 'rosal', rima: 'ninguna' },
  { a: 'noche', b: 'luna', rima: 'ninguna' },
  { a: 'mar', b: 'montaña', rima: 'ninguna' },
  { a: 'árbol', b: 'camino', rima: 'ninguna' },
]

// ======================= géneros =======================
export type Genero = 'Lírica' | 'Épica (narrativa)' | 'Dramática (teatro)'
export const GENEROS: Genero[] = ['Lírica', 'Épica (narrativa)', 'Dramática (teatro)']
export const SUBGENEROS: Record<Genero, string[]> = {
  'Lírica': ['Canción', 'Elegía', 'Oda'],
  'Épica (narrativa)': ['Mito', 'Epopeya', 'Leyenda', 'Cantar de gesta', 'Cuento tradicional', 'Novela', 'Cuento moderno'],
  'Dramática (teatro)': ['Tragedia', 'Comedia', 'Drama'],
}
export const QUE_ES_GENERO: Record<Genero, string> = {
  'Lírica': 'en 1.ª persona, expresa los sentimientos del poeta',
  'Épica (narrativa)': 'un narrador cuenta lo que les sucede a unos personajes en un tiempo y un lugar determinados',
  'Dramática (teatro)': 'diálogo directo entre personajes, sin narrador',
}
export const QUE_ES_SUBGENERO: Record<string, string> = {
  'Canción': 'poema de tema amoroso',
  'Elegía': 'poema de tema funerario',
  'Oda': 'poema de alabanza',
  Mito: 'relato protagonizado por dioses con el que se explica el origen del mundo y de los pueblos',
  Epopeya: 'hazañas de héroes no históricos (Aquiles, Ulises…)',
  Leyenda: 'mezcla de hechos reales con elementos ficticios o fantásticos',
  'Cantar de gesta': 'hazaña de héroes medievales (el Cid)',
  'Cuento tradicional': 'relato breve con un final sorprendente y didáctico',
  Novela: 'relato extenso con personajes complejos',
  'Cuento moderno': 'relato escrito por un autor, más breve que la novela',
  Tragedia: 'conmueve al público mostrando a reyes y nobles víctimas de sus pasiones y de un destino fatal',
  Comedia: 'hace reír al público y lo corrige, mostrando los defectos y vicios humanos más comunes',
  Drama: 'mezcla de tragedia y comedia',
}

export interface ObraGenero { texto: string; genero: Genero; sub?: string }
export const OBRAS: ObraGenero[] = [
  { texto: 'Un poema en el que el poeta cuenta lo enamorado que está.', genero: 'Lírica', sub: 'Canción' },
  { texto: 'Un poema muy triste por la muerte de un amigo.', genero: 'Lírica', sub: 'Elegía' },
  { texto: 'Un poema que alaba la belleza del mar.', genero: 'Lírica', sub: 'Oda' },
  { texto: 'Un relato en el que los dioses explican cómo nacieron el mundo y los pueblos.', genero: 'Épica (narrativa)', sub: 'Mito' },
  { texto: 'Las hazañas de Ulises, un héroe no histórico, en su largo viaje de vuelta a casa.', genero: 'Épica (narrativa)', sub: 'Epopeya' },
  { texto: 'La historia de un puente que existe de verdad, que según cuentan construyó el diablo en una sola noche.', genero: 'Épica (narrativa)', sub: 'Leyenda' },
  { texto: 'Las hazañas del Cid, un héroe medieval.', genero: 'Épica (narrativa)', sub: 'Cantar de gesta' },
  { texto: 'Un relato breve, contado de boca en boca, con un final sorprendente y una enseñanza.', genero: 'Épica (narrativa)', sub: 'Cuento tradicional' },
  { texto: 'Un relato extenso, escrito por un autor, con personajes complejos.', genero: 'Épica (narrativa)', sub: 'Novela' },
  { texto: 'Una obra de teatro en la que un rey, víctima de sus pasiones y de un destino fatal, acaba mal y conmueve al público.', genero: 'Dramática (teatro)', sub: 'Tragedia' },
  { texto: 'Una obra de teatro que hace reír mostrando los defectos de un avaro.', genero: 'Dramática (teatro)', sub: 'Comedia' },
  { texto: 'Una obra de teatro que mezcla escenas tristes y escenas de risa.', genero: 'Dramática (teatro)', sub: 'Drama' },
  { texto: 'El poeta habla en primera persona y expresa sus sentimientos.', genero: 'Lírica' },
  { texto: 'Un narrador cuenta lo que les sucede a unos personajes en un tiempo y un lugar.', genero: 'Épica (narrativa)' },
  { texto: 'Los personajes hablan entre ellos directamente y no hay narrador.', genero: 'Dramática (teatro)' },
]

// ======================= figuras literarias =======================
export type GrupoFigura = 'De repetición y acumulación' | 'Juegos con la lógica' | 'Tropos'
export const FIGURAS: { nombre: string; grupo: GrupoFigura; es: string; ejemploLibro: string }[] = [
  { nombre: 'Aliteración', grupo: 'De repetición y acumulación', es: 'repetición de sonidos', ejemploLibro: 'Tres tristes tigres' },
  { nombre: 'Onomatopeya', grupo: 'De repetición y acumulación', es: 'imitación de sonidos', ejemploLibro: 'El tic-tac del reloj' },
  { nombre: 'Anáfora', grupo: 'De repetición y acumulación', es: 'repetición al comienzo de cada verso o frase', ejemploLibro: '' },
  { nombre: 'Paralelismo', grupo: 'De repetición y acumulación', es: 'repetición de la misma estructura en grupos de palabras', ejemploLibro: '' },
  { nombre: 'Polisíndeton', grupo: 'De repetición y acumulación', es: 'repetición de conjunciones: y, ni, o', ejemploLibro: 'Ni come, ni bebe, ni duerme' },
  { nombre: 'Enumeración', grupo: 'De repetición y acumulación', es: 'relación de elementos', ejemploLibro: 'Pan, leche, huevos y café' },
  { nombre: 'Antítesis', grupo: 'Juegos con la lógica', es: 'palabras con significados opuestos', ejemploLibro: 'Subir o bajar' },
  { nombre: 'Hipérbole', grupo: 'Juegos con la lógica', es: 'exageración', ejemploLibro: 'Esperé siglos' },
  { nombre: 'Personificación', grupo: 'Juegos con la lógica', es: 'cualidades humanas en objetos y animales', ejemploLibro: 'El viento susurra' },
  { nombre: 'Hipérbaton', grupo: 'Juegos con la lógica', es: 'alteración del orden lógico y gramatical de las palabras', ejemploLibro: 'Miedo me das' },
  { nombre: 'Comparación', grupo: 'Tropos', es: 'semejanza entre un objeto real (A) y otro imaginario (B) con «como», «cual»…: A es como B', ejemploLibro: 'Tus dientes son como perlas' },
  { nombre: 'Metáfora', grupo: 'Tropos', es: 'identificación de un objeto real (R) con el nombre de otro (I) que se le parece: R = I', ejemploLibro: 'Tus dientes son perlas' },
  { nombre: 'Metonimia', grupo: 'Tropos', es: 'nombrar una cosa con el nombre de otra con la que tiene relación (cercanía, efecto-causa…)', ejemploLibro: 'He visto un Goya (= un cuadro de Goya)' },
]

/** Ejemplos para reconocer. «evita»: figuras que también podrían verse ahí y que no se ofrecen como opción. */
export const EJEMPLOS_FIGURA: { texto: string; figura: string; autor?: string; evita?: string[] }[] = [
  { texto: 'Tres tristes tigres comían trigo en un trigal.', figura: 'Aliteración' },
  { texto: 'el ruido con que rueda la ronca tempestad', figura: 'Aliteración', autor: 'José Zorrilla' },
  { texto: 'En el silencio solo se escuchaba / un susurro de abejas que sonaba.', figura: 'Aliteración', autor: 'Garcilaso de la Vega' },
  { texto: 'El tic-tac del reloj no me dejaba dormir.', figura: 'Onomatopeya' },
  { texto: 'Desde el corral se oía el quiquiriquí del gallo.', figura: 'Onomatopeya' },
  { texto: 'Verde que te quiero verde. / Verde viento. Verdes ramas.', figura: 'Anáfora', autor: 'Federico García Lorca', evita: ['Paralelismo', 'Aliteración'] },
  { texto: 'Por ti la tarde, / por ti la luna, / por ti el mar.', figura: 'Anáfora', evita: ['Paralelismo', 'Enumeración'] },
  { texto: 'Unos van a la escuela, otros van al trabajo.', figura: 'Paralelismo', evita: ['Anáfora', 'Antítesis'] },
  { texto: 'El perro ladraba en el patio, el gato dormía en la silla.', figura: 'Paralelismo', evita: ['Anáfora', 'Antítesis', 'Personificación'] },
  { texto: 'Ni come, ni bebe, ni duerme.', figura: 'Polisíndeton', evita: ['Anáfora', 'Enumeración', 'Paralelismo'] },
  { texto: 'Y corre, y salta, y ríe, y canta.', figura: 'Polisíndeton', evita: ['Anáfora', 'Enumeración', 'Paralelismo'] },
  { texto: 'Pan, leche, huevos y café.', figura: 'Enumeración' },
  { texto: 'En la mochila llevaba libros, cuadernos, lápices, un bocadillo y una manzana.', figura: 'Enumeración' },
  { texto: '¿Quieres subir o bajar?', figura: 'Antítesis' },
  { texto: 'Lo tengo tan lejos y tan cerca.', figura: 'Antítesis', evita: ['Paralelismo'] },
  { texto: 'Ayer reía; hoy llora.', figura: 'Antítesis', evita: ['Paralelismo'] },
  { texto: 'Esperé siglos en la cola del cine.', figura: 'Hipérbole' },
  { texto: 'Te lo he dicho un millón de veces.', figura: 'Hipérbole' },
  { texto: 'Tengo tanta hambre que me comería una vaca.', figura: 'Hipérbole' },
  { texto: 'El viento susurra entre los pinos.', figura: 'Personificación', evita: ['Aliteración'] },
  { texto: 'La luna nos miraba desde el cielo.', figura: 'Personificación' },
  { texto: 'Los árboles bailaban con la música del viento.', figura: 'Personificación' },
  { texto: 'Miedo me das.', figura: 'Hipérbaton' },
  { texto: 'Del salón en el ángulo oscuro', figura: 'Hipérbaton', autor: 'Gustavo Adolfo Bécquer' },
  { texto: 'Volverán las oscuras golondrinas / en tu balcón sus nidos a colgar', figura: 'Hipérbaton', autor: 'Gustavo Adolfo Bécquer' },
  { texto: 'Tus dientes son como perlas.', figura: 'Comparación', evita: ['Metáfora'] },
  { texto: 'Corría como el viento.', figura: 'Comparación', evita: ['Hipérbole', 'Metáfora'] },
  { texto: 'Tus ojos brillan cual estrellas.', figura: 'Comparación', evita: ['Metáfora', 'Hipérbole'] },
  { texto: 'Tus dientes son perlas.', figura: 'Metáfora', evita: ['Comparación'] },
  { texto: 'Tus cabellos son oro.', figura: 'Metáfora', evita: ['Comparación'] },
  { texto: 'La luna era una moneda de plata.', figura: 'Metáfora', evita: ['Comparación', 'Personificación'] },
  { texto: 'He visto un Goya en el museo.', figura: 'Metonimia' },
  { texto: 'Respeta mis canas.', figura: 'Metonimia' },
  { texto: 'Se bebió dos vasos de un trago.', figura: 'Metonimia', evita: ['Hipérbole'] },
]

// ======================= conceptos (definiciones del mapa) =======================
export const CONCEPTOS: { que: string; es: string }[] = [
  { que: 'Prosa', es: 'Discurso lineal del habla espontánea. Ocupa todo el renglón.' },
  { que: 'Verso', es: 'Conjunto de palabras organizadas con efecto rítmico: medida, rima, acentos. No ocupa todo el renglón.' },
  { que: 'Transmisión oral', es: 'Obras recitadas o cantadas, anónimas, transmitidas por bardos y juglares, con variantes, en verso y con figuras como las repeticiones.' },
  { que: 'Transmisión escrita', es: 'En barro, papiro, pergamino y, desde el siglo XV, con la imprenta, en libros. Autor individual, lengua culta y elaborada, sin variantes.' },
  { que: 'Sinalefa', es: 'Se unen en una sílaba la vocal final de una palabra con la vocal inicial de la siguiente: te‿has ido.' },
  { que: 'Sinéresis', es: 'Unión de un hiato en una sílaba: traen.' },
  { que: 'Diéresis', es: 'Separación de un diptongo en dos sílabas: ru-i-do.' },
  { que: 'Rima', es: 'Coincidencia parcial o total de sonidos a partir de la última vocal acentuada.' },
  { que: 'Rima asonante', es: 'Coinciden solo las vocales: rosa / bolsa.' },
  { que: 'Rima consonante', es: 'Coinciden vocales y consonantes: rosa / losa.' },
  { que: 'Versos sueltos', es: 'Versos que no riman.' },
  { que: 'Estrofa', es: 'Conjunto de dos o más versos con forma fija.' },
  { que: 'Soneto', es: 'Poema estrófico: dos cuartetos y dos tercetos.' },
  { que: 'Romance', es: 'Poema no estrófico (una serie) con un número indeterminado de versos octosílabos con rima en los pares.' },
  { que: 'Arte menor', es: 'Versos de ocho sílabas o menos. Se marcan con minúscula.' },
  { que: 'Arte mayor', es: 'Versos de nueve sílabas o más. Se marcan con mayúscula.' },
  { que: 'Regla general', es: 'Obligatoria: si el verso acaba en palabra aguda, se suma una sílaba; si es llana, se queda igual; si es esdrújula, se resta una.' },
  { que: 'Lírica', es: 'Género en primera persona que expresa los sentimientos del poeta.' },
  { que: 'Épica (narrativa)', es: 'Relato de lo que sucede a unos personajes en un tiempo y un lugar determinados, contado por un narrador.' },
  { que: 'Dramática (teatro)', es: 'Diálogo directo entre personajes, sin narrador.' },
]
