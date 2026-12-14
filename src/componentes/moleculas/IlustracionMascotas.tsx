interface IlustracionMascotasProps {
  titulo?: string
  texto?: string
  className?: string
}

/**
 * Molécula: ilustración propia (SVG) de un perro y un gato jugando con una pelota.
 * La animación está en index.css (clases .mascotas-…) y se detiene si el usuario
 * pidió reducir el movimiento en su sistema.
 */
function IlustracionMascotas({
  titulo = 'Cuidamos a los que más quieres',
  texto = 'Perros, gatos, conejos y aves: cada consulta la lee y la responde una persona de nuestro equipo.',
  className = '',
}: IlustracionMascotasProps) {
  return (
    <div className={`mascotas text-center ${className}`.trim()}>
      <svg
        className="mascotas-dibujo"
        viewBox="0 0 640 250"
        role="img"
        aria-label="Un perro y un gato jugando con una pelota"
      >
        {/* Suelo */}
        <ellipse cx="330" cy="222" rx="290" ry="18" fill="#e3f1ea" />

        {/* ---------- Perro (mira a la derecha, en posición de juego) ---------- */}
        <g className="mascotas-perro">
          <path className="mascotas-cola-perro" d="M118 150 C100 128 96 108 104 92" stroke="#c98b4f" strokeWidth="11" strokeLinecap="round" fill="none" />
          <rect x="112" y="160" width="16" height="56" rx="8" fill="#c98b4f" />
          <rect x="136" y="166" width="16" height="50" rx="8" fill="#d9a066" />
          <ellipse cx="168" cy="168" rx="60" ry="33" transform="rotate(12 168 168)" fill="#d9a066" />
          <rect x="186" y="198" width="62" height="15" rx="7.5" fill="#d9a066" />
          <rect x="196" y="204" width="62" height="14" rx="7" fill="#c98b4f" />
          <ellipse cx="212" cy="184" rx="20" ry="17" fill="#fff6ea" />
          <g className="mascotas-cabeza-perro">
            <circle cx="240" cy="156" r="31" fill="#d9a066" />
            <path d="M214 136 C200 146 200 176 212 186 C222 178 226 156 224 140 Z" fill="#a8683a" />
            <ellipse cx="264" cy="168" rx="17" ry="13" fill="#fff6ea" />
            <ellipse cx="279" cy="163" rx="6.5" ry="5.5" fill="#2b2b2b" />
            <path d="M262 176 Q268 182 276 177" stroke="#2b2b2b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M266 179 Q268 192 274 180 Z" fill="#ef7d8a" />
            <circle cx="249" cy="148" r="4.5" fill="#2b2b2b" />
            <circle cx="250.5" cy="146.5" r="1.4" fill="#fff" />
            <path d="M216 170 Q230 186 252 186" stroke="#1f7a5c" strokeWidth="7" strokeLinecap="round" fill="none" />
            <circle cx="236" cy="190" r="5" fill="#f2c14e" />
          </g>
        </g>

        {/* ---------- Pelota y su sombra ---------- */}
        <g className="mascotas-avance">
          <ellipse className="mascotas-sombra" cx="345" cy="222" rx="15" ry="4.5" fill="#000" opacity="0.14" />
        </g>
        <g className="mascotas-avance">
          <g className="mascotas-salto">
            <g className="mascotas-giro">
              <circle cx="345" cy="203" r="15" fill="#f28c38" />
              <path d="M331 197 Q345 209 359 197" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M333 211 Q345 201 357 211" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* ---------- Gato (mira a la izquierda) ---------- */}
        <g className="mascotas-gato">
          <path className="mascotas-cola-gato" d="M560 204 C600 200 608 160 590 128" stroke="#7d8a97" strokeWidth="12" strokeLinecap="round" fill="none" />
          <ellipse cx="524" cy="184" rx="50" ry="36" fill="#8d99a6" />
          <path d="M510 152 Q516 166 510 180 M528 150 Q534 166 528 182 M546 156 Q550 170 546 184" stroke="#6c7884" strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="552" cy="198" rx="26" ry="22" fill="#7d8a97" />
          <rect x="480" y="186" width="15" height="32" rx="7.5" fill="#8d99a6" />
          <rect className="mascotas-pata-gato" x="452" y="182" width="40" height="14" rx="7" fill="#8d99a6" />
          <ellipse cx="500" cy="190" rx="16" ry="20" fill="#eef1f4" />
          <g className="mascotas-cabeza-gato">
            <path d="M448 128 L452 92 L474 116 Z" fill="#8d99a6" />
            <path d="M478 114 L498 90 L500 126 Z" fill="#8d99a6" />
            <path d="M453 122 L455 102 L467 116 Z" fill="#f2b8c0" />
            <path d="M483 113 L494 100 L495 121 Z" fill="#f2b8c0" />
            <circle cx="474" cy="138" r="30" fill="#8d99a6" />
            <ellipse cx="462" cy="150" rx="15" ry="10" fill="#eef1f4" />
            <ellipse cx="460" cy="134" rx="5" ry="6.5" fill="#7cc576" />
            <ellipse cx="482" cy="134" rx="5" ry="6.5" fill="#7cc576" />
            <ellipse cx="459" cy="134" rx="2" ry="5" fill="#2b2b2b" />
            <ellipse cx="481" cy="134" rx="2" ry="5" fill="#2b2b2b" />
            <path d="M455 146 L462 146 L458.5 151 Z" fill="#e88a98" />
            <path d="M452 154 Q458.5 160 465 154" stroke="#2b2b2b" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M448 150 L426 146 M448 154 L426 156 M468 150 L490 147 M468 154 L490 156" stroke="#5d6873" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </g>
      </svg>
      <h2 className="h5 mt-2 mb-1">{titulo}</h2>
      <p className="text-muted small mb-0">{texto}</p>
    </div>
  )
}

export default IlustracionMascotas
