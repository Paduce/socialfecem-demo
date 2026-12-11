import { sources, topics } from './knowledge.js'

const profiles = new Map([
  [
    'Soy estudiante',
    [
      '¿Qué te interesa hacer?',
      [
        'Prácticas curriculares',
        'Extracurriculares',
        'Un TFG',
        'TFG + prácticas',
        'Actividades de aula',
      ],
    ],
  ],
  [
    'Soy una persona titulada',
    [
      '¿Buscas prácticas para titulados o quieres consultar las convocatorias?',
      ['Prácticas para titulados', 'Convocatorias'],
    ],
  ],
  [
    'Soy entidad',
    [
      '¿Cómo queréis colaborar con SocialFECEM?',
      ['Ofrecer prácticas', 'Proponer un TFG', 'Actividades de aula', 'Firmar un convenio'],
    ],
  ],
  [
    'Soy docente',
    [
      '¿En qué modalidad quieres colaborar?',
      ['Dirigir un TFG', 'Tutorizar prácticas', 'Metodología ApS', 'Unirme al grupo'],
    ],
  ],
])
const normalize = (v) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const externalData =
  /@|\b(?:\d[ .-]*){7,}|\b(?:dni|nie|nif|iban|nia|nip|pasaporte|contraseña|password)\b|sk-proj-|me llamo |mi nombre es |mi direcci[oó]n es |tengo (?:una )?(?:enfermedad|discapacidad)|diagn[oó]stic|https?:\/\//iu
const isSensitive = (v) => externalData.test(v.replace(/(socialfecem|practicas)@unizar\.es\b/gi, ''))
const priority = [
  'actualidad',
  'contacto',
  'pago',
  'seguro',
  'horas',
  'plazas',
  'certificado',
  'autocandidatura',
  'convenio',
  'titulados',
  'combinacion',
  'tutoria',
  'docencia',
  'estructura',
  'reglamento',
  'testimonios',
  'clases',
  'aps',
  'profesorado',
  'ideas',
  'acceso',
  'extra',
  'practicas',
  'tfg',
  'entidades',
  'proyecto',
]
function result(answer, refs = [], local = false) {
  const links = [...new Set(refs)]
    .filter((k) => Object.hasOwn(sources, k))
    .slice(0, 2)
    .map((k) => {
      const [label, url] = sources[k]
      return { label, url }
    })
  return { answer, links, local }
}

function fallback(question, history) {
  let q = normalize(question)
  if (/^(hola|buen[oa]s|gracias)\b/.test(q) && q.length < 20)
    return {
      ...result('¿Qué te gustaría saber sobre SocialFECEM?', [], true),
      suggestions: [...profiles.keys()],
    }
  const role = history
    .map((h) => h.question)
    .reverse()
    .find((q) => profiles.has(q))
  if (role === 'Soy entidad' && /proponer un tfg|aula/.test(q)) q = 'entidad'
  if (role === 'Soy docente' && q === 'dirigir un tfg') q = 'docente'
  if (/contact|correo|mail|como escrib/.test(q) && /universa|practica/.test(q))
    return result(
      'Para prácticas, convenios y autocandidaturas puedes dirigirte a UNIVERSA en practicas@unizar.es o consultar el portal de empleabilidad.',
      ['practicas', 'universa'],
      true,
    )
  if (/contact|correo|mail/.test(q) && /profesor|tutor/.test(q)) q = 'profesorado'
  if (!/contact|correo|mail|escrib|dudas/.test(q)) q = q.replace(/universa/g, 'practicas')
  const matches = topics.filter(([, regex]) => regex.test(q))
  const chosen = matches.sort(([a], [b]) => priority.indexOf(a) - priority.indexOf(b))[0]
  if (!chosen)
    return result(
      'Ahora solo puedo consultar las respuestas locales de SocialFECEM. Prueba a preguntar por prácticas, TFG o actividades de aula. Para otras dudas, escribe al equipo.',
      ['equipo'],
      true,
    )
  return result(chosen[3], chosen[2], true)
}

export function preflight({ question, history = [] }) {
  if ([question, ...history.flatMap((h) => [h.question, h.answer])].some(isSensitive))
    return {
      private: true,
      answer:
        'Por privacidad, reformula la pregunta sin nombres, datos personales, identificadores ni enlaces. No he enviado esta consulta a OpenAI.',
    }
  if (profiles.has(question)) {
    const [answer, suggestions] = profiles.get(question)
    return { answer, suggestions }
  }
}
export function localChat({ question, history = [] }) {
  return preflight({ question, history }) ?? fallback(question, history)
}
export { result, isSensitive, fallback }
