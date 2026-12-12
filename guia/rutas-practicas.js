// Los datos numéricos sólo se usan en el contexto que se ha identificado.
// No se convierten créditos ya superados, cursos o antigüedad en horas de una asignatura.
import { horasCurriculares, consultaPlan, gradoDe } from './planes.js'

export function titulados(c) {
  const { q, program, grad } = c
  if (!grad && !/35 anos.*reglamento|entorno rural|practicas rurales/.test(q)) return
  if (/35 anos|edad/.test(q) && /reglamento/.test(q)) return 'modalidadesEdad'
  if (grad && /\b350 *(?:horas|h)\b/.test(q) && !/enlazar|arraigo|desafio/.test(program)) return 'inaem'
  const enlazar = /\benlazar\b|garantia juvenil/.test(program)
  const inaem = /\binaem\b|plan de formacion/.test(program)
  const arraigo = /arraigo|desafio/.test(program)
  if (
    Number(enlazar) + Number(inaem) + Number(arraigo) > 1 &&
    /mismo|diferencia|distint|compar|opciones| o |frente a/.test(q)
  )
    return 'titulados'
  if (arraigo || /rural|pueblo|territorio/.test(q))
    return /850|ayuda|beca|desafio|importe/.test(q) ? 'rural' : 'arraigo'
  if (enlazar || inaem) {
    if (/edad|\d+ anos|requisito|experiencia|duracion/.test(q)) return enlazar ? 'enlazar' : 'inaem'
    if (/certificado de (?:notas|estudios)|expediente|justificante del titulo/.test(q))
      return [
        'titulados ' + (enlazar ? 'enlazar' : 'inaem'),
        'Hace falta una titulación universitaria oficial. No tengo verificado si bastaría ese documento para acreditar la titulación en tu programa. Consulta la documentación admitida con UNIVERSA antes de la solicitud. El certificado o diploma que se obtiene al finalizar las prácticas es un documento distinto.',
      ]
    if (/diploma|certificad|que documento.*(?:final|terminar)/.test(q)) return 'diploma'
    if (
      /autocandid|busc.*empresa|encuentro.*empresa|encontr.*empresa|ya tengo|donde.*oferta|como (?:lo |me )?(?:solicito|inscribo|apunto|participo)/.test(
        q,
      )
    )
      return enlazar ? 'enlazarSolicitar' : 'inaemSolicitar'
    if (inaem && /simultan|a la vez|amplia.*plazo|compatib.*curso/.test(q)) return 'inaemSolicitar'
    return enlazar ? 'enlazar' : 'inaem'
  }
  if (grad && !/tfg|asignatura|equipo|telefono|correo|datos personales|reglamento/.test(q)) return 'titulados'
}

export function ofrecer(c) {
  const { q, entidad } = c
  if (
    !c.tfg &&
    (c.prac || entidad) &&
    /(?:pagar|paga|abon|cuesta|cobra).*(?:a la universidad|a unizar|a universa|universa a la|la universidad a la)|(?:universa|universidad).*(?:nos cobra|cobra a la|gastos de gestion)/.test(
      q,
    ) &&
    !/seguridad social|beca|bolsa|sueldo/.test(q)
  )
    return 'gastos'
  if (
    !c.tfg &&
    /hemos (?:elegido|seleccionado)|(?:alumn[oa]|estudiante|candidat[ao]|persona) seleccionad[oa]/.test(q) &&
    /cuando|antes|antelacion|manana/.test(q) &&
    /empezar|incorporar|comenzar|empezaria|empieza|inicia|comienza/.test(q)
  )
    return 'cerrarSeleccion'
  if (
    /(?:abrir|abro|creo|creamos|abrimos).*cuenta.*(?:empresa|entidad|portal)|registrar (?:a )?(?:la |mi |una |nuestra )?(?:empresa|entidad)|(?:darnos|darme|dar|damos|doy) de alta.*(?:portal|empresa|entidad|universa)|(?:cif|empresa|entidad).*(?:ya|aparece).*(?:alta|registrad)|crear nueva cuenta|(?:registramos|registrarnos).*portal|perfil.*(?:usuario|empresa).*portal/.test(
      q,
    ) &&
    !/seguridad social/.test(q)
  )
    return 'altaPortal'
  if (
    /(?:ya tenemos|tenemos ya|hemos elegido|nuestra .*ya tiene).*(?:persona|candidat|estudiante|alumn)/.test(
      q,
    ) &&
    !/convenio/.test(q)
  )
    return 'entidadElegida'
  if (
    /anexo/.test(q) &&
    /registr|subo|entreg|documento|solicit@/.test(q) &&
    !/convenio|cambi|modif|gasto/.test(q)
  )
    return 'registro'
  if (
    /convenio|anexo/.test(q + ' ' + c.last) &&
    /quien.*firm|firm.*(?:quien|entre)|que diferencia.*anexo|(?:es lo mismo|distinguir).*anexo/.test(q)
  )
    return 'firmaConvenio'
  if (/convenio/.test(c.last) && /compruebo|comprobamos|saber si|sigue (?:vigente|valido)|miro si/.test(q))
    return 'vigencia'
  if (
    /firma con universa.*(?:dura|caduc|anos|prorrog)|vigencia|en vigor|caduc|sigue vigente|prorroga.*convenio|(?:anos|dura|renov).*(?:convenio|firma con universa)|convenio.*(?:duraci|cuanto|anos|renov|vigente)/.test(
      q,
    )
  )
    return 'vigencia'
  if (
    /gastos? de gestion|tasa|exencion|exent|coste de (?:tramit|gestion)|(?:paga|cobr|cargo|cuesta).*(?:modific|amplia|anexo|gestion)|(?:cambio|amplia|modifi).*(?:coste|cuesta|cargo|paga)/.test(
      q,
    )
  )
    return 'gastos'
  if (
    /preseleccion|descartad|candidatos|curriculum|\bcvs?\b|curriculos?/.test(q) &&
    (entidad ||
      /candidatos|(?:podemos|ver|vemos|desaparec|descarg).*?(?:curricul(?!ar)|\bcvs?\b)|pulso descartado/.test(
        q,
      ))
  )
    return 'cvEntidad'
  if (
    /(?:tras|despues|ya|cuando).*seleccion.*(?:comunic|avis|datos)|(?:datos|comunic|inform).*(?:seleccion|contrata)|antelacion.*(?:comunic|envi|universa)|(?:comunic|envi).*datos.*(?:antes|incorpor)|(?:plazo|tiempo|cuanto).*antes.*(?:incorpor|inicio|comenzar)/.test(
      q,
    )
  )
    return 'cerrarSeleccion'
  if (
    /quien.*(?:eleg|elig|seleccion|entrevist).*(?:candidat|estudiante|alumn)|quien decide.*(?:persona|plaza)|entrevistamos/.test(
      q,
    )
  )
    return 'seleccion'
  if (
    /(?:importe|beca|bolsa|ayuda).*(?:publicar|indicar|ofertar|mensual)|(?:que formato|indico|indicamos|que pongo).*(?:beca|bolsa|importe)/.test(
      q,
    )
  )
    return 'bolsa'
  if (
    /(?:subir|publicar|introducir).*(?:cuando|\bdia\b|momento)|(?:cuando|\bdia\b|esperar|plazo).*(?:subir|publicar|introducir).*(?:vacante|oferta|practica)|(?:no|sin) (?:se )?(?:cubr|cubiert|candidat)|sigue publicada/.test(
      q,
    )
  )
    return 'publicar'
  if (
    /titulo.*oferta|caracteres|cuantas tareas|tareas administrativas|apoyo general|(?:quien|que estudiantes).*ve.*oferta|filtrar.*titulacion|titulaci.*(?:oferta|publicar)|(?:describ|redactar bien).*oferta/.test(
      q,
    )
  )
    return 'redaccionOferta'
  if (
    entidad &&
    /ya (?:tenemos|hay|hemos)|candidat[oa]|acuerdo|hemos (?:elegido|acordado)|estudiante (?:elegido|decidido)/.test(
      q,
    ) &&
    !/sin candidato|no tenemos|no hay/.test(q) &&
    !/convenio|contacto previo/.test(q)
  )
    return 'entidadElegida'
  if (
    entidad &&
    /(?:plazo|cuando|cuanto tiempo|antelacion).*(?:comunicar|atado|datos|empezar|estudiante|comienza)/.test(
      q,
    ) &&
    /acordado|tenemos|candidato|estudiante|aceptad/.test(c.last)
  )
    return 'cerrarSeleccion'
  if (
    /acoger|ofrecer practicas|(?:publico|publicamos|ofertamos|ofertar|subimos|damos de alta).*(?:practicas|oferta)|quiero (?:publicar|ofertar)|publicar (?:una |las |nuestra )?(?:practica|oferta)|enviar (?:una |la )?oferta|datos.*oferta|subir una oferta|universa.*validar/.test(
      q,
    ) ||
    (entidad &&
      /portal|tramitar|oferta|queremos.*(?:estudiante|alumno)|como (?:firmar|registrarnos)|convenio/.test(q))
  )
    return 'convenio'
}

export function tramites(c) {
  const { q, last, curr, extra, prac, area, docente, entidad } = c
  const p = prac || curr || extra
  if (
    p &&
    !curr &&
    !extra &&
    /^(?:y )?(?:si )?(?:ahora )?(?:tengo|con|llevo) \d{1,3}$/.test(q) &&
    c.prior.some((s) => /ects|creditos/.test(s))
  )
    return 'modalidades'
  if (
    !c.tfg &&
    !extra &&
    c.follow &&
    /\banual\b|semestral|al semestre/.test(q) &&
    c.prior.some((s) => /horas|curricul|cuanto dura|practica/.test(s)) &&
    !/convenio|titulo|validez|vigencia/.test(q)
  )
    return horasCurriculares(c)
  if (
    !c.tfg &&
    !extra &&
    (consultaPlan.test(q) ||
      (c.follow &&
        /hora|ects|plan |cuanto dura/.test(last) &&
        (gradoDe(q) ||
          /^(?:y )?(?:estoy en |soy d(?:e|el) |mi plan es |en )?(?:con |el |de )?\d{1,3}(?: ects)?$/.test(
            q,
          ))) ||
      (p && /(?:en que curso|que curso|semestral|anual|cuantas asignaturas)/.test(q) && gradoDe(q))) &&
    !/matricul|oferta|superad|puedo hacer|autocandidatura|empleo/.test(q)
  )
    return horasCurriculares(c)
  if (/certificad.*(?:participacion|socialfecem)|(?:participacion|socialfecem).*certificad/.test(q))
    return /mismo|diferenc|justificante|constar/.test(q) ? 'justificantes' : 'certificado'
  if (
    /justificant|acreditativ|hace constar|justifico|justificar.*practica|certificad/.test(q) &&
    (p || /tutori|entidad/.test(q))
  )
    return docente || entidad || /tutori[zc]|tutor de la/.test(q) ? 'justificanteTutor' : 'justificante'
  if (
    /(?:unidad|instalaciones|dependencias|servicio|departamento) (?:de |en )?(?:la )?(?:propia )?(?:universidad|unizar|uz)/.test(
      q,
    ) &&
    !/servicio de orientacion/.test(q)
  )
    return 'solicitudUZ'
  if (
    /gobierno de aragon|\bdga\b|(?:el |aragones de )salud\b|ayuntamiento de zaragoza|extranjera|(?:en el |al )extranjero|fuera de espana|(?:en |a )(?:inglaterra|francia|italia|portugal|alemania|reino unido)/.test(
      q,
    ) &&
    (p || /candidat/.test(q))
  )
    return 'solicitudEspecial'
  if (p && /sin (?:que .*|tener |un )?convenio|aun no .*firmad|no (?:han|hemos) firmado/.test(q))
    return 'sinRegistro'
  if (
    /nuss|\bnss\b|numero de (?:afiliacion|(?:la )?seguridad social)|(?:autorizar|autorizo|identidad|comunicar).*seguridad social/.test(
      q,
    )
  )
    return 'nuss'
  if (
    /cotiza|seguridad social|dar(?:me)? de alta|(?:quien|entidad).*el alta/.test(q) &&
    !/alta (?:en|de) (?:el )?(?:portal|universa|oferta)/.test(q)
  )
    return 'cotizar'
  if (
    p &&
    /(?:ya trabajo|estoy (?:trabajando|contratad[ao])|tengo (?:un )?contrato|soy emplead[oa]|tengo empleo)/.test(
      q,
    ) &&
    /ahi|alli|misma|mismo|donde|en ella|con ellos|en la que/.test(q)
  )
    return 'contrato'
  if (
    /(?:trabaj|contrat|relacion laboral).*(?:misma|mism[oa]s? |curricular|donde)|(?:practicas|curricular).*(?:donde|empresa en la que|mism|relacion contractual|tengo contrato)/.test(
      q,
    ) &&
    /contrat|relacion laboral|trabajo (?:ya |en )|ya trabajo/.test(q)
  )
    return 'contrato'
  if (
    /contratar|contrato laboral|relacion laboral|antiguedad|periodo de prueba/.test(q) &&
    !/dejar|finalizar|baja|renunci/.test(q)
  )
    return 'relacionLaboral'
  if (
    /asegurad|seguro (?:de |en |si )|tengo seguro|cobertura|accidente|responsabilidad civil/.test(q) &&
    (p || c.tfg || /proyecto|socialfecem/.test(q))
  )
    return 'seguro'
  if (/renunci/.test(q) && /convocatoria|justific|no presentado|matricul/.test(q)) return 'renuncia'
  if (
    /no (?:voy a |puedo |me |voy a poder )?(?:empez|inici|incorpor|comenz)|no (?:se )?(?:inicia|empieza) la practica/.test(
      q,
    ) &&
    p
  )
    return 'noInicio'
  if (/baja anticipada|dejar.*practic|interrump|renunci|abandona|terminar antes|finalizar antes/.test(q) && p)
    return 'baja'
  if (
    p &&
    /adelant\w* (?:ya |unas |algunas )?horas|(?:empezar|incorporar|ir a trabajar).*(?:mientras|sin firmar|sin anexo)|mientras.*(?:firma|papele|tramita)/.test(
      q,
    )
  )
    return 'pendiente'
  if (
    /(?:(?<!\ben )cambi|modific|movido|retras|adelant).*(?:horario|turno|anexo|fecha|tutor|condicion|practica)|(?:horario|anexo|tutor|fecha).*(?:cambi|modific)/.test(
      q,
    ) &&
    p &&
    !/clase|asignatura|derecho.*turno|cambio de turno/.test(q)
  )
    return 'cambio'
  if (
    /coincid.*(?:clase|horario)|(?:cambiar|cambio).*turno|compatib.*(?:horario|asignatura|clase)|solap/.test(
      q,
    ) &&
    p
  )
    return 'horario'
  if (
    /incidencia|no puedo cumplir|tareas (?:(?:son|sean) )?(?:diferentes|distintas|no coinciden|que no)|otras tareas|no respet|problema con (?:el |mi |la )?(?:tutor|entidad)|incumpl/.test(
      q,
    ) &&
    p
  )
    return 'incidencia'
  if (
    p &&
    /(?:puedo|podemos|se puede|voy a|me dicen de|me piden|podria|me dejan|empiezo).*(?:empezar|empezamos|empezar ya|arrancar|incorporar|comenzar)|empezar (?:ya|manana)|empiezo (?:ya|manana)/.test(
      q,
    ) &&
    !/segundo|tercero|cuarto|curso|ects|superad|requisito|verano|edad|aprobado|tfg|ya tengo titulo/.test(q)
  )
    return 'pendiente'
  if (
    /antes de (?:firm|formaliz)|mientras.*(?:firma|papele|tramita)|sin (?:anexo|haber firmado|firma|papeles|convenio)|adelant.*horas|empezar.*(?:sin |pendiente)/.test(
      q,
    ) &&
    p
  )
    return 'pendiente'
  if (
    /anexo i|solicit@|registro.*anexo|firm.*anexo|subo.*anexo|anexo.*(?:subir|registr)|adjuntar el pdf/.test(
      q,
    ) ||
    (/anexo/.test(area) && /documento|registro|adjunt|envi/.test(q))
  )
    return 'registro'
  if (
    p &&
    /(?:varias|distintas|mas de una|cuantas|limite de|tope de|dos|tres) (?:las )?(?:ofertas|practicas a la vez|solicitudes)|cuantas.*(?:inscrib|solicitar|apuntar)/.test(
      q,
    ) &&
    !/duracion|horas|ects/.test(q)
  )
    return 'variasOfertas'
  if (/preseleccion|cv.*(?:llama|contact)|(?:llama|entrevista).*curricul/.test(q)) return 'preseleccion'
  if (/no asignad/.test(q)) return 'noAsignado'
  if (/descartad|no (?:me )?han seleccionado|no me (?:cogen|eligen|eligieron)/.test(q)) return 'descartado'
  if (
    /entrevista|(?:he sido|estoy|salgo) (?:seleccionad|asignad)|(?:han seleccionado|aceptad[oa] la oferta).*(?:empez|siguiente|ahora|falta)/.test(
      q,
    )
  )
    return 'trasEntrevista'
  if (p && /^(?:y )?(?:la |una )?carta$/.test(q) && /cv|oferta|inscri|curricul/.test(last)) return 'curriculo'
  if (
    /adjunt|necesito|subo|subir|mando|mandar|meto|poner|entrego|carta/.test(q) &&
    /\bcv\b|carta de presentacion|curricul(?!ar)/.test(q)
  )
    return 'curriculo'
  if (
    /filtro|no (?:me )?(?:sale|aparecen|veo).*(?:ofertas|practicas)|ofertas vacias|tipo de asignatura|convocatoria 295/.test(
      q,
    )
  )
    return 'filtros'
  if (/condiciones (?:de la |de una )?oferta/.test(q)) return 'condiciones'
  if (
    /(?:horario|fechas|beca|condiciones).*(?:orientativ|definitiv|oferta|fiable|fij[oa]s)/.test(q) &&
    /definitiv|orientativ|fiable|fij[oa]s/.test(q)
  )
    return 'condiciones'
  if (/empleabilidad|empleo\.unizar|portal de empleo.*sigma|sigma.*portal de empleo/.test(q)) return 'portal'
  if (
    /ya (?:he )?(?:pedid|solicitad|tramitad).*titulo|(?:pedido|solicitado) (?:mi |el )?titulo/.test(q) &&
    !/no (?:he|tengo)/.test(q)
  )
    return 'tituloSolicitado'
  if (/master\b/.test(q) && p) return 'master'
  if (
    /anexo|antes de (?:empezar|comenzar|iniciar|incorporarme)|documentacion (?:de |para )?(?:las |mis )?practic/.test(
      q,
    )
  )
    return 'formalizar'
  if (
    !entidad &&
    p &&
    /convenio/.test(q) &&
    !/publicar|firmar con|como (?:se )?tramita/.test(q) &&
    /debo tener|sin |aunque no|sin que|no (?:tiene|tenga|hay)|necesit|obligatori|ya hay|hace falta/.test(q)
  )
    return 'firmaConvenio'
  if (p && /convalid|reconoc.*(?:credit|ects|asignatura)|cuenta.*(?:para|como)(?: la)? asignatura/.test(q))
    return 'reconocer'
  if (
    p &&
    /son (?:las )?.*obligatoria|obligatori[ao].*(?:practica|hacerlas)|es optativa|son optativas|obligatoria.*asignatura/.test(
      q,
    ) &&
    !/remuner|tutor|bolsa|seguro|cuestionario|pag/.test(q)
  )
    return 'optativas'
  if (
    p &&
    !curr &&
    !extra &&
    /(?:hay que|necesit|tengo que|debo).*matricul|ya estoy matriculad|requisito|que necesito|que (?:me )?piden|estar matriculad|aun no estoy matriculad/.test(
      q,
    ) &&
    !/fecha|cuando|plazo|inscrib|ofertas?|solicitud/.test(q)
  )
    return 'comprobarMatricula'
  if (p && /(?:matricul.*(?:inscri|apunt|oferta)|(?:oferta|inscri|apunt).*matricul)/.test(q))
    return 'diferenciar'
  if (
    /matricul|automatricula/.test(q) &&
    /cuando|plazo|fecha|mes|tope|plazas|limite|orden|enero|julio/.test(q) &&
    p
  )
    return 'matricula'
  if (
    p &&
    /(?:cuando|fecha|plazo|que dias|entre que dias).*(?:inscri|solicitud|apunt|echar|oferta|sigma|(?:pedir|solicitar) (?:una |las |unas )?practica)|(?:oferta|inscri|apunt|sigma).*(?:fecha|cuando|plazo|que dias)|fuera de plazo|antes de que se abra|no (?:esta|veo|aparece|sale|encuentro).*(?:cruz|\+)|signo \+/.test(
      q,
    )
  )
    return 'plazos'
  if (
    p &&
    /sin (?:una )?(?:ong|empresa|asociacion|entidad)|no (?:he |tengo|conozco|encuentro|he hablado)|ninguna (?:empresa|entidad|ong)/.test(
      q,
    ) &&
    /busc|solicit|tengo (?:una |ninguna )?(?:empresa|ong|entidad)|sin |oferta|ninguna|encontrado|conozco/.test(
      q,
    )
  )
    return 'practicas'
  if (
    p &&
    /(?:empresa|asociacion|entidad|ong).*(?:me ha aceptado|me (?:ha )?elegido|me (?:ha )?aceptad|me (?:ha )?seleccionad|me quiere coger)/.test(
      q,
    )
  )
    return /ofertas|buscar|es lo mismo|diferencia/.test(q) ? 'dosVias' : 'autocandidatura'
  if (
    p &&
    /apalabr|acuerdo|ya (?:he )?(?:hablado|contactado|pactado|conseguido).*(?:empresa|entidad|asociacion|ong|practica)|ya .*?(?:me (?:ha|han) (?:elegido|seleccionado|cogido)|teng[oa]|acordad|conozco)|me ha dicho que si|auto.?candidat|encontre|he encontrado|proponer (?:yo )?(?:una )?(?:entidad|empresa)/.test(
      q,
    )
  )
    return 'autocandidatura'
  if (
    p &&
    /(?:elegir|elijo|preferencia|preferir|proponer|asign|escog|quien decid|escojo|elige).*?(?:tutor|docente|profesor|alumno|estudiante)|tutor.*(?:elij|elig|prefer|asigna|escoj)|puedo escoger que estudiante/.test(
      q,
    ) &&
    !/seleccion|entrevista/.test(q)
  )
    return 'asignacionTutor'
  if (/tutori[zc]|tutelar/.test(q) && docente && p) return 'tutoria'
  if (/verano|agosto|periodo estival/.test(q) && p) return 'verano'
  if (/\bset\b|suplemento europeo/.test(q)) return 'suplemento'
  if (
    p &&
    /(?:limite|maximo|minimo|cuantas horas|tope).*(?:al dia|diari[ao]|por dia|semana)|horas (?:por|a la) semana/.test(
      q,
    )
  )
    return 'jornada'
  if (
    (extra || /500 horas/.test(q)) &&
    /(?:suma|tope|limite|reduc|comput|misma|dos cursos|mismo|combina|seguir|compatib|ampli|distint|600|entran|cuentan para el)/.test(
      q,
    ) &&
    !/reconoc/.test(q)
  )
    return 'sumaHoras'
  if (
    p &&
    /horarios?|cuantas horas (?:al dia|diarias|a la semana|semanales)|por semana/.test(q) &&
    !/tutor|total|paga|plazo|cambio/.test(q)
  )
    return 'condicionesHorario'
  if (
    p &&
    /pagan|pagad|paguen|remuner|sueldo|cobr|ayuda al estudio|salario|dinero|beca/.test(q) &&
    !/horas?|duracion|cuanto duran|titulados/.test(q)
  )
    return 'pago'
  if (
    p &&
    !extra &&
    /\b(?:[5-9]|1[0-2]) ects/.test(q) &&
    /asignatura|practicas|plan/.test(q) &&
    !/aprob|pendient|superad|matricul|minimo/.test(q)
  )
    return horasCurriculares(c)
  if (
    curr &&
    extra &&
    /combinar|ademas|simultan|a la vez|se puede hacer|puedo hacer ambas|despues de/.test(q)
  )
    return 'sumaHoras'
  if (
    (curr && extra) ||
    (/(?:\d+ ects|creditos? (?:superados?|aprobados?)).*practic/.test(q) &&
      !extra &&
      !curr &&
      /puedo|optar|basta|sirve|suficiente/.test(q))
  )
    return 'modalidades'
  if (extra) return 'extra'
  if (
    p &&
    /\bhoras?\b|asignatura.*\d+ ects|trabajo autonom|duracion|cuanto dura|tiempo.*estar|presencia/.test(q) &&
    !/extracurr/.test(q) &&
    !/pagan|cobr|antes de|plazo/.test(q)
  )
    return horasCurriculares(c)
  if (/^(?:y )?(?:en |para )?(?:mim|ade|dade|economia|fico)\b/.test(q) && /hora|durac|dura/.test(last))
    return horasCurriculares(c)
  if (
    curr &&
    /matricul|que (?:piden|necesito)|puedo|admit|exigen|bastan|requisit|superad|cred|ects|segundo|curso/.test(
      q,
    )
  )
    return 'matriculaCurriculares'
  if (
    p &&
    !curr &&
    !extra &&
    /(?:90|120) (?:ects|creditos)|cuantos (?:creditos|ects)|minimo (?:de )?(?:creditos|ects)/.test(q)
  )
    return 'modalidades'
  if (curr && !/como|donde|ofertas?|quiero|buscar/.test(q)) return 'matriculaCurriculares'
  if (
    /segundo|tercero|2[º°o]|3[º°o]|4[º°o]|cuarto/.test(q) &&
    /practica|mim|dade|ade|grado|empiezo|titulaci|socialfecem/.test(q)
  )
    return 'acceso'
  if (p && /(?:pagan|pagad|paguen|remuner|sueldo|cobr|ayuda al estudio|salario|dinero|beca)/.test(q))
    return 'pago'
  if (p && /cuanto dura|cuantas horas/.test(last) && /practic/.test(q)) return horasCurriculares(c)
  if (
    p &&
    /busc|ofertas?|(?:como|donde).*solicit|como.*inscri|quiero.*practica|(?:tengo|hay) que hacer|por donde empiezo/.test(
      q,
    ) &&
    !/diferenc|compromiso|aprend|experiencia|quien|cuantas plazas/.test(q)
  )
    return 'practicas'
}
