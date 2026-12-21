// Literatura 2 · La narración: tipos de fallo (mapa de ideas de su libro, Radix pág. 232).

export type TipoNar =
  | 'nar_narrador' | 'nar_motivos' | 'nar_estructura' | 'nar_verosimilitud' | 'nar_importancia' | 'nar_profundidad'
  | 'nar_retrato' | 'nar_estilo' | 'nar_espacio' | 'nar_orden' | 'nar_tiempo' | 'nar_definicion'

export const ETIQUETAS_NARRACION: Record<TipoNar, string> = {
  nar_narrador: 'Confunde los tipos de narrador (interno o externo, protagonista, testigo, observador, omnisciente)',
  nar_motivos: 'Confunde motivos dinámicos y estáticos',
  nar_estructura: 'Confunde planteamiento, nudo y desenlace',
  nar_verosimilitud: 'Confunde personaje realista y fantástico',
  nar_importancia: 'Confunde protagonista, antagonista y secundario',
  nar_profundidad: 'Confunde personaje plano y redondo',
  nar_retrato: 'Confunde prosopografía, etopeya y biografía',
  nar_estilo: 'Confunde estilo directo e indirecto',
  nar_espacio: 'No reconoce el tipo de espacio',
  nar_orden: 'Confunde lineal, in media res, flashback y flashforward',
  nar_tiempo: 'Confunde tiempo interno y externo',
  nar_definicion: 'No recuerda una definición del tema de la narración',
}

export const NARRADORES = ['Interno protagonista', 'Interno secundario', 'Interno testigo', 'Externo observador', 'Externo omnisciente'] as const
export const QUE_ES_NARRADOR: Record<(typeof NARRADORES)[number], string> = {
  'Interno protagonista': 'cuenta en 1.ª persona (yo) su propia historia',
  'Interno secundario': 'cuenta en 1.ª persona una historia en la que participa, pero el protagonista es otro',
  'Interno testigo': 'cuenta en 1.ª persona lo que ha visto, sin participar en la historia',
  'Externo observador': 'cuenta en 3.ª persona solo lo que se ve y se oye, como una cámara',
  'Externo omnisciente': 'cuenta en 3.ª persona y lo sabe todo, incluso lo que piensan y sienten los personajes',
}
export const ORDENES = ['Lineal', 'In media res', 'Flashback', 'Flashforward'] as const
export const QUE_ES_ORDEN: Record<(typeof ORDENES)[number], string> = {
  Lineal: 'cuenta los hechos en orden, del principio al fin, sin saltos',
  'In media res': 'empieza por la mitad de la historia',
  Flashback: 'regresa al pasado',
  Flashforward: 'adelanta un hecho futuro',
}
