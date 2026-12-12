import { topics } from '../knowledge.js'
import { contexto, limpiar, fin, practica } from './contexto.js'
import { guiaDocente } from './guias-docentes.js'
import { proyecto } from './proyecto.js'
import { trabajos } from './trabajos.js'
import { practicas } from './practicas.js'
import { evaluacion } from './evaluacion.js'
import { ejemplos, ejemplosAula, refinarEjemplos } from './ejemplos.js'
import { idea, propuestas, borrador } from './propuestas.js'
import { continuar } from './continuaciones.js'
import { concretar, combinar, periodosExtra } from './conversacion.js'
import { gradoDe, consultaPlan, datosTfg, horasCurriculares, cursoNoVerificado } from './planes.js'
import { finEstudios, seguimiento } from './rutas-academicas.js'
import { ofrecer, titulados, tramites } from './rutas-practicas.js'

const base = Object.fromEntries(topics.map(([id, , keys, text]) => [id, [keys.join(' '), text]]))
export const fichas = { ...base, ...practicas, ...trabajos, ...proyecto, ...evaluacion }
const opciones = {
  grados: ['Asignaturas de ejemplo', 'Requisitos para hacer prácticas', 'Cómo hacer un TFG'],
  inscripcion: [
    'Inscripción en SocialFECEM',
    'Prácticas curriculares',
    'TFG + prácticas',
    'Actividades de aula',
  ],
  formulario: ['¿Cómo elijo la línea de TFG?', '¿Cómo busco prácticas?', 'Checklist de participación'],
  docencia: [
    'Colaboración puntual como docente',
    'Unirme al grupo como docente',
    'Proponer una actividad en mi asignatura',
  ],
  clases: ['Asignaturas de ejemplo', 'Fases del ApS', 'Actividades con A Vecinal'],
  plazos: ['No me aparecen ofertas en SIGMA', 'Cómo adjuntar el CV', '¿Qué significa preseleccionado?'],
  autocandidatura: ['Registro del Anexo I', '¿Cómo elijo tutor de prácticas?', '¿Puedo empezar sin firmar?'],
  registro: [
    'Cambio de condiciones de prácticas',
    'Cuestionario de estudiante',
    '¿Qué hago si no puedo empezar las prácticas?',
  ],
  pago: ['¿Quién cotiza en prácticas?', 'Condiciones de la oferta de prácticas', '¿Qué es el NUSS?'],
  firmaConvenio: ['Registro del Anexo I', '¿Cuánto dura el convenio de prácticas?'],
  propuesta: ['Proponer una actividad de aula', 'Ofrecer prácticas', 'Título de la oferta de prácticas'],
  combinacion: [
    'Convenio de TFG',
    '¿Puedo usar mi memoria de prácticas como TFG?',
    '¿Las prácticas curriculares consumen el límite de 500 horas de extra?',
  ],
  deposito: ['Fechas de depósito y defensa del TFG', 'Créditos pendientes para defender el TFG'],
  pendientes: ['Defensa de TFG con movilidad', 'Matrícula de honor en TFG'],
  proyecto: ['¿Cómo puedo participar como estudiante?', 'Prácticas curriculares', 'TFG + prácticas'],
  practicas: ['Plazos de ofertas en SIGMA', 'Ya tengo entidad para prácticas', '¿Cómo subo el CV?'],
  extra: ['¿Cuentan para créditos?', '¿Puedo elegir tutor de prácticas extracurriculares?'],
  acceso: ['Requisitos de curriculares', 'Requisitos de extracurriculares'],
  matriculaCurriculares: [
    'Plazo de matrícula de prácticas',
    'Horas de prácticas curriculares',
    '¿Dónde busco prácticas?',
  ],
  tfg: ['Elegir línea de TFG', 'Ideas de TFG', 'Convenio de TFG', 'Depósito del TFG'],
  lineas: ['No tengo director de TFG', 'Cómo adaptar una línea de TFG'],
  convenio: ['Título de la oferta', 'Borrador de oferta de prácticas', 'Ya tenemos candidato para prácticas'],
  titulados: ['Plan de Formación del INAEM', 'Plan Enlazar', 'Arraigo'],
  evaluacion: ['Guion de la memoria de prácticas', 'Cuestionario de estudiante'],
  plazosTFG: ['Depósito del TFG', 'Requisitos para defender el TFG'],
  aps: ['Fases del ApS', 'Asignaturas de ejemplo'],
}
function ficha(entry) {
  const key = typeof entry === 'string' ? entry : ''
  const fields = key ? fichas[key] : entry
  if (!fields) throw Error('Ficha de orientación desconocida: ' + key)
  const [ids, answer, suggestions = opciones[key]] = fields
  return { key, refs: ids.split(' ').filter(Boolean), answer, suggestions }
}

const solicitud = /(?:oferta|anuncio|propuesta|practic|plaza)/
const redaccion =
  /borrador|redact|prepar[ae]|hazme|haznos|dise[ñn]a|escribe|plantilla|generame|genera|crea(?:r|me)? (?:una |la )?(?:propuesta|oferta)|modelo de (?:oferta|anuncio)/
const ejemploPasado =
  /defendid|caso(?:s)? real|ejemplo (?:real|anterior)|ya (?:se |hay )|anteriores|realizad|en 20\d\d|experiencia|se (?:hizo|ha hecho|han hecho|estudio)|antecedente|curso academico 20/
const intencionIdea =
  /\b(?:ideas?|inspiracion|sugier\w*|sugerencia|propuest[ao]|tema para|me interesa|busco tema|quiero estudiar|quiero montar|como enfoco)\b/
const intencionContacto =
  /correo|contacto|contactar|email|e-mail|web (?:oficial|principal)|pagina (?:oficial|principal)|url|donde escrib/
const canalProyecto =
  /(?:correo|contacto|escrib|web|pagina|email|url).{0,34}(?:social ?fecem|equipo)|(?:web|pagina|correo|contacto|email|url) (?:principal |oficial )?del proyecto|social ?fecem.{0,23}(?:correo|web|contacto)|socialfecem-0|socialfecem\.unizar\.es/
const canalUniversa =
  /(?:contacto|contactar|comunico|escribo|correo|email|e-mail|telefono|direccion).{0,24}universa\b|universa.{0,14}(?:contacto|correo|email|telefono)|^universa$/
const dominio =
  /socialfecem|fecem|universa\b|(?:el )?proyecto\b|unizar|aprendizaje[ -]?servicio|\baps\b|ongs?\b|entidad|docente|profesor|tutori|facultad|titulacion|universitari|(?:\bade|\bdade|\bmim|\bfico|\bpdi|\bects)\b|tutor|anexo i|cuestionario|fundacion|asociacion|alumno|estudiante|curricul|asignatura|grado\b|master\b|clase|enlazar|inaem|arraigo|social.fecem|comite|asignacion|organizacion sin|formativa|compromiso|p[oó]dcast|comercio justo|codigo de oferta|entorno rural|\bods\b|indicador cc|\bcc\s?[1-6]|trabajo fin|extracurri|oferta|semestre|programa de empleo|ongd|empresa|captacion de fondos|cooperativa|asignatura|matricula|profesional|beca|baja anticipada|candidato|voluntariado|(?:de |la )practica|universidad/

function proyectoYDocencia(c) {
  const { q, docente, entidad, grad } = c
  if (
    docente &&
    /(?:colabor|participar)/.test(q) &&
    !/pertenecer|grupo|equipo|unirme|puntual|permanente|sin ser|convenio|tfg|materia|aula|asignatura|practica|ya hay|miembro|sin formar/.test(
      q,
    )
  )
    return 'docencia'
  if (
    /ya (?:soy miembro|pertenezco al equipo)|pertenezco.*automaticamente|me (?:convierte|hace).*miembro|automaticamente.*(?:equipo|miembro)|basta (?:dirigir|tutorizar)/.test(
      q,
    )
  )
    return 'colaboradorPuntual'
  if (
    /^(?:soy (?:de|del grado de|del grado en)|estudio|hago) [a-z ]+$/.test(q) &&
    gradoDe(q) &&
    !c.prac &&
    !c.tfg &&
    q.split(' ').length < 6
  )
    return 'grados'
  if (
    /asignaturas?|clase|aula/.test(q) &&
    !c.prac &&
    !c.tfg &&
    /ejempl|particip|cuales|cual |que asignatura|hay|impart|^asignatura/.test(q) &&
    !/necesidad|propone|puedo participar|actividad|actividades de aula|plantear|inscri|profesor/.test(q)
  ) {
    const estudio = gradoDe(q) ? q : c.prior.find((p) => gradoDe(p)) || ''
    return ejemplosAula(q + ' ' + estudio) || 'ejemplosClase'
  }
  if (
    c.follow &&
    !c.explicitP &&
    /asignatura|aula/.test(c.area) &&
    gradoDe(q) &&
    !c.tfg &&
    !/hora|requisito|matricul/.test(q)
  )
    return ejemplosAula(q) || 'clases'
  if (
    /(?:que|con que|cuales|listado|dime|ejemplos).*?(?:entidades|organizaciones|asociaciones|ongs|empresas)/.test(
      q,
    ) &&
    !/profesor|docente|dirigir|tutor|pueden|admit|requisit|caracteristicas|tareas|incluye|elegir|propongo|que tipo/.test(
      q,
    ) &&
    !c.tfg
  )
    return 'colaboradores'
  if (/tfg/.test(q) && /practic/.test(q) && /asignatura|aula|clase/.test(q)) return 'modalidadesEntidad'
  if (
    /profesor|docentes?/.test(q) &&
    /donde busco|directorio|escribir primero|compromet|contactar con|por area/.test(q) &&
    !c.tfg &&
    !c.prac
  )
    return 'profesorado'
  if (
    /se espera del tutor|deberes? del tutor|obligaciones del tutor|tutor.*(?:acabar|final.*proyecto|entregar.*entidad)/.test(
      q,
    )
  )
    return 'tutoria'
  if (
    /sin animo de lucro|tercer sector|empresa (?:privada|mercantil)|cooperativa|centro civico|museo|biblioteca municipal|fundacion|ong|asociacion/.test(
      q,
    ) &&
    /(?:podemos|puede|admit|cabe|encaja|es apta).*(?:participar|colabor|socialfecem)|(?:se aceptan|sirven|solo aceptais)/.test(
      q,
    )
  )
    return 'modalidadesEntidad'
  if (
    entidad &&
    /(?:queremos|necesitamos|nos gustaria|buscamos) (?:que )?(?:un[ao]? |el |la )?(?:estudiante|alumn[oa])\b/.test(
      q,
    ) &&
    !c.prac &&
    !c.tfg &&
    !/conveni|oferta|candidat|acoger|incorporar|contratar/.test(q)
  )
    return 'propuesta'
  if (
    entidad &&
    /(?:primer|primeros) (?:pasos|mensaje|correo)|contacto|proponer.*colabor|formulario|queremos colaborar|proponer un caso|proponer un tfg/.test(
      q,
    ) &&
    !c.prac
  )
    return 'propuesta'
  if (entidad && /areas|ayudarnos|pueden hacer|necesita.*apoyo|tareas.*alumn|que puede hacer/.test(q))
    return 'areasEntidad'
  if (entidad && /modalidad|opciones.*colabor|como colaborar|formas de colaborar/.test(q))
    return 'modalidadesEntidad'
  if (/quien.*(?:difusion|colaboradores)|comite organizador/.test(q)) return 'organizador'
  if (/nombr|votaci|(?:como|quien).*elig/.test(q) && /coordinacion|adjunto/.test(q)) return 'eleccion'
  if (
    /(?:baja|perder|expuls|inactiv|sin dirigir|no participar)/.test(q) &&
    /miembro|profesor|reunion|equipo/.test(q)
  )
    return 'bajaMiembro'
  if (/profesional/.test(q) && /tutor|colaborar/.test(q) && !c.tfg) return 'profesional'
  if (
    /compromis|obligacion|responsabilid/.test(q) &&
    /entidad|organizacion/.test(q) &&
    !c.tfg &&
    !/estudiante.*comprometo/.test(q)
  )
    return 'compromisoEntidad'
  if (/semestre/.test(q) && /practic/.test(q) && /minimo|compromiso|tambien|durar/.test(q)) return 'semestres'
  if (
    docente &&
    /(?:tengo que|debo|es necesario|hace falta).*(?:ser miembro|formar parte|pertenecer|unirme)/.test(q)
  )
    return 'colaboracionDocente'
  if (
    docente &&
    /solo.*(?:un semestre|este semestre|una colaboracion|actividad concreta)|(?:colaboracion|actividad) (?:temporal|aislada|puntual)/.test(
      q,
    )
  )
    return 'colaboracionDocente'
  if (
    /grupo estable|pertenecer|ser miembro|puntual|equipo.*(?:permanente|estable)|sin (?:unirme|incorporarme|adherirme)|no formo parte/.test(
      q,
    ) &&
    /sin |no |puntual|obligatori|necesario|debo pertenecer/.test(q) &&
    !/carga/.test(q)
  )
    return 'colaboracionDocente'
  if (
    (docente || /entidad|asociacion|empresa|fundacion/.test(q)) &&
    /(?:contacto|relacion).*previ|ya (?:se ha trabajado|hay relacion)|ya conoce|contactar.*antes|entidad.*conocida/.test(
      q,
    )
  )
    return 'contactoPrevio'
  if (/evaluacion multifocal|evalua\w* (?:el )?(?:aps|aprendizaje.servicio)/.test(q)) return 'multifocal'
  if (/reflexion/.test(q) && /aula|aprendizaje|aps|servicio|alumn|proyecto/.test(q)) return 'reflexion'
  if (/fases|etapas|pasos.*(?:aps|aprendizaje.servicio)/.test(q) && /aprendizaje|aps|proyecto|aula/.test(q))
    return 'fases'
  if (/voluntariado/.test(q) && /aps|aprendizaje|mismo|diferencia/.test(q)) return 'apSVsVoluntariado'
  if (
    /proyecto de aula|(?:proponer|proponemos|organizar).*actividad (?:de |en el )?aula|plantear.*actividad|(?:idea|actividad|incorpora|proyecto|trabajo).*asignatura|fictici|caso simulado|propuesta de aula/.test(
      q,
    ) &&
    !/ejempl|antecedent|se han hecho|se ha hecho|se hicieron|se hizo|realizad|que asignatura|participar|hay|inscrib|modali|opcion|donde puedo aplicar/.test(
      q,
    ) &&
    !c.prac
  )
    return 'aulaDocente'
  if (
    (docente || /ser (?:profesor|miembro)|formar parte (?:del grupo|de socialfecem)|carga docente/.test(q)) &&
    /apuntarme|(?:unir|sumar|incorporar)me|me (?:uno|incorporo|sumo)|entrar|formar parte|ser miembro|carga docente|adhesio/.test(
      q,
    )
  )
    return 'adhesion'
  if (/formulario/.test(q) && /enviado|rellenado|completado|cumplimentado/.test(q)) return 'trasFormulario'
  if (
    /^(?:quiero |como |donde )?(?:inscribirme|apuntarme|me inscribo|me apunto) en la (?:web|pagina)/.test(q)
  )
    return 'formulario'
  if (
    /apunt|formulario|inscrip|inscrib/.test(q) &&
    /socialfecem|proyecto/.test(q) &&
    !/inscri.*(?:oferta|sigma)/.test(q)
  )
    return 'formulario'
  if (
    /otra facultad|otro centro|no (?:soy|estudio) (?:de |en )(?:esta |la )?facultad|otra universidad/.test(q)
  )
    return 'fueraFacultad'
  if (
    /international business|que titulaciones|que grados|\bdade\b.*(?:particip|entro|apunt|socialfecem)|puedo (?:apuntar|participar).*si (?:estudio|soy de)/.test(
      q,
    ) &&
    !c.tfg &&
    !c.prac &&
    !grad
  )
    return 'grados'
  if (
    /(?:primer[o]? (?:de|curso|ano|semestre|grado)|1[º°o]|aun me falta|antes de cuarto)/.test(q) &&
    !c.prac &&
    !/plazo|convocatoria|mensaje|contacto/.test(q)
  )
    return 'primerCurso'
  if (
    /asignaturas? de ejemplo|periodismo|proyecto (?:socialfecem )?en clase|actividades de aula|(?:que|hay|alguna).*asignatura|clases? de (?:ade|eco|mim|fico)|ejemplo.*(?:aula|curso)|incorporo.*asignatura/.test(
      q,
    ) &&
    !c.prac &&
    !c.tfg &&
    !/particip|plantea/.test(q)
  )
    return ejemplosAula(q) || (/ejemplo/.test(q) ? 'ejemplosClase' : 'clases')
}

function decidir(c, seleccionar) {
  const { q, last, prev, area, tfg, tfm, prac, grad, extra, curr, entidad, docente, follow } = c
  const textoPrevio = prev.join(' ')
  if (periodosExtra(c)) return 'sumaHoras'
  if (
    curr &&
    extra &&
    !tfg &&
    !grad &&
    !entidad &&
    /\d+ *(?:h|horas)\b/.test(q) &&
    /(?:luego|despues|ademas|combinar|sumar|cuentan|computan|consumen|reducen|limite|acumula|otras \d+|en total)/.test(
      q,
    ) &&
    !/reconoc|convalid/.test(q)
  )
    return 'sumaHoras'
  if (
    prac &&
    !tfg &&
    !grad &&
    /\b90\b/.test(q) &&
    /\b120\b/.test(q) &&
    !/\b(?:horas?|h|dias?|euros?)\b/.test(q) &&
    /creditos|ects|minimo|requisito|aprobados|superados|me piden|hacen falta|necesito/.test(q)
  )
    return 'modalidades'
  if (
    !tfg &&
    !prac &&
    !docente &&
    !entidad &&
    !grad &&
    gradoDe(q) &&
    /(?:puedo|podria|quiero|opciones? de|como) (?:participar|colaborar)|se admite.*(?:grado|carrera)/.test(
      q,
    ) &&
    !/asignatur|aula|clase|segundo|primero|[12]º/.test(q)
  )
    return 'grados'
  if (
    grad &&
    /\bvoluntari(?:ado|[oa])\b/.test(q) &&
    /no (?:quiero|busco|me interesan) (?:hacer )?practicas|(?:trabajar|unirme|colaborar|participar) como voluntari/.test(
      q,
    )
  )
    return 'voluntarioTitulado'
  if (
    !tfg &&
    /(?:el |un |la |una )?(?:estudiante|alumn[oa]|persona seleccionada) no (?:se (?:ha )?present|ha (?:venido|acudido)|se (?:ha )?incorpor)/.test(
      q,
    ) &&
    /primer dia|practica|inicio|incorporacion/.test(q) &&
    !/examen|clase|asignatura/.test(q)
  )
    return 'ausenciaEntidad'
  if (
    docente &&
    !tfg &&
    /(?:entrar|acceder|ver |consultar|localizar)/.test(q) &&
    /(?:encuestas?|cuestionarios?|informes?)\b/.test(q) &&
    /empresa|extern[oa]|entidad|ong|practica|tfepe/.test(q)
  )
    return 'documentacionTutor'
  if (!tfg && !prac && /memoria/.test(q) && /plantilla|modelo|formato|idioma|ingles|castellano/.test(q))
    return 'aclararMemoria'
  if (
    follow &&
    /memoria/.test(last) &&
    /^(?:la |el )?(?:de |del )?(?:tf[gme]|practicas)(?: (?:de |en )?(?:ade|mim|economia|fico|dade))?$/.test(q)
  ) {
    if (/plantilla|modelo|formato/.test(last)) {
      if (prac) return 'guionMemoria'
      if (tfg) return guiaDocente({ ...c, q: q + ' portada' })
    }
    if (/ingles|idioma|castellano/.test(last) && tfm)
      return [
        'tfgCentro',
        'No tengo verificado el idioma de la memoria de tu TFM. Confirma la guía de la asignatura con la dirección y la coordinación de tu máster antes de redactarla.',
      ]
    if (/ingles|idioma|castellano/.test(last) && tfg && !tfm)
      return guiaDocente({ ...c, q: q + ' idioma de la memoria' }) || 'ingles'
    if (/subir|subo|cargar|enviar|entregar/.test(last))
      return tfg ? (tfm ? 'depositoTFM' : 'deposito') : 'subirMemoria'
  }
  if (
    prac &&
    !tfg &&
    ((/memoria/.test(q) && /idioma|ingles|castellano/.test(q)) ||
      (follow &&
        /memoria/.test(last) &&
        /idioma|ingles|castellano/.test(last) &&
        /^(?:la )?(?:de )?practicas$/.test(q)))
  )
    return [
      'guion normativa',
      'No tengo verificado un permiso general para redactar en inglés la memoria de prácticas. Acuerda el idioma con el tutor académico y comprueba la guía de la asignatura antes de empezar. No apliques las reglas de defensa del TFG a la memoria de prácticas.',
    ]
  if (!tfg && !prac && /matricula de honor/.test(q)) return 'aclararHonor'
  if (
    /lista de (?:pasos|comprobacion)|checklist|que (?:revisar|comprobar|tener en cuenta|debo hacer).*?(?:antes durante|al (?:terminar|acabar) la actividad)|antes durante y despues/.test(
      q,
    )
  )
    return 'listaPasos'
  if (
    /como (?:se usa|utilizo) (?:la|esta) web|que (?:haces|puedes hacer|te puedo preguntar)|que sabes hacer/.test(
      q,
    )
  )
    return 'limites'
  if (
    /^(?:y )?(?:cual es |dame |me das |dime )?(?:el |vuestro |vuestra )?(?:correo(?: electronico)?|email|e-mail|direccion de contacto|como contacto|como os contacto)$/.test(
      q,
    )
  )
    return prac && !tfg ? 'contactoUniversa' : 'contactoGeneral'
  if (/quien es mi tutor|como se llama mi tutor|como se (?:quien|que tutor) me|quien me ha tocado/.test(q))
    return 'tutorPrivado'
  if (
    /^(?:y )?(?:hace falta|necesito|es necesario|tengo que firmar) (?:un |el )?convenio$/.test(q) &&
    !entidad &&
    !tfg &&
    !practica.test(area)
  )
    return 'conveniosDistintos'
  if (/(?:convenio|firma).*otra universidad|otra universidad.*convenio/.test(q)) return 'firmaConvenio'
  if (/tiempo (?:de |para )?respuesta|cuanto (?:tard|tiempo).*?(?:respon|contest)|plazo.*contesta/.test(q))
    return 'respuestas'
  if (
    /guia local|como funciona (?:este|el) (?:asistente|chat)|quien (?:me )?(?:responde|contesta) aqui|\bquien eres\b|eres (?:una? )?(?:bot|chatbot|ia|persona|humano)|te puedes equivocar|puedo (?:fiarme|confiar)|eres fiable|(?:datos|informacion|respuestas).{0,17}(?:fiables?|actualizad|correct[ao]s?)|correctas.*(?:dices|respondes)/.test(
      q,
    )
  )
    return 'limites'
  if (
    /(?:correo|contactar|escribir|llamar|contacto).*(?:entidad|organizacion|empresa|asociacion|fundacion).*(?:del tfg|del proyecto de|del caso|que hizo)/.test(
      q,
    )
  )
    return 'contactarCaso'
  if (
    /tutor academico|tutor de la entidad/.test(q) &&
    /califica|opinion|influye|cuenta.*nota/.test(q) &&
    !tfg &&
    /tambien|solo|valoracion/.test(q)
  )
    return 'resultadoEntidad'
  if (
    /(?:unidad|departamento|servicio|instalaciones|dependencias|laboratorio) (?:de |en )?(?:la |mi )?(?:propia )?(?:unizar|universidad|uz)\b|(?:en|para) la propia universidad/.test(
      q,
    ) &&
    !/servicio de orientacion|otra universidad|universidad de (?!zaragoza)/.test(q)
  ) {
    if (tfg) return 'estanciaUZ'
    if (extra) return 'extraUZ'
    if (/practica|solicitud|formulario|autocandid/.test(q)) return 'solicitudUZ'
  }
  if (tfg && /nuss|numero de afiliacion|numero de la seguridad social/.test(q)) return 'nussTFG'
  if (/(?:a donde|donde|a quien) (?:puedo )?escrib(?:ir|o).*(?:mas informacion|dudas|consulta)/.test(q))
    return prac ? 'contactoUniversa' : 'contactoGeneral'
  if (/telefono.*(?:contacto|equipo|socialfecem|universa)|(?:socialfecem|universa).*telefono/.test(q))
    return /universa/.test(q)
      ? [
          'universa estudiantes',
          'No tengo verificado un teléfono para tu trámite. Utiliza la página oficial de UNIVERSA o su correo general universa@unizar.es.',
        ]
      : [
          'oficial equipo',
          'No tengo verificado un teléfono de contacto del proyecto. Puedes escribir a socialfecem@unizar.es o consultar https://socialfecem.unizar.es/.',
        ]
  if (
    /^(?:y )?(?:como hablo|como contacto|puedo contactar|como me comunico|como puedo hablar) con (?:el|vuestro) equipo\b/.test(
      q,
    )
  )
    return 'contactoGeneral'
  if (
    /como (?:me )?puedo (?:unir|sumar|inscribir|apuntar)|por donde (?:empiezo|empezar)|ni idea de donde empezar/.test(
      q,
    ) &&
    !tfg &&
    !prac &&
    !entidad &&
    !docente &&
    !grad
  )
    return 'inscripcion'
  if (/(?:estudio|soy estudiante|soy alumno) (?:de|en) (?:la )?(?:usj|universidad (?!de zaragoza))/.test(q))
    return 'fueraFacultad'
  if (
    /(?:correo|email|contacto).{0,15}(?:practicas|universa)|(?:practicas|universa).{0,20}(?:su correo|email|correo de universa)/.test(
      q,
    ) &&
    /socialfecem|equipo/.test(q) &&
    !/ofertas|anexo|preseleccion|cambio|baja/.test(q)
  )
    return [
      'estudiantes universa oficial equipo',
      'Para gestiones de prácticas escribe a universa@unizar.es. Para el encaje de la actividad en SocialFECEM, contacta con socialfecem@unizar.es. La página principal del proyecto es https://socialfecem.unizar.es/.',
    ]
  if (
    /empleabilidad|empleo[. ]unizar/.test(q) &&
    /universa|sigma|me (?:pasan|han dado)|buscar|pido|solicit|inscri|donde|ent(r|rar)|web|link|enlace/.test(
      q,
    ) &&
    !/docente|cuestionario|oferta de empleo|titulad|cv de|tutores/.test(q) &&
    !entidad
  )
    return 'portal'
  if (
    /^(?:y )?(?:donde |en que sitio )?(?:tengo que )?(?:miro|busco|entro|pido|consulto|veo)\b/.test(q) &&
    /practic/.test(q) &&
    /empleo\.unizar|empleabilidad|sigma/.test(q) &&
    !entidad &&
    !/nota|cuestionar|certific|filtro/.test(q)
  )
    return 'portal'
  if (
    !grad &&
    !tfm &&
    !/defen|erasmus|movilidad|exposicion|desafio|arraigo/.test(q) &&
    (tfg || !prac) &&
    /empresa|entidad|asociacion|fundacion|ong/.test(q) &&
    /fuera de (?:zaragoza|aragon)|otra (?:provincia|ciudad|comunidad autonoma)|otro municipio|solo (?:es )?para .*de (?:zaragoza|aragon)/.test(
      q,
    )
  )
    return 'territorioEntidad'
  if (
    prac &&
    !tfg &&
    !grad &&
    /remoto|desde casa|teletrabaj|modalidad (?:a distancia|online)|fuera de (?:zaragoza|aragon)|otra (?:provincia|ciudad|comunidad autonoma)|otro municipio/.test(
      q,
    )
  )
    return 'lugarPracticas'
  if (
    prac &&
    !tfg &&
    !grad &&
    /(?:puedo|compatib|simultane).*trabaj.*(?:a la vez|otro sitio|otra empresa|mismo tiempo)|(?:trabaj|contrato).*(?:otra empresa|otro sitio).*practica/.test(
      q,
    )
  )
    return 'compatibilidadTrabajo'
  if (
    !tfg &&
    /(?:adelantar|anticipar) (?:el |mi |un )?(?:trabajo|tareas)|(?:antes|ya|ahora).*(?:luego|despues).*(?:contar|poner|registrar|reconocer).*practic/.test(
      q,
    ) &&
    prac
  )
    return 'pendiente'
  if (
    !tfg &&
    /(?:vaya|empiece|incorpor|comien|empie|ir desde).*(?:sin papeles|no (?:hay|tengo) (?:papeles|el anexo)|sin firmar)|(?:esperar.*firma|firma.*esperar).*(?:practica|empresa)|(?:practica|empresa).*(?:esperar.*firma|firma.*esperar)|empresa.*(?:vaya|empiece).*(?:no tengo|sin firmar)/.test(
      q,
    )
  )
    return 'pendiente'
  if (
    /como (?:puedo )?(?:saber|ver|consultar|recibir).*nota|donde (?:puedo )?(?:ver|consultar|veo|consulto|miro|mirar).*nota/.test(
      q,
    ) &&
    prac &&
    !tfg
  )
    return 'notaPracticas'
  if (
    /(?:\bplazo|cuantos dias|cuando|cuanto tiempo).*(?:memoria|informe final)|(?:memoria|informe final).*plazo/.test(
      q,
    ) &&
    prac &&
    !tfg
  )
    return 'plazoMemoria'
  if (
    /(?:donde|como) (?:puedo )?(?:ver|encontrar|consultar|conocer|saber).*(?:mi tutor|tutor asignado)/.test(q)
  )
    return 'tutorPrivado'
  if (
    /entidades|empresas|asociaciones/.test(q) &&
    /listado|buscador|donde (?:veo|consulto)|(?:tienen|hay) (?:un )?convenio/.test(q) &&
    /convenio|ofertas|plazas|practica/.test(q)
  )
    return 'entidadesActuales'
  if (
    /(?:puedo|podria|es posible).*?(?:elegir|proponer).*(?:ong|entidad|asociacion|empresa).*(?:listado|lista|aparezca)/.test(
      q,
    ) &&
    !tfg &&
    !prac
  )
    return 'proponerEntidad'
  if (
    !/correo|email|contacto|equipo|pagina|profesorado/.test(q) &&
    /(?:socialfecem|social fecem)/.test(q) &&
    /(?:buscador|que pongo|filtr|no (?:veo|encuentro|sale|aparece)|encontrar|encuentro|como busco)/.test(q) &&
    /sigma|ofertas|practica/.test(q)
  )
    return 'ofertaSocial'
  if (
    prac &&
    !tfg &&
    /(?:requisito|inscri|plazo|oferta|condiciones|horario|codigo|filtro|estoy en|puedo|cuanto|cuand)/.test(
      q,
    ) &&
    cursoNoVerificado(q)
  )
    return 'otroCursoPracticas'
  if (
    /convocatoria|inscripcion/.test(q) &&
    /activa|en vigor|abierta|ahora mismo|a dia de hoy/.test(q) &&
    !grad &&
    !prac &&
    !tfg
  )
    return 'plazas'
  if (
    /^(?:y )?(?:en |para )?20\d\d(?:[-/](?:20)?\d\d)?$/.test(q) &&
    tfg &&
    /fecha|calendario|plazo|cuando.*(?:entreg|present|depos|defen)/.test(last)
  )
    return finEstudios({ ...c, q: 'fecha de defensa en ' + q })
  if (
    /horario.*(?:secretaria|biblioteca|despacho|cafeteria)|pago de matricula|cuanto (?:dinero )?(?:vale|cuesta).*?(?:matricul|tfg|credito)|visado|nacionalidad|soy extranjer|permiso de (?:residencia|trabajo)|beca de transporte|(?:dinero|descuento).*transporte/.test(
      q,
    ) ||
    (/^(?:y )?cuanto (?:dinero )?(?:vale|cuesta)$/.test(q) && !entidad)
  )
    return 'aclararTema'
  if (
    (prac || tfg) &&
    /cuando.*(?:comunica|recibo|sabre|sale).*nota|quien.*(?:comunica|pone|decide|asigna|da) (?:mi |la )?(?:nota|calificacion)/.test(
      q,
    )
  ) {
    if (tfg) return finEstudios(c)
    return 'notaPracticas'
  }
  if (
    /(?:consulta|mira|sabes|acceso a|conoces|tienes).*mis datos|consult(?:a|ar|es).*expediente|mira.*expediente|mi (?:estado|admision|nota)|ya estoy admitid|mi candidatura esta/.test(
      q,
    )
  )
    return 'consultarDatos'
  if (
    /matriculame|inscribeme|apuntame|envi[a] (?:tu |el )?(?:correo|solicitud)|escribele tu|por mi.*(?:universa|matricul|inscri)/.test(
      q,
    )
  )
    return 'sinTramite'
  if (
    tfg &&
    /recoger datos|recojo datos|test de privacidad|declaracion responsable|\bcein\b|pasar (?:un |una )?(?:encuesta|cuestionario)/.test(
      q,
    )
  )
    return guiaDocente(c)
  if (
    tfg &&
    !tfm &&
    /(?:no (?:se )?publi(?:c|qu)|publicacion|acceso abierto|repositorio|hacerlo publico)/.test(q) &&
    !/datos|cifras|encuest|nombres|resultados|publicidad|nota|calificacion|linea/.test(q)
  )
    return 'abierto'
  if (
    /confidencial|secreto profesional|(?:publicar|incluir|poner|usar).*(?:datos|nombres).*(?:usuarios|estudiantes|socios|memoria|trabajo)|publicar datos|datos (?:personales|sensibles|de usuarios)|anonimiz/.test(
      q,
    ) &&
    !/compromiso/.test(q)
  )
    return 'confidencialidad'
  if (
    /(?:diferencia|distingue|mismo).*(?:universa.*socialfecem|socialfecem.*universa)|sin pasar por universa|socialfecem.*(?:sustituye|tramita|gestiona).*practica/.test(
      q,
    )
  )
    return 'ambito'
  if (/correo.*(?:autocandidatura|practicas)|contacto.*practica/.test(q) && !/socialfecem/.test(q))
    return 'contactoUniversa'

  if (
    (canalUniversa.test(q) &&
      !/anexo|baja|cambio|comunicamos|informe|selecc|datos|no comienzo|antes de/.test(q)) ||
    (/^y (?:con |el de |para )?universa$/.test(q) && intencionContacto.test(last))
  )
    return 'contactoUniversa'
  if (
    canalProyecto.test(q) &&
    /(?:pagina|web|enlace|portal|direccion).*(?:practica|sigma|ofertas?).*(?:alumn|estudiante)/.test(q)
  )
    return 'practicas'
  if (
    canalProyecto.test(q) &&
    !/formulario|apunt|matricul|inscri|propon|profesor|practica|oferta|sigma|tfg|universa/.test(q)
  )
    return 'contactoGeneral'
  if (
    /pagina (?:principal|oficial)|web (?:principal|oficial)|^contacto$|direccion institucional/.test(q) &&
    !/universa|practica|tfg|oferta/.test(q)
  )
    return 'contactoGeneral'
  if (
    /^(?:y )?(?:donde|como) (?:la |lo |las )?(?:pido|solicito|busco|encuentro)$/.test(q) &&
    c.alumno &&
    !tfg &&
    !/encuesta|certificado|justificante/.test(last)
  )
    return 'preguntaAlumno'
  if (/certificado.*(?:participacion|socialfecem)|(?:participacion|socialfecem).*certificado/.test(q))
    return tramites(c)
  if (
    /comercial|vender mas|(?:aumentar|subir|mejorar).*ventas|con animo de lucro|sin finalidad social/.test(
      q,
    ) &&
    !/sin animo de lucro|comercio justo/.test(q)
  )
    return 'finalidad'
  if (
    (redaccion.test(q) &&
      solicitud.test(q) &&
      !/correo|mensaje|como (?:redact|escrib)|carta|linea|propuesta de tfg/.test(q)) ||
    (redaccion.test(last) &&
      solicitud.test(last) &&
      (propuestas.some((p) => p.tema.test(q)) || /^y (?:si|para)/.test(q)))
  )
    return borrador(q, textoPrevio)
  const refinado = refinarEjemplos(c)
  if (refinado) return refinado
  if (
    follow &&
    /^(?:y )?(?:en |de )?que (?:ano|curso)|^cuando (?:fue|lo hicieron)/.test(q) &&
    /a vecinal|aropa2|isabel martin|vending|unizar saludable|oficina verde|todo trapo|lenguas modernas|reas aragon|cruz roja|utrillo/.test(
      last,
    ) &&
    !fin.test(last)
  )
    return 'fechaSinVerificar'
  const casoConocido =
    /\b(?:latido verde|universitarios con la infancia|dfa|utrillo|a vecinal|reas aragon|cruz roja|aropa2|faim|ecodes|afda|adisciv|centro scout|oficina verde|unizar saludable|isabel martin|todo trapo|caritas)\b/.test(
      q,
    )
  if (
    casoConocido &&
    !entidad &&
    /vacante|plaza|disponibles?|admiten|acogen|buscan|ofertan|aceptan/.test(q)
  ) {
    if (tfg) return 'disponibleTFG'
    return 'plazas'
  }
  if (
    casoConocido &&
    !entidad &&
    /puedo|podemos|me gustaria|quiero|quisiera|se puede|(?:hay|hacer|tienen) practicas|aceptaria|como (?:entro|solicit|pido)/.test(
      q,
    ) &&
    !/caso|ejemplo|antes|previ|experiencia|se hizo|idea|borrador|historico|se ha hecho|antecedent/.test(q)
  ) {
    if (tfg && !/moodle|defensa|convenio|idea|meses|ects|estancia|deposit/.test(q)) return 'disponibleTFG'
    if (prac && !/anexo|tramite|convenio|ya he hablado|horas|creditos|ects/.test(q)) return 'plazas'
  }
  if (
    /latido verde/.test(q) ||
    (/latido verde/.test(area) &&
      !c.explicitP &&
      !c.explicitTF &&
      follow &&
      /cuestionario|encuesta|preguntas|clasific|campo|cuando|que ano/.test(q))
  )
    return 'latido'
  if (/universitarios con la infancia/.test(q)) return 'infancia'
  if (/\bdfa\b/.test(q) && !tfg && !intencionIdea.test(q)) return 'dfa'
  if (
    /trabajo de campo|coste.*familia|coste.*cuidado/.test(q) &&
    /dfa|cuidador|discapacidad/.test(q + ' ' + last)
  )
    return 'dfa'
  if (/beca|ayuda|pago|pagan|cobr|remuner/.test(q) && /enlazar|inaem|arraigo/.test(c.program))
    return titulados(c)
  if (
    prac &&
    /aprobado todo|ya (?:lo )?he terminado todo|he aprobado (?:la ultima|todo)|tras la graduacion|ya he defendido el tfg/.test(
      q,
    ) &&
    /terminar|seguir|continuar|prorrogar|finalizar/.test(q)
  )
    return 'finGrado'
  if (
    prac &&
    /(?:acab[oae]|termin[oae]|me grad[uú]o|fin del grado|fin de carrera)|todo aprobado/.test(q) &&
    /seguir|continuar|acaban|todavia|antes de (?:graduar|pedir)|sin (?:haber )?pedid/.test(q) &&
    !/enlazar|inaem|arraigo/.test(q)
  )
    return 'finGrado'
  if (
    /\btitulo\b/.test(q) &&
    /ya (?:he )?(?:pedi|solicite|tramit|encarg)|(?:pedido|solicitado|tramitado).*(?:grado|carrera|master|titulo)|derechos del titulo|titulo.*(?:pedido|solicitado|tramitado)/.test(
      q,
    ) &&
    !/no (?:he|tengo|lo he|lo tengo) |sin (?:haber )?(?:pedido|solicitado)|oferta|anuncio/.test(q) &&
    (prac || /estudiante|grado|master|graduad/.test(q))
  )
    return 'tituloSolicitado'
  if (
    /\b\d{2} anos|edad\b/.test(q) &&
    prac &&
    !grad &&
    !/reglamento|seguro|duracion|meses|trabaj|convenio/.test(q)
  )
    return 'orientacionEdad'
  if (
    /master/.test(q + ' ' + area + ' ' + last) &&
    /como estudiante.*(?:titulad|graduad)|titulad.*como estudiante/.test(q) &&
    /practica/.test(q)
  )
    return 'masterEstudiante'
  const guia = guiaDocente(c)
  if (guia) return guia
  const siguiente = continuar(c)
  if (siguiente) return siguiente
  const estructura = datosTfg(c)
  if (estructura) return estructura
  if (grad || /35 anos.*reglamento|practicas rurales/.test(q)) {
    const resp = titulados(c)
    if (resp) return resp
  }
  if (
    prac &&
    !tfg &&
    !entidad &&
    !curr &&
    !extra &&
    /\b(?:[2-9]\d|[123]\d\d) ects/.test(q) &&
    !/asignatura.*(?:vale|de \d+|tiene)|tutor|nota|anexo|condiciones|horas/.test(q)
  )
    return 'modalidades'
  if (
    !tfg &&
    !entidad &&
    /(?:90|120) ects/.test(q) &&
    !curr &&
    !extra &&
    /de donde|cuantos|basta|aprobados?|superados?|hace falta|me piden|necesito/.test(q)
  )
    return 'modalidades'
  if (/vacante|plaza/.test(q) && /subir|publicar|introducir|dar de alta/.test(q) && !tfg)
    return ofrecer(c) || 'convenio'
  if (
    /(?:\bplaza|cupo|vacante|sitio (?:libre|para)|reservame|apartame un|me reservas)/.test(q) &&
    !/matricul|plazo.*oferta|linea.*tfg.*titulo|seleccionado|convocatoria de/.test(q)
  ) {
    if (/formulario/.test(q))
      return [
        'participar equipo',
        'No hay una plaza garantizada por enviar un formulario. El equipo debe comprobar el encaje de la propuesta. Para prácticas consulta la oferta y el procedimiento de selección de UNIVERSA.',
      ]
    if (tfg)
      return [
        'estudiantes tfgCurso equipo',
        'No hay un cupo fijo anual de SocialFECEM. Las plazas dependen del curso y de las entidades. No puedo reservar ni confirmar vacantes. Para TFG revisa la oferta por titulación de la Facultad y elige en Moodle. Para prácticas consulta SIGMA desde UNIVERSA. Si combinas ambos debes cumplir los requisitos de las dos actividades.',
      ]
    return 'plazas'
  }
  if (/extra|500 horas/.test(q) && (tfg || curr) && /(?:limite|tope|cuentan|computan|reducen)/.test(q))
    return 'sumaHoras'
  if (
    /(?:me llaman|contactan|entrevista).*(?:curricul(?!ar)|\bcv\b)|(?:curricul(?!ar)|\bcv\b).*(?:me llaman|contactan|entrevista)/.test(
      q,
    ) &&
    !entidad
  )
    return 'preseleccion'
  if (
    /\b(?:seguro(?: escolar| de accidentes)?|asegurad[oa]|cobertura|accidente)\b/.test(q) &&
    !/seguro que|seguro si|es seguro|seguro de que/.test(q) &&
    (tfg || prac)
  )
    return 'seguro'
  if (
    !tfg &&
    !extra &&
    /practicum|planes? (?:de estudios )?\d{3}/.test(q) &&
    (/practicum/.test(q) ||
      /horas|cuanto dura|que curso|semestr|anual|diferencia|entre (?:los )?planes/.test(q)) &&
    !/plazo|requisito/.test(q)
  )
    return horasCurriculares(c)
  if (
    prac &&
    /(?:verano|estival|agosto).*(?:evaluaci|calendario)|(?:calendario|evaluaci).*(?:verano|estival|agosto)|(?:cambi|modific|otras tareas|incidencia|no respet|tareas (?:son )?(?:diferentes|distintas|que no|no coinciden))/.test(
      q,
    ) &&
    !tfg &&
    !/cuestionario|borrador|gasto|coste|cuesta/.test(q)
  ) {
    const urgente = tramites(c)
    if (['cambio', 'incidencia', 'verano', 'horario'].includes(urgente)) return urgente
  }
  if (
    /actividades?|asignatura|aula|clase/.test(q) &&
    !/idea|necesidad|convenio|borrador|plaza|adaptar|como puedo/.test(q) &&
    !tfg &&
    !prac
  ) {
    const experiencia = ejemplos(q)
    if (experiencia) return experiencia
  }
  const social = proyectoYDocencia(c)
  if (social) return social
  if (
    !/tramitar|convenio|fechas? (?:para|de|del|de la)|presentacion (?:del|de mi) tfg|defiende|requisit|normativa|memoria|modalidad|ofertar|borrador|me asign|duracion|compromiso|plazos?|moodle|elijo|elegir|lineas?|defensa|exposicion|convocatorias|calificacion|matricula|deposit/.test(
      q,
    ) &&
    (!intencionIdea.test(q) || ejemploPasado.test(q)) &&
    !/premi|noticia|actualidad/.test(q)
  ) {
    const caso = ejemplos(q)
    if (caso) return caso
  }
  if (/testimonio|podcast|premiad|premios?/.test(q)) return 'testimonios'
  if (
    !/elijo|elegir|moodle|linea|defen(?:sa|der)|matricula|requisito/.test(q) &&
    /tfg|tfm|trabajo de fin/.test(q) &&
    /publica|cuenta|academico|realizad|a que curso/.test(q) &&
    /sroi|griebal|202[0-6]|baby grains/.test(q) &&
    !/matricul|deposit|calendario|oferta/.test(q)
  )
    return ejemplos(q) || 'trabajos'
  if (
    !tfg &&
    !tfm &&
    /practicas|extracurri/.test(q) &&
    /500|mism[oa] (?:empresa|entidad)|combinar.*curricular/.test(q) &&
    extra
  )
    return 'sumaHoras'
  if (docente && /dirigir|tutori|tutelar/.test(q) && /no soy|sin pertenecer/.test(q))
    return 'colaboracionDocente'
  if (
    fin.test(q) &&
    /sin practicar|sin practicas/.test(q) &&
    !/convenio|presencial|acudir|horas|meses|sede/.test(q)
  )
    return 'tfg'
  if (
    /cv|curricul(?!ar)|carta de presentacion/.test(q) &&
    !entidad &&
    /subo|subir|adjunt|mando|mandar|meto|presentacion|me llaman/.test(q)
  )
    return tramites(c) || 'curriculo'
  if (
    /acceso empresa|(?:gobierno|ayuntamiento) de |servicio aragones|el salud|extranjera|(?:el |al )extranjero|seguridad social|nuss|vigencia/.test(
      q,
    )
  ) {
    const resp = tramites(c)
    if (resp) return resp
  }
  if (/^(?:y )?(?:para |en )?(?:ade|mim|dade|fico|economia)$/.test(q) && /hora|dura/.test(last))
    return tramites(c)
  if (
    !tfg &&
    (consultaPlan.test(q) || (/practica/.test(q) && /en que curso|semestral|anual/.test(q))) &&
    !/oferta|convocatoria|requisito|aprobado/.test(q)
  ) {
    const plan = tramites(c)
    if (plan) return plan
  }
  if (tfg && !c.explicitTF && /tfg/.test(area) && /^(?:y )?(?:si )?ya tengo/.test(q) && !/practic/.test(q))
    return /practica/.test(area) && !/sin practicas/.test(area) ? 'combinacionConEntidad' : 'tfg'
  if (tfg && !c.explicitTF && /^(?:y )?(?:que tramites hago|como (?:lo )?hago|por donde empiezo)/.test(q))
    return 'lineas'
  const acad = finEstudios(c)
  if (acad) return acad
  if (/(?:justificante|justifico|acreditativo|hace constar|certificado)/.test(q))
    return tramites(c) || 'certificado'
  const evaluacion = seguimiento(c)
  if (evaluacion) return evaluacion
  const entidadRoute = ofrecer(c)
  if (entidadRoute) return entidadRoute
  const tramite = tramites(c)
  if (tramite) return tramite
  if (intencionIdea.test(q) && propuestas.some((p) => p.tema.test(q)) && !/entidad.*oferta/.test(q))
    return idea(q)
  if (
    !tfg &&
    !c.grad &&
    /^(?:y )?(?:cuantos (?:creditos|ects)|(?:90|120) ects)(?: necesito| hacen falta| piden| tengo que tener)?(?: para (?:apuntarme|inscribirme|participar))?$/.test(
      q,
    )
  )
    return 'aclararCreditos'
  if (!prac && /^(?:y )?(?:cuanto dura|cuantas horas(?: son)?|cuanto tiempo|que duracion tiene)$/.test(q))
    return 'aclararTiempo'
  if (
    !prac &&
    /^(?:y )?(?:cuando|donde|como) (?:me )?(?:inscribo|apunto|puedo (?:inscribir|apuntar)(?:me)?)(?: yo)?$/.test(
      q,
    )
  )
    return 'aclararCalendario'
  if (
    follow &&
    /^(?:y )?(?:cuando|que fecha|donde me inscribo|cuando me apunto)/.test(q) &&
    /oferta|practica|sigma/.test(area)
  )
    return 'plazos'
  if (follow && !prac && /(?:practicas|oferta|empresa)/.test(area) && /cuando|horas|duran|oferta/.test(q))
    return 'practicas'
  if (follow && /quien|como|donde/.test(q) && /a quien|correo|contacto/.test(last) && /equipo/.test(q))
    return 'contactoGeneral'
  if (
    /como (?:puedo )?participar|como me apunto|opciones de participacion|quiero participar/.test(q) &&
    !docente &&
    !entidad
  )
    return 'inscripcion'
  // Un término genérico como «segundo» o «horas» fuera del proyecto no autoriza a dar un requisito.
  if (
    !dominio.test(q) &&
    !prac &&
    !/reglamento|competencias transversales|guia del estudiante|compromiso|liderazgo|debo avisar|contacto|miembro|coordinacion|solicitudes|participacion|quien.*(selecciona|decide)|ultimas actividades|casos reales|experiencias|ejemplos reales|proyectos anteriores|noticias|actualidad|premios|autocandidatura/.test(
      q,
    )
  )
    return 'aclararTema'
  if (
    !c.tfg &&
    !c.prac &&
    /(?:que ano|cuando|en que fecha).*?(?:emp(?:ezo|ieza)|inicio|fundo|creo|nacio).*(?:proyecto|socialfecem)/.test(
      q,
    )
  )
    return 'aclararTema'
  const basic = seleccionar(
    q,
    prev.map((question) => ({ question, answer: '' })),
  )?.[0]
  return basic === 'contacto' ? 'contactoGeneral' : basic || 'aclararTema'
}

// Compone respuestas cuando se piden dos datos de áreas distintas. Preserva la fuente
// y los dos enlaces institucionales cuando uno de los puntos es el contacto del proyecto.
export function responder(question, history, seleccionar) {
  const c = contexto(question, history)
  const { q } = c
  const resolver = (texto, extra) => {
    const parte = contexto(texto, [...history, ...extra])
    return concretar(parte, ficha(decidir(parte, seleccionar)))
  }
  const main = combinar({ ...c, original: question }, concretar(c, ficha(decidir(c, seleccionar))), resolver)
  if (
    canalProyecto.test(q) &&
    main.key !== 'contactoGeneral' &&
    !main.refs.includes('equipo') &&
    /practica|oferta|sigma|tfg|universa/.test(q) &&
    !/profesor|docente/.test(q)
  ) {
    main.refs = [...main.refs.slice(0, 2), 'oficial', 'equipo']
    main.answer +=
      '\n\nLa web de SocialFECEM es https://socialfecem.unizar.es/ y el correo es socialfecem@unizar.es.'
  }
  return main
}
