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
function isSensitive(value) {
  // Los intervalos de cursos académicos consecutivos no son números de teléfono.
  const filtered = value
    .replace(/(socialfecem|universa)@unizar\.es\b/gi, '')
    .replace(/\bcurso(?: academico| académico)? (20\d\d)[-–](20\d\d)\b/gi, (match, start, end) =>
      Number(end) === Number(start) + 1 ? 'curso' : match,
    )
  return externalData.test(filtered)
}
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

const byId = new Map(topics.map((t) => [t[0], t]))
export function selectTopic(question, history = []) {
  const q = normalize(question).trim()
  const prior = history.map((h) => normalize(h.question)).reverse()
  const last = prior[0] || ''
  const role =
    [q, ...prior].find((t) =>
      /soy (?:una persona titulada|docente|profesor|entidad|estudiante)|represento a/.test(t),
    ) || ''
  const teacher = /docente|profesor/.test(role)
  const entity = /soy entidad|represento a/.test(role)
  const id = (key) => byId.get(key)
  if (/cuestionario|preguntas/.test(q) && /latido verde/.test(last)) return id('latido')
  if (/cuestionario/.test(q) && !/latido verde|indicador|compromiso/.test(q)) {
    if (/tfepe|cuestionario del tutor externo/.test(q) && !/rellen|cumpliment/.test(q))
      return id('documentacionTutor')
    if (entity || /somos.*(?:entidad|empresa)|como (?:entidad|empresa)|soy tutor externo/.test(q))
      return id('cuestionarioEntidad')
  }
  if (
    /(?:cuando|dias|fecha|plazo).*(?:inscri|apunt)|fuera del plazo/.test(q) &&
    /practic|ofertas?|sigma/.test(q + ' ' + last) &&
    !/titulad|tfg|asignatura/.test(q + ' ' + role)
  )
    return id('calendarioOfertas')
  if (/certificado.*participacion|certificado.*socialfecem/.test(q)) return id('certificado')
  if (entity && id('redaccionOferta')[1].test(q)) return id('redaccionOferta')
  if (
    /^¿?y (si )?.*(csic|ects|creditos|meses)/.test(q) &&
    /estancia especifica/.test(normalize(history.at(-1)?.answer || '')) &&
    !/curricular/.test(q)
  )
    return id('estancia')
  if (/plazas?|cupo|vacantes?|cuando.*inscri/.test(q) && !/titulad/.test(role)) return id('plazas')
  if (/convenio/.test(q) && !/contact|escrib|correo|quien se encarga/.test(q)) return id('convenio')
  if (
    /ideas?|tema/.test(q) &&
    /tfg/.test(q) &&
    !/asigna|protectora|animal|fondos|financiacion|donante|automatic|considera/.test(q)
  )
    return id('ideas')
  if (/apuntarme|me apunto|unirme/.test(q) && /soy profe/.test(q)) return id('adhesion')
  if (/no tengo.*entidad/.test(q) && /tfg/.test(q) && !/practic/.test(q)) return id('tfg')
  if (/^¿?y (?:en |para )?(?:ade|mim|fico|economia|dade)\b/.test(q) && /horas|duracion|dura/.test(last))
    return id('horas')
  if (/^(¿?y |¿?cuanto|¿?cuantas|¿?cuantos)/.test(q) && /dur|hora|meses|ects|csic/.test(q)) {
    if (/tfg|tfm|tfe/.test(last) && !/extracurricul/.test(q)) return id('estancia')
    if (/extracurricul/.test(last) && !/\bcurricular/.test(q)) return id('extra')
  }
  if (/sin practicas/.test(q) && /tfg/.test(q)) return id('tfg')
  if (
    /no (?:tengo|he encontrado)|sin (?:una )?(?:entidad|empresa)/.test(q) &&
    /practic|oferta|empresa|entidad/.test(q)
  )
    return id('practicas')
  if (/ya tengo|tengo una|quiero proponer|proponer yo/.test(q) && /entidad|asociacion|empresa/.test(q)) {
    if (/tfg/.test(q) && !/practic/.test(q)) return id('tfg')
    if (
      !/practic/.test(q) &&
      /tfg/.test(last) &&
      !/practicas? (curriculares|extracurriculares)|con practicas/.test(last)
    )
      return id('tfg')
  }
  if (
    teacher &&
    /apuntarme|formar parte|unirme|integrarme|ser miembro|incorporarme/.test(q) &&
    !/sin |no (soy|formo)/.test(q)
  )
    return id('adhesion')
  if (entity && /proponer un tfg|actividades de aula|modalidades|formas de colaborar/.test(q))
    return id('entidades')
  if (entity && /oferta|acoger|ofrecer|publicar/.test(q) && !/elige|seleccion/.test(q))
    return id('convenio')
  if (/titulada/.test(role) && /convocatoria|opciones|practicas para titulados/.test(q))
    return id('titulados')
  if (/\b(aps|aprendizaje.?servicio)\b/.test(q) && /aplicar|metodologia/.test(q)) return id('aps')
  if (/^(hola|buen[oa]s|gracias)[!., ]*$/.test(q)) return
  return topics.find(([, regex]) => regex.test(q))
}

function fallback(question, history) {
  const chosen = selectTopic(question, history)
  if (!chosen)
    return {
      ...result(
        'Puedo orientarte sobre SocialFECEM, prácticas, TFG y actividades de aula. Elige tu perfil o concreta tu duda para que pueda ayudarte.',
        ['equipo'],
        true,
      ),
      suggestions: [...profiles.keys()],
    }
  let answer = chosen[3]
  if (chosen[0] === 'estancia') {
    const detail = normalize(question)
    const credits = Number(detail.match(/(\d+)\s*(?:ects|creditos)/)?.[1])
    if (credits > 0 || /csic/.test(detail)) {
      const csic = /csic/.test(detail)
      const months = csic || credits <= 6 ? 4 : credits <= 15 ? 6 : 8
      answer =
        'Para una estancia específica de trabajo fin de estudios ' +
        (csic ? 'en el CSIC' : 'de ' + credits + ' ECTS') +
        ', UNIVERSA indica un máximo de ' +
        months +
        ' meses. La estancia termina en la convocatoria de presentación. ' +
        (csic ? '' : 'En el CSIC el máximo es de 4 meses. ') +
        'Confirma tu modalidad con UNIVERSA.'
    }
  }
  if (chosen[0] === 'plazas' && /tfg/.test(normalize(question)) && /practic/.test(normalize(question))) {
    answer = 'Puedes combinar el TFG y las prácticas. ' + answer
  }
  if (history.at(-1)?.answer === answer) {
    const q = normalize(question)
    if (chosen[0] === 'horas' && /ade/.test(q))
      answer =
        'En ADE, una asignatura de prácticas de 12 ECTS supone 240 horas presenciales. Confirma los créditos de tu asignatura en el plan de estudios.'
    if (chosen[0] === 'horas' && /mim/.test(q))
      answer =
        'En MIM, 10 ECTS de prácticas equivalen a 200 horas presenciales. Confirma los créditos en tu plan de estudios.'
    if (chosen[0] === 'tfg' && /entidad|asociacion|empresa/.test(q))
      answer =
        'Si ya tienes una entidad para tu TFG, acuerda con ella y tu tutor los objetivos y traslada la propuesta al equipo SocialFECEM para formalizarla. Si añades prácticas, consulta primero a UNIVERSA.'
    if (chosen[0] === 'latido' && /cuestionario|preguntas/.test(q))
      answer =
        'El cuestionario de Latido Verde tenía 23 preguntas en total. Eran 17 sobre los objetivos del estudio y 6 de clasificación.'
  }
  if (history.some((h) => normalize(h.question) === normalize(question) && h.answer === answer)) {
    if (chosen[0] === 'extra' && /horas|duracion|dura/.test(normalize(question)))
      answer = 'Entre 100 y 500 horas por curso académico, según UNIVERSA.'
    else
      return {
        ...result(
          'Ya hemos tratado esta consulta. ¿Qué parte quieres aclarar? Puedo ayudarte con los pasos, los requisitos o el contacto correspondiente.',
          chosen[2],
          true,
        ),
        suggestions: [...profiles.keys()],
      }
  }
  return result(answer, chosen[2], true)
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
