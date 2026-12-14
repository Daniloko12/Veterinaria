import { useEffect, useState } from 'react'

export type Tema = 'claro' | 'oscuro'

/** Clave de localStorage donde se recuerda el tema elegido */
export const CLAVE_TEMA = 'vsm_tema'

function temaGuardado(): Tema {
  try {
    return localStorage.getItem(CLAVE_TEMA) === 'oscuro' ? 'oscuro' : 'claro'
  } catch {
    return 'claro'
  }
}

/**
 * Modo claro u oscuro. Usa el atributo data-bs-theme de Bootstrap 5.3 en <html>,
 * así los componentes de Bootstrap y los colores propios (variables --vsm-…) cambian juntos.
 */
export function useTema() {
  const [tema, setTema] = useState<Tema>(temaGuardado)

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', tema === 'oscuro' ? 'dark' : 'light')
  }, [tema])

  function alternarTema() {
    const nuevo: Tema = tema === 'oscuro' ? 'claro' : 'oscuro'
    setTema(nuevo)
    try {
      localStorage.setItem(CLAVE_TEMA, nuevo)
    } catch {
      // Sin acceso a localStorage el tema funciona igual, solo no se recuerda
    }
  }

  return { tema, alternarTema }
}
