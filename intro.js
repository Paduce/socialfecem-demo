export const welcome =
  'Hola. Soy el asistente virtual de SocialFECEM, proyecto de Aprendizaje-Servicio de la Facultad de Economía y Empresa de la Universidad de Zaragoza. Puedo orientarte sobre prácticas, TFG, TFG + prácticas y colaboración con entidades sociales. ¿Eres estudiante, persona titulada, docente o entidad social?'

export const normalize = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

// Solo declaraciones expresas. Mencionar a un profesor o a una empresa no cambia el perfil.
export function declaredProfile(text) {
  // Una comparación entre perfiles y una negación no declaran un perfil nuevo.
  const q = normalize(text)
    .replace(/\bno (?:soy|somos|represento|representamos)\b/g, 'no')
    .replace(
      /\bcomo (?:un[ao]? )?(?:estudiante|alumn[ao]|docente|titulad[oa]|entidad) (?:o|y) (?:como )?(?:un[ao]? )?(?:estudiante|alumn[ao]|docente|titulad[oa]|entidad)\b/g,
      '',
    )
  if (/\b(?:soy|somos|como) (?:una? )?(?:estudiante|alumn[oa])s?\b/.test(q)) return 'Soy estudiante'
  if (/\b(?:soy|somos|como) (?:una? )?(?:persona )?(?:titulad|egresad|graduad)[oa]s?\b/.test(q))
    return 'Soy una persona titulada'
  if (
    /\b(?:soy|somos|como) (?:una? |el |la )?(?:docentes?|profes?|profesor(?:a|es|as)?|pdi|tutora? academic[oa])\b/.test(
      q,
    )
  )
    return 'Soy docente'
  if (
    /\b(?:soy|somos|represento|representamos|como) (?:a |de )?(?:una? |la |el )?(?:entidad|empresa|asociacion|fundacion|ong|cooperativa|tutora? (?:extern[oa]|de (?:la )?(?:entidad|empresa)))\b/.test(
      q,
    )
  )
    return 'Soy entidad'
}

// Al agotar los cuatro turnos se conserva solo el perfil explícito y los tres turnos más recientes.
export function addTurn(history, turn) {
  const all = [...history, turn]
  if (all.length <= 4) return all
  const recent = all.slice(-4)
  if (recent.some((item) => declaredProfile(item.question))) return recent
  const profile = declaredProfile(all[0].question)
  return profile ? [{ question: profile, answer: 'Perfil indicado en este chat.' }, ...all.slice(-3)] : recent
}
