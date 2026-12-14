import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { formatearTitulo, tituloDeRuta } from '../utilidades/titulos'

/** Pone el título de la pestaña con un dato de la página (por ejemplo, el nombre del producto) */
export function useTituloPagina(titulo?: string | null) {
  useEffect(() => {
    if (titulo) document.title = formatearTitulo(titulo)
  }, [titulo])
}

/** Pone el título de la pestaña según la ruta actual (lo usan los layouts) */
export function useTituloSegunRuta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const titulo = tituloDeRuta(pathname)
    if (titulo) document.title = titulo
  }, [pathname])
}
