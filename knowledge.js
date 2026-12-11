// Síntesis editorial. Solo se envían los textos revisados, nunca los ficheros originales.
export const sources = {
  equipo: ['Escribir a SocialFECEM', 'mailto:socialfecem@unizar.es'],
  universa: ['Portal de UNIVERSA', 'https://empleabilidad.unizar.es/'],
  estudiantes: [
    'Prácticas de estudiantes · UNIVERSA',
    'https://universa.unizar.es/estudiantes/practicas-de-estudiante',
  ],
  entidades: [
    'Cómo solicitar estudiantes · UNIVERSA',
    'https://universa.unizar.es/entidades-colaboradoras/como-solicitar-una-estudiante-en-practicas',
  ],
  titulados: [
    'Prácticas para titulados · UNIVERSA',
    'https://universa.unizar.es/titulados/practicas-nacionales-para-titulados',
  ],
  practicas: ['Escribir a UNIVERSA', 'mailto:practicas@unizar.es'],
  reglamento: ['Reglamento de SocialFECEM', '/reglamento/'],
  docentes: ['Consultar el profesorado', '/profesorado/'],
  ideas: ['Explorar ideas de proyectos', '/proyectos/'],
  premios: ['TFG premiados', '/premios/'],
  podcast: ['Escuchar testimonios', '/podcast/'],
  participar: ['Participación de estudiantes', '/participa/'],
  contacto: ['Contacto con entidades y docentes', '/colabora/'],
  aula: ['Asignaturas y actividades', '/asignaturas/'],
  tfg: ['Selección de TFG', '/tfg-2/'],
  noticias: ['Últimas actividades', '/actualidad/'],
}

// Cada entrada sirve también de respuesta determinista cuando no está disponible la API.
export const topics = [
  [
    'actualidad',
    /noticias|actualidad|ultimas actividades|utrillo|contra el cancer/,
    ['noticias', 'aula'],
    'En Actualidad puedes leer sobre la campaña de hábitos saludables con la Asociación Española Contra el Cáncer, el canal de YouTube de SocialFECEM y la visita de la Asociación Utrillo. Son experiencias publicadas en 2026, no ofertas de plazas.',
  ],

  [
    'proyecto',
    /social ?fecem|particip|^que es|^informacion/,
    ['reglamento', 'participar'],
    'SocialFECEM es un proyecto de Aprendizaje-Servicio (ApS) de la Facultad de Economía y Empresa de la Universidad de Zaragoza. Puedes aplicar lo que estudias a una necesidad real de una entidad social a través de prácticas, TFG, la combinación de ambos o actividades de asignatura.',
  ],
  [
    'aps',
    /aprendizaje|\baps\b|metodologia|asignatura|aula/,
    ['reglamento', 'equipo'],
    'El Aprendizaje-Servicio combina objetivos académicos con un servicio útil para la comunidad. En una asignatura, el profesorado y la entidad definen una necesidad y un trabajo que permita aplicar los contenidos del curso. Pregunta a tu docente por las actividades previstas.',
  ],
  [
    'tfg',
    /\btfg\b|trabajo.{0,8}fin de grado|linea/,
    ['docentes', 'equipo'],
    'Elige una línea de TFG de SocialFECEM o plantea a tu tutor adaptar una línea aplicada de tu grado. Acordad con una entidad social una necesidad concreta y comunicad la propuesta al equipo para formalizarla dentro del proyecto. La temática social por sí sola no basta. El TFG tiene el mismo valor académico que cualquier otro.',
  ],
  [
    'ideas',
    /idea|ejemplo|tema|marketing|financiera|emprendimiento|sostenibilidad|proyectos/,
    ['ideas', 'tfg'],
    'Algunas ideas orientativas son diseñar una campaña de sensibilización, estudiar la viabilidad de una iniciativa social, analizar fuentes de financiación o evaluar hábitos de reciclaje. También hay posibilidades en contabilidad, análisis de datos, fiscalidad y economía aplicada. Concreta el tema con tu tutor y la entidad. No son ofertas abiertas.',
  ],
  [
    'combinacion',
    /tfg.*practic|practic.*tfg|combin|ambos|a la vez/,
    ['universa', 'equipo'],
    'Sí, puedes vincular tu TFG a prácticas curriculares o extracurriculares. Consulta primero con UNIVERSA la modalidad, el convenio y la documentación. Acuerda con tu tutor y la entidad cómo se relacionan las tareas con el TFG. Comunícalo a SocialFECEM para formalizar la vinculación. Para la estancia específica de TFG se orienta a un máximo de cuatro meses y hasta la defensa. Confirma las condiciones con UNIVERSA.',
  ],
  [
    'practicas',
    /practic|curricular|inscri|oferta|matricul/,
    ['universa', 'estudiantes'],
    'Las prácticas curriculares y extracurriculares se gestionan siempre a través de UNIVERSA. Para las curriculares, comprueba los requisitos de tu grado y matricúlate en la asignatura. Consulta las ofertas en el portal, presenta tu candidatura con el CV, participa en la selección y confirma la tutoría. Firma la documentación antes de empezar e indica la vinculación con SocialFECEM.',
  ],
  [
    'extra',
    /extracurricul|voluntaria/,
    ['universa', 'practicas'],
    'Las extracurriculares son voluntarias y quedan fuera del plan de estudios. Pueden constar en el expediente y el Suplemento Europeo al Título. Consulta ofertas en UNIVERSA, inscríbete, elige tutor académico entre los disponibles y formaliza la documentación antes de empezar.',
  ],
  [
    'horas',
    /horas|duracion|cuanto dura|tiempo|verano|agosto/,
    ['universa', 'practicas'],
    'Como orientación, las curriculares son de unas 200 horas en Marketing e Investigación de Mercados y 240 en los demás grados de la Facultad. Las extracurriculares pueden durar entre 100 y 500 horas. Hay opciones durante el curso y en verano. Confirma duración, fechas y límites de tu modalidad con UNIVERSA y tu plan de estudios.',
  ],
  [
    'acceso',
    /segundo|tercero|primero|cuarto|\d[.º°]|curso|credito|ects|requisito|grado|titulacion|\bade\b|\bfico\b|\bmim\b|\bdade\b/,
    ['universa', 'equipo'],
    'Pueden participar estudiantes de ADE, DADE, Economía, FICO, MIM e International Business. SocialFECEM no está limitado a cuarto. El curso, créditos y requisitos de las prácticas curriculares dependen del plan de cada grado. Consulta tu plan y UNIVERSA para confirmar tu caso. También hay actividades de aula.',
  ],
  [
    'plazas',
    /plaza|disponib|cupo|plazo|convocatoria|fecha|abiert/,
    ['universa', 'equipo'],
    'No hay un cupo fijo anual. Las plazas dependen del curso y de las entidades colaboradoras. No dispongo de disponibilidad ni plazos en tiempo real. Consulta la oferta vigente en UNIVERSA para prácticas o pregunta al equipo por las líneas de TFG.',
  ],
  [
    'pago',
    /remuner|pagan|pagad|cobr|sueldo|salario|beca/,
    ['universa'],
    'Muchas prácticas con entidades sin ánimo de lucro no son remuneradas. Puede haber excepciones. Comprueba las condiciones económicas de cada oferta en UNIVERSA antes de inscribirte.',
  ],
  [
    'autocandidatura',
    /autocandidat|proponer.*entidad|tengo.*entidad|por mi cuenta|propi[ao].*(entidad|asociacion)/,
    ['universa', 'equipo'],
    'Si ya tienes una entidad para prácticas, comunica la autocandidatura a UNIVERSA para que compruebe el convenio y tramite la propuesta antes de empezar. Para un TFG sin prácticas, consúltalo con tu tutor y con SocialFECEM. Si se vincula a prácticas, estas deben pasar por UNIVERSA.',
  ],
  [
    'seguro',
    /seguro|cobertura|accidente/,
    ['practicas'],
    'Consulta con UNIVERSA la cobertura de tu modalidad y comprueba que la actividad esté formalizada antes de incorporarte a la entidad. El asistente no puede confirmar una cobertura individual.',
  ],
  [
    'certificado',
    /certificado|reconocimiento|evaluacion|incidencia|seguimiento/,
    ['equipo', 'universa'],
    'Identifica la actividad como SocialFECEM desde el inicio. Mantén el contacto con la entidad y el tutor, comunica incidencias y completa la evaluación. Puedes consultar al equipo si corresponde solicitar un certificado adicional de participación. El reconocimiento no es automático.',
  ],
  [
    'titulados',
    /titulad|egresad|graduad|terminado|finalizado|inaem|arraigo/,
    ['titulados', 'universa'],
    'Si ya has terminado el grado, consulta las prácticas para titulados de UNIVERSA. También puedes explorar la formación para el empleo del INAEM y el Plan Enlazar en el entorno rural. Comprueba convocatorias y requisitos con el organismo gestor.',
  ],
  [
    'entidades',
    /entidad|entidades|asociacion|ong|fundacion|empresa|colabor/,
    ['contacto', 'reglamento'],
    'SocialFECEM colabora prioritariamente con entidades del tercer sector, sin ánimo de lucro o con una finalidad social clara. Pueden plantear una necesidad para un TFG, una actividad de aula o prácticas. Para TFG y aula, envía al equipo el objetivo y el resultado esperado. Para prácticas, contacta primero con UNIVERSA. No dispongo de un catálogo actualizado de entidades.',
  ],
  [
    'convenio',
    /convenio|acoger|publicar|ofertar.*practic|ofrecer.*practic|oferta de practicas/,
    ['entidades', 'universa'],
    'Para ofrecer prácticas, consulta primero con UNIVERSA si la entidad tiene convenio vigente con la Universidad de Zaragoza. UNIVERSA tramita los convenios. En su portal, indica SocialFECEM en el título de la oferta y especifica titulaciones, tareas, tutor, fechas y horario. Tras la validación, la entidad selecciona las candidaturas.',
  ],
  [
    'profesorado',
    /profesor|quien.*(forma|compone|integra)|miembros|tutor|departamento/,
    ['docentes', 'equipo'],
    'Puedes consultar el directorio del profesorado por nombre o área y abrir su perfil institucional. Pedir orientación no te compromete ni implica una asignación de tutor. Si necesitas ayuda para elegir área, escribe a socialfecem@unizar.es.',
  ],
  [
    'docencia',
    /docente|tutoriz|dirigir|impart|ofertar.*linea|unirme al grupo|soy profesor/,
    ['contacto', 'docentes'],
    'El profesorado puede tutelar TFG o prácticas e incorporar proyectos de aula sin pertenecer al grupo estable. Para ofrecer una línea, concreta necesidad y objetivos, identifícala como SocialFECEM y comunícala al equipo. La tutoría y evaluación académicas corresponden al profesorado. Para incorporarte al grupo, escribe a coordinación.',
  ],
  [
    'contacto',
    /contact|correo|escrib|mail|universa|dudas/,
    ['equipo', 'practicas'],
    'Para orientación general escribe a socialfecem@unizar.es. Para prácticas, autocandidaturas y convenios, dirígete a UNIVERSA en practicas@unizar.es o en su portal de empleo.',
  ],
  [
    'reglamento',
    /reglamento|normativa|objetivo|ods|indicadores|calidad/,
    ['reglamento'],
    'El Reglamento SocialFECEM de la Universidad de Zaragoza (versión 1.0, 26/09/2022) recoge objetivos, servicios, organización, compromisos e indicadores de calidad. Destaca los ODS 4, 5, 8, 16 y 17. Entre los compromisos figuran ofrecer prácticas y líneas de TFG, difundir actividades, crear una red de apoyo e informar y atender al alumnado.',
  ],
  [
    'estructura',
    /comite|organiza el proyecto|estructura|dirige|coordina el proyecto/,
    ['reglamento', 'docentes'],
    'Según el apartado 5 del Reglamento SocialFECEM de la Universidad de Zaragoza, la coordinación dirige el proyecto con apoyo de un adjunto y dos comités. El académico valora y sigue las propuestas de entidades y el organizador se ocupa de las tareas internas.',
  ],
  [
    'tutoria',
    /tutoriz|obligaciones del tutor|funciones del tutor|tutelar|tutoria academica/,
    ['reglamento', 'equipo'],
    'El apartado 5 del Reglamento SocialFECEM de la Universidad de Zaragoza describe la labor docente. Incluye orientar y supervisar al estudiante, evaluar el trabajo, mantener informada a la entidad y entregarle una memoria o informe al final. Las prácticas deben formalizarse con UNIVERSA.',
  ],
  [
    'clases',
    /que asignatura|en clase|actividades de aula/,
    ['aula', 'docentes'],
    'En el aula se pueden analizar datos agregados, elaborar estudios de mercado o diseñar campañas de sensibilización para una entidad social. El proyecto ha recogido ejemplos en investigación de mercados y marketing público y no lucrativo. Confirma las asignaturas que participan este curso con el profesorado.',
  ],
  [
    'testimonios',
    /podcast|premiad|testimonio|premio/,
    ['podcast', 'premios'],
    'Puedes escuchar dos episodios del pódcast con transcripción o consultar los TFG premiados, sobre el entorno del Centro Scout Griébal en Sobrarbe, las características socioeconómicas de personas con discapacidades no físicas y la relación entre consumo responsable y voluntariado.',
  ],
]
