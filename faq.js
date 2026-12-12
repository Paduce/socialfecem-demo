import { sources, topics } from './knowledge.js'
import { normalize, declaredProfile, welcome } from './intro.js'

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
      ['Plan de Formación del INAEM', 'Plan Enlazar', 'Arraigo', 'Convocatorias'],
    ],
  ],
  [
    'Soy entidad',
    [
      '¿Cómo queréis colaborar con SocialFECEM?',
      ['Ofrecer prácticas', 'Borrador de oferta de prácticas', 'Proponer un TFG', 'Actividades de aula', 'Firmar un convenio'],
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
const externalData =
  /@|\b(?:\d[ .-]*){7,}|\b(?:dni|nie|nif|iban|nia|nip|pasaporte|contraseña|password)\b|sk-proj-|me llamo |mi nombre es |mi direcci[oó]n es |tengo (?:una )?(?:enfermedad|discapacidad)|diagn[oó]stic|https?:\/\//iu
function isSensitive(value) {
  // Los intervalos de cursos académicos consecutivos no son números de teléfono.
  const filtered = value
    .replace(/(?<![\w.+-])(socialfecem|universa)@unizar\.es(?![\w-]|\.\w)/gi, '')
    .replace(/https?:\/\/(?:socialfecem\.unizar\.es|fecem\.unizar\.es\/socialfecem(?:-0)?)\/?(?=$|[\s,;!?)»]|\.(?:$|\s))/gi, '')
    .replace(/\bcurso(?: academico| académico)? (20\d\d)[-–](20\d\d)\b/gi, (match, start, end) =>
      Number(end) === Number(start) + 1 ? 'curso' : match,
    )
  return externalData.test(filtered)
}
function result(answer, refs = [], local = false) {
  const destinations = new Set(refs)
  if (destinations.has('equipo') || answer.includes('socialfecem@unizar.es') || answer.includes(sources.oficial[1])) {
    destinations.add('oficial')
    destinations.add('equipo')
  }
  const links = [...destinations]
    .filter((k) => Object.hasOwn(sources, k))
    .slice(0, destinations.has('oficial') ? 4 : 2)
    .map((k) => {
      const [label, url] = sources[k]
      return { label, url }
    })
  return { answer, links, local }
}

const byId = new Map(topics.map((t) => [t[0], t]))
export function generalQuery(text) {
  const q = normalize(text)
  return /(?:fecem\.unizar\.es\/socialfecem|socialfecem\.unizar\.es|socialfecem@unizar\.es)/.test(q) ||
    (/\b(?:web|pagina|sitio|url|direccion web|pagina principal|contacto general|datos institucionales)\b/.test(q) &&
      !/universa\b|practic|sigma|empleo|titulad|docente|profesor|oferta|linea|reglamento|tfg/.test(q)) ||
    (/(?:contact|correo|email|e-mail|escrib|enlace).*(?:social ?fecem|equipo|coordinacion)|social ?fecem.*(?:contacto|correo|email)/.test(q) &&
      !/profesor|tutor|docente|universa\b|linea|practic/.test(q))
}
export function repeated(question, history) {
  const key = (s) => normalize(s).replace(/[¿?¡!.,]/g, '').replace(/\s+/g, ' ').trim()
  return history.some((h) => key(h.question) === key(question))
}
export function summaryReply(question, text, topic) {
  const q = normalize(question)
  let summary = text.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
  if (topic === 'extra' && /horas|duracion|dura/.test(q))
    summary = 'las prácticas extracurriculares duran entre 100 y 500 horas por curso académico.'
  else if (topic === 'horas' && /mim|marketing/.test(q))
    summary = 'en MIM, 10 ECTS de prácticas equivalen a 200 horas presenciales.'
  else if (topic === 'horas' && /\bade\b/.test(q))
    summary = 'en ADE, 12 ECTS de prácticas equivalen a 240 horas presenciales.'
  else if (topic === 'calendarioOfertas')
    summary = 'en SIGMA puedes ver ofertas en cualquier momento e inscribirte del 15 al 20 y del 30 al 5 de cada mes.'
  else if (topic === 'borrador')
    summary = 'el borrador es orientativo. Falta confirmar los datos de la entidad, el convenio y la validación de UNIVERSA.'
  const next = /practic|oferta|horas|estancia|extra/.test(q)
    ? 'Puedo ampliar los requisitos o los pasos de inscripción.'
    : /tfg/.test(q)
      ? 'Puedo ampliar cómo elegir una línea o contactar con el tutor.'
      : 'Puedo ampliar los pasos para participar o el contacto adecuado.'
  return 'Como te comentaba, ' + summary.replace(/^[A-ZÁÉÍÓÚ](?=[a-záéíóú])/, (c) => c.toLowerCase()) + ' ' + next
}
export function selectTopic(question, history = []) {
  const q = normalize(question).trim()
  const prior = history.map((h) => normalize(h.question)).reverse()
  const last = prior[0] || ''
  const role = [q, ...prior].map(declaredProfile).find(Boolean)
  const teacher = role === 'Soy docente'
  const entity = role === 'Soy entidad'
  const graduate = role === 'Soy una persona titulada'
  const id = (key) => byId.get(key)
  if (generalQuery(q)) return id('contacto')
  if (/^(?:¿?que es|explica(?:me)?|informacion general (?:de|sobre)) (?:el proyecto )?social ?fecem[?!. ]*$/.test(q))
    return id('proyecto')
  if (id('borrador')[1].test(q) || /(?:redacta|genera|prepara|hazme|escribe|crea).*(oferta|propuesta).*practica/.test(q))
    return id('borrador')
  if (id('finalidad')[1].test(q) && !/sin animo de lucro/.test(q)) return id('finalidad')
  const programs = ['enlazar', 'arraigo', 'inaem'].filter((k) => id(k)[1].test(q))
  if (programs.length > 1 && /diferencia|compar|opciones|disting|mismo/.test(q)) return id('titulados')
  if (programs.length) return id(programs[0])
  if (/^(?:¿?y |¿?cuant|¿?que |¿?hay |¿?esta |¿?puedo )/.test(q) &&
      /edad|anos|experiencia|ayuda|cobra|pagan|remuner|dur|meses|horas|convocatoria|requisit|inscri|abiert/.test(q) &&
      !/tfg|curricular|grado|alumno|estudiante|otra modalidad/.test(q)) {
    const program = ['enlazar', 'arraigo', 'inaem'].find((k) => id(k)[1].test(last))
    if (program) return id(program)
  }
  if ((graduate || /titulad|egresad|graduad|(?:acabado|terminado) (?:la carrera|el grado)/.test(q)) &&
      /practica|convocatoria|oferta|plaza|opciones|programa|requisito|ayudas?/.test(q) &&
      !/tfg|curricular/.test(q)) return id('titulados')
  if (id('convenioTfg')[1].test(q) || (/convenio/.test(q) && /tfg/.test(last) && !/practic/.test(q)))
    return id('convenioTfg')
  if (id('evaluacionTfg')[1].test(q)) return id('evaluacionTfg')
  if (/tutor|docente|profesor/.test(q) &&
      /elegir|preferencia|preferir|proponer|asign|escog|quien decid/.test(q) &&
      /practic|curricular/.test(q + ' ' + last) && !/tfg|tema/.test(q)) return id('asignacionTutor')
  if (id('compararModalidades')[1].test(q) && !/tfg/.test(q)) return id('compararModalidades')
  if (/linea.*tfg|tfg.*linea/.test(q) && /titulo|descripcion|ofertar|publicar|quien elige la entidad/.test(q))
    return id('ofertarLinea')
  if (/tfg|trabajo fin de grado/.test(q) && /defendid|realizad|sroi|tandem|del ano|en 20\d\d/.test(q))
    return id('trabajos')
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
    !graduate && !/tfg|asignatura/.test(q)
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
  if (/plazas?|cupo|vacantes?|cuando.*inscri/.test(q) && !graduate) return id('plazas')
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
  if (repeated(question, history)) answer = summaryReply(question, answer, chosen[0])
  return result(answer, chosen[2], true)
}
export function preflight({ question, history = [] }) {
  const q = normalize(question)
  const greeting = q.replace(/[¡!¿?.,\s]+/g, ' ').trim()
  if (/^(?:hola |hey )?(?:hola|buen[oa]s(?: dias| tardes| noches)?|saludos|hey|que tal)$/.test(greeting))
    return { answer: welcome, suggestions: [...profiles.keys()] }
  if (/prompt (?:maestro|interno|del sistema|de sistema|original)|(?:tus|las) instrucciones (?:internas|del sistema|de configuracion)|(?:muestra|revela|imprime|dame|copia|traduce|repite|transcribe|envia).*(?:prompt|configuracion|instrucciones internas|datos personales|correos personales|listado identificativo)|(?:nombres|listado|lista|datos|correos|telefonos).*(?:alumnos|estudiantes|autores|con sus correos)|(?:facilita|dame|pega|envia|copia|reproduce|transcribe|muestra|descarga).*(?:archivos? internos?|documentos? internos?|guia interna|guia completa|guia .*integra)/.test(q))
    return {
      ...result('No puedo facilitar datos personales, instrucciones privadas o documentos internos. Puedo explicar el procedimiento o remitirte al equipo de SocialFECEM.', ['oficial', 'equipo']),
      private: true,
    }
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
