// Lengua 2 · La palabra. Ejemplos de su libro (Radix, págs. 37-42) y otros del mismo tipo.
// Cada palabra va partida como en su libro: lexema en su sitio y morfemas detrás o delante.
// En su libro los sufijos salen unas veces con la vocal final pegada (flor-ero, coch-ero) y otras
// separada (gat-it-o-s): esos cortes son «opcionales» y valen de las dos formas.
import type { Analisis, Pieza } from '../lib/palabras'

/** «niñ|a|s» con tipos «LFF»; «~» en vez de «|» = corte opcional. */
function w(spec: string, tipos: string, origen: 'libro' | 'nuevo' = 'nuevo'): Analisis & { origen: 'libro' | 'nuevo' } {
  const partes = spec.split(/([|~])/)
  const trozos: [string, Pieza][] = []
  const opcional: number[] = []
  let n = 0, k = 0
  for (const p of partes) {
    if (p === '|') continue
    if (p === '~') { opcional.push(n); continue }
    trozos.push([p, tipos[k++] as Pieza]); n += [...p].length
  }
  if (k !== tipos.length) throw new Error('tipos mal en ' + spec)
  return { palabra: trozos.map(([t]) => t).join(''), trozos, opcional, origen }
}

/** Para cortar y poner nombre a cada trozo (simples y derivadas; las compuestas van aparte). */
export const ANALISIS = [
  // simples: lexema + morfemas flexivos
  w('gat|o|s', 'LFF', 'libro'), w('niñ|a|s', 'LFF', 'libro'), w('chic|a', 'LF', 'libro'), w('alt|o|s', 'LFF', 'libro'),
  w('estudiante|s', 'LF', 'libro'), w('hij|o|s', 'LFF', 'libro'), w('profesor|a|s', 'LFF'), w('abuel|o|s', 'LFF'),
  w('perr|a|s', 'LFF'), w('árbol|es', 'LF'), w('flor|es', 'LF'), w('amig|a', 'LF'),
  // grado del adjetivo (morfema flexivo, como «list-ísim-a-s» de su libro)
  w('list|ísim|a|s', 'LFFF', 'libro'), w('clar|ísim|o', 'LFF', 'libro'), w('alt|ísim|a', 'LFF'),
  // derivadas con sufijo
  w('flor|er~o', 'LSF', 'libro'), w('flor|er~o|s', 'LSFF'), w('coch|er~o', 'LSF', 'libro'), w('pan|ader~o', 'LSF', 'libro'),
  w('zapat|erí~a', 'LSF'), w('frut|erí~a', 'LSF', 'libro'), w('arbol|ed~a', 'LSF', 'libro'), w('ram|aje', 'LS', 'libro'),
  w('patin|aje', 'LS', 'libro'), w('agil|idad', 'LS', 'libro'), w('habil|idad', 'LS', 'libro'), w('bell|ez~a', 'LSF'),
  w('madril|eñ~o', 'LSF'), w('verdad|er~o', 'LSF', 'libro'), w('cre|ación', 'LS', 'libro'),
  // derivadas con prefijo
  w('in|capaz', 'PL', 'libro'), w('in|hábil', 'PL', 'libro'), w('des|hac|er', 'PLF', 'libro'), w('super|hombre', 'PL', 'libro'),
  w('pre|temporad~a', 'PLF', 'libro'), w('in|feliz', 'PL'), w('sub|suel~o', 'PLF'), w('pre|histori~a', 'PLF'),
  w('des|orden', 'PL'), w('re|le|er', 'PLF'),
  // apreciativos
  w('gat|it~o|s', 'LDFF', 'libro'), w('perr|it~o', 'LDF'), w('chiqu|ill~o', 'LDF', 'libro'), w('pequeñ|ín', 'LD', 'libro'),
  w('muchach|ic~o', 'LDF', 'libro'), w('libr|ote', 'LA', 'libro'), w('golp|azo', 'LA', 'libro'), w('patad|ón', 'LA', 'libro'),
  w('forz|ud~o', 'LAF', 'libro'), w('tip|azo', 'LA', 'libro'), w('tip|ejo', 'LE', 'libro'), w('papel|ajo', 'LE', 'libro'),
  w('flac|uch~o', 'LEF', 'libro'), w('cas|uch~a', 'LEF'),
]

/** Simple, derivada o compuesta (pág. 40 y ejercicios 18 y 22 de su libro). */
export interface PalabraClase { palabra: string; clase: 'simple' | 'derivada' | 'compuesta'; partes: string; culto?: boolean }
const s = (palabra: string, partes: string): PalabraClase => ({ palabra, clase: 'simple', partes })
const d = (palabra: string, partes: string): PalabraClase => ({ palabra, clase: 'derivada', partes })
const c = (palabra: string, partes: string, culto = false): PalabraClase => ({ palabra, clase: 'compuesta', partes, culto })
export const CLASES: PalabraClase[] = [
  s('árbol', 'árbol'), s('tronco', 'tronc-o'), s('ramas', 'ram-a-s'), s('hojas', 'hoj-a-s'), s('frutos', 'frut-o-s'),
  s('pelo', 'pel-o'), s('coches', 'coche-s'), s('puerta', 'puert-a'), s('cuadro', 'cuadr-o'), s('papeles', 'papel-es'),
  s('calor', 'calor'), s('flor', 'flor'), s('pan', 'pan'), s('mar', 'mar'), s('libros', 'libr-o-s'), s('sol', 'sol'),
  d('arboleda', 'arbol-eda'), d('agilidad', 'agil-idad'), d('ramaje', 'ram-aje'), d('hojarasca', 'hoj-arasca'), d('frutería', 'frut-ería'),
  d('peluquería', 'pel-uquería'), d('florero', 'flor-ero'), d('panadero', 'pan-adero'), d('vestidor', 'vest-idor'),
  d('contable', 'cont-able'), d('desesperanza', 'des-esper-anza'), d('indivisible', 'in-divis-ible'), d('librería', 'libr-ería'),
  d('marinero', 'mar-inero'), d('soleado', 'sol-eado'), d('gatito', 'gat-it-o'), d('incapaz', 'in-capaz'), d('golpazo', 'golp-azo'),
  c('medianoche', 'media + noche'), c('bocacalle', 'boca + calle'), c('coliflor', 'col + i + flor'), c('sacacorchos', 'saca + corchos'),
  c('bienestar', 'bien + estar'), c('pelirrojo', 'peli + rrojo'), c('sordomudo', 'sordo + mudo'), c('mediodía', 'medio + día'),
  c('sacapuntas', 'saca + puntas'), c('agridulce', 'agri + dulce'), c('correcaminos', 'corre + caminos'), c('ciempiés', 'cien + pies'),
  c('paraguas', 'para + aguas'), c('abrelatas', 'abre + latas'), c('girasol', 'gira + sol'), c('mandamás', 'manda + más'),
  c('biología', 'bio + logía', true), c('apicultura', 'apicula + cultura', true), c('democracia', 'demo + cracia', true),
  c('bibliografía', 'biblio + grafía', true), c('ecología', 'eco + logía', true), c('biografía', 'bio + grafía', true),
]

/** Familia léxica (pág. 40 y mapa): tres de la familia y una que solo se le parece. */
export interface Familia { raiz: string; lexema: string; de: string[]; intrusa: string; porque: string }
export const FAMILIAS: Familia[] = [
  { raiz: 'flor', lexema: 'flor', de: ['florero', 'florista', 'florecer'], intrusa: 'flotar', porque: '«flotar» empieza parecido, pero no lleva el lexema «flor» ni tiene que ver con las flores.' },
  { raiz: 'pan', lexema: 'pan', de: ['panadero', 'panadería', 'empanada'], intrusa: 'pantalón', porque: '«pantalón» empieza por «pan», pero no tiene nada que ver con el pan.' },
  { raiz: 'mar', lexema: 'mar', de: ['marinero', 'submarino', 'marea'], intrusa: 'martes', porque: '«martes» viene de Marte, no del mar.' },
  { raiz: 'libro', lexema: 'libr', de: ['librería', 'librero', 'librito'], intrusa: 'libre', porque: '«libre» se parece, pero significa otra cosa: no comparte el lexema de «libro».' },
  { raiz: 'música', lexema: 'music', de: ['músico', 'musical', 'musicalidad'], intrusa: 'muslo', porque: '«muslo» no tiene que ver con la música.' },
  { raiz: 'dulce', lexema: 'dulc / dulz', de: ['dulzura', 'endulzar', 'dulcería'], intrusa: 'ducha', porque: '«ducha» no tiene que ver con lo dulce.' },
  { raiz: 'sol', lexema: 'sol', de: ['soleado', 'solar', 'girasol'], intrusa: 'soldado', porque: '«soldado» empieza por «sol», pero no tiene que ver con el sol.' },
  { raiz: 'pelo', lexema: 'pel', de: ['peluquería', 'pelirrojo', 'peludo'], intrusa: 'pelota', porque: '«pelota» no tiene que ver con el pelo.' },
  { raiz: 'hoja', lexema: 'hoj', de: ['hojarasca', 'hojear', 'deshojar'], intrusa: 'ojear', porque: '«ojear» (mirar por encima) viene de «ojo»; «hojear» (pasar las hojas) sí es de la familia.' },
  { raiz: 'árbol', lexema: 'árbol / arbol', de: ['arboleda', 'arbolado', 'arbolito'], intrusa: 'árbitro', porque: '«árbitro» se parece, pero no tiene que ver con los árboles.' },
  { raiz: 'fruta', lexema: 'frut', de: ['frutería', 'frutero', 'frutal'], intrusa: 'fruncir', porque: '«fruncir» (arrugar la frente) no tiene que ver con la fruta.' },
  { raiz: 'zapato', lexema: 'zapat', de: ['zapatero', 'zapatería', 'zapatilla'], intrusa: 'pato', porque: '«pato» termina igual, pero el lexema es otro: la familia la da el lexema, no el final.' },
]

/** Raíces cultas: SOLO las de la lista de su libro (pág. 40). */
export const RAICES: { raiz: string; significa: string; origen: 'griego' | 'latín' }[] = [
  { raiz: 'biblio', significa: 'libro', origen: 'griego' }, { raiz: 'bio', significa: 'vida', origen: 'griego' },
  { raiz: 'cracia', significa: 'gobierno', origen: 'griego' }, { raiz: 'demo', significa: 'pueblo', origen: 'griego' },
  { raiz: 'eco', significa: 'casa, hogar común', origen: 'griego' }, { raiz: 'graf(o), grama', significa: 'escritura, trazo', origen: 'griego' },
  { raiz: 'itis', significa: 'inflamación', origen: 'griego' }, { raiz: 'logía, logo', significa: 'ciencia, especialista', origen: 'griego' },
  { raiz: 'cida', significa: 'que mata', origen: 'latín' }, { raiz: 'fero', significa: 'que lleva o contiene', origen: 'latín' },
]

/** Compuestos cultos con esas raíces: qué significan. */
export const CULTOS: { palabra: string; partes: string; significa: string; otras: string[] }[] = [
  { palabra: 'biología', partes: 'bio (vida) + logía (ciencia)', significa: 'Ciencia que trata de los seres vivos', otras: ['Libro sobre la vida de una persona', 'Gobierno de los seres vivos'] },
  { palabra: 'biografía', partes: 'bio (vida) + grafía (escritura)', significa: 'Historia escrita de la vida de una persona', otras: ['Ciencia que estudia los seres vivos', 'Lista de libros sobre un tema'] },
  { palabra: 'bibliografía', partes: 'biblio (libro) + grafía (escritura)', significa: 'Lista escrita de libros sobre un tema', otras: ['Historia escrita de la vida de una persona', 'Lugar donde se venden libros'] },
  { palabra: 'democracia', partes: 'demo (pueblo) + cracia (gobierno)', significa: 'Gobierno del pueblo', otras: ['Ciencia que estudia los pueblos', 'Gobierno de una sola persona'] },
  { palabra: 'ecología', partes: 'eco (casa, hogar común) + logía (ciencia)', significa: 'Ciencia que estudia los seres vivos y el medio en que viven, su «casa común»', otras: ['Estudio de los sonidos que rebotan', 'Escritura sobre la casa'] },
  { palabra: 'biólogo', partes: 'bio (vida) + logo (especialista)', significa: 'Especialista en los seres vivos', otras: ['Que mata seres vivos', 'Libro sobre la vida'] },
  { palabra: 'apendicitis', partes: 'apéndice + itis (inflamación)', significa: 'Inflamación del apéndice', otras: ['Ciencia que estudia el apéndice', 'Que mata el apéndice'] },
  { palabra: 'laringitis', partes: 'laringe + itis (inflamación)', significa: 'Inflamación de la laringe', otras: ['Especialista en la laringe', 'Escritura de la laringe'] },
  { palabra: 'insecticida', partes: 'insecto + cida (que mata)', significa: 'Producto que mata insectos', otras: ['Que lleva insectos dentro', 'Ciencia que estudia los insectos'] },
  { palabra: 'raticida', partes: 'rata + cida (que mata)', significa: 'Producto que mata ratas', otras: ['Inflamación de las ratas', 'Especialista en ratas'] },
  { palabra: 'mamífero', partes: 'mama + fero (que lleva o contiene)', significa: 'Animal que tiene mamas (las hembras dan de mamar a sus crías)', otras: ['Que mata animales', 'Ciencia que estudia a las madres'] },
]

/** Definiciones del tema, con las palabras de su libro (págs. 37-40 y mapa de la pág. 42). */
export const DEFINICIONES: { que: string; es: string }[] = [
  { que: 'La palabra', es: 'La unidad básica de la lengua dotada de significado. Se reconoce porque aparece separada por pausas al hablar o por espacios en blanco al escribir.' },
  { que: 'El lexema', es: 'La raíz de la palabra: aporta el significado léxico, el que podemos consultar en el diccionario.' },
  { que: 'El morfema', es: 'Se añade a la raíz y su función es precisar el significado general del lexema.' },
  { que: 'Los morfemas flexivos', es: 'Poseen significado gramatical y expresan las variaciones de una misma palabra: género, número y grado; en los verbos, las desinencias.' },
  { que: 'Los morfemas derivativos', es: 'Sirven para crear nuevas palabras o añadir matices expresivos.' },
  { que: 'Los lexicalizadores', es: 'Morfemas derivativos que crean nuevas palabras: los prefijos (delante del lexema) y los sufijos (detrás).' },
  { que: 'Los apreciativos', es: 'Morfemas derivativos que aportan un matiz expresivo positivo o negativo: aumentativos, diminutivos y despectivos.' },
  { que: 'Los aumentativos', es: 'Potencian el significado del lexema resaltando su tamaño, su intensidad o su importancia: golp-azo.' },
  { que: 'Los diminutivos', es: 'Limitan el significado del lexema reduciendo su tamaño, su intensidad o su importancia: pat-ito.' },
  { que: 'Los despectivos', es: 'Sirven para manifestar desdén y falta de estima por algo: papel-ajo.' },
  { que: 'Una palabra simple o primitiva', es: 'Lexema + (morfema flexivo): árbol, ramas.' },
  { que: 'Una palabra derivada', es: 'Lexema + morfema derivativo + (morfema flexivo): arboleda, frutería.' },
  { que: 'Una palabra compuesta', es: 'Lexema + lexema + (morfema flexivo): media + noche, saca + corchos.' },
  { que: 'Los compuestos cultos', es: 'Palabras formadas por lexemas tomados del griego o del latín, muy habituales en el vocabulario científico y técnico: bio-logía.' },
  { que: 'La familia léxica', es: 'El conjunto de palabras que comparten el mismo lexema: flor, florero, florista, floral…' },
]
