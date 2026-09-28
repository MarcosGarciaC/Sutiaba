import { useRef } from 'react'
import { places, placeOrder } from '../data/places'

export default function UI({
  visited,
  currentPlace,
  panel,
  toast,
  nearbyPlace,
  onOpenPlace,
  onMarkVisited,
  onOpenPanel,
  onClose,
  mobileControlsRef
}) {
  const joystickRef = useRef(null)
  const place = currentPlace ? places[currentPlace] : null
  const isVisited = currentPlace && visited.has(currentPlace)
  const nearby = nearbyPlace && !currentPlace && !panel ? places[nearbyPlace] : null

  const updateJoystick = (event) => {
    const joystick = joystickRef.current
    if (!joystick) return
    const bounds = joystick.getBoundingClientRect()
    const maxTravel = bounds.width * 0.27
    let offsetX = event.clientX - (bounds.left + bounds.width / 2)
    let offsetY = event.clientY - (bounds.top + bounds.height / 2)
    const distance = Math.hypot(offsetX, offsetY)
    if (distance > maxTravel) {
      const scale = maxTravel / distance
      offsetX *= scale
      offsetY *= scale
    }
    joystick.style.setProperty('--stick-x', `${offsetX}px`)
    joystick.style.setProperty('--stick-y', `${offsetY}px`)
    mobileControlsRef.current.x = offsetX / maxTravel
    mobileControlsRef.current.y = -offsetY / maxTravel
  }

  const resetJoystick = () => {
    mobileControlsRef.current.x = 0
    mobileControlsRef.current.y = 0
    joystickRef.current?.style.setProperty('--stick-x', '0px')
    joystickRef.current?.style.setProperty('--stick-y', '0px')
  }

  return (
    <div className="ui-layer">
      {/* Top bar */}
      <header className="top-bar">
        <div className="logo">
          <div className="logo-icon">🌿</div>
          <div className="logo-text">
            <h1>SUTIABA VIVA</h1>
            <p>Mundo digital 3D · Memoria de León</p>
          </div>
        </div>
        <div className="top-actions">
          <button className="icon-btn" onClick={() => onOpenPanel('ayuda')}>?</button>
          <button className="icon-btn">🔊</button>
          <button className="icon-btn" onClick={() => onOpenPanel('mapa')}>☰</button>
        </div>
      </header>

      {/* Side menu */}
      <nav className="side-menu">
        <button className={`menu-btn ${panel === 'explorar' ? 'active' : ''}`} onClick={() => onOpenPanel('explorar')}>
          🧭 <span>Explorar</span>
        </button>
        <button className={`menu-btn ${panel === 'mapa' ? 'active' : ''}`} onClick={() => onOpenPanel('mapa')}>
          🗺️ <span>Mapa</span>
        </button>
        <button className={`menu-btn ${panel === 'historia' ? 'active' : ''}`} onClick={() => onOpenPanel('historia')}>
          📖 <span>Historia</span>
        </button>
        <button className={`menu-btn ${panel === 'personaje' ? 'active' : ''}`} onClick={() => onOpenPanel('personaje')}>
          🧍 <span>Personaje</span>
        </button>
        <button className={`menu-btn ${panel === 'ayuda' ? 'active' : ''}`} onClick={() => onOpenPanel('ayuda')}>
          ❓ <span>Ayuda</span>
        </button>
      </nav>

      {/* Compass */}
      <div className="compass">
        <div className="compass-inner">
          <span className="n">N</span>
          <span className="s">S</span>
          <span className="e">E</span>
          <span className="w">W</span>
        </div>
      </div>

      {/* Bottom bar */}
      <footer className="bottom-bar">
        <div className="controls">
          <div className="ctrl-key"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <span>Mover</span></div>
          <div className="ctrl-key">🖱️ <span>Mirar</span></div>
          <div className="ctrl-key"><kbd>E</kbd> / Clic <span>Interactuar</span></div>
        </div>
        <div className="progress-box">
          <div>
            <h3>Descubre la historia de León y Sutiaba</h3>
            <p><span className="progress-count">{visited.size}/7</span> lugares visitados</p>
          </div>
          <div className="backpack">🎒</div>
        </div>
      </footer>

      <div
        ref={joystickRef}
        className="mobile-joystick"
        role="group"
        aria-label="Joystick para mover al personaje"
        onPointerDown={(event) => {
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          updateJoystick(event)
        }}
        onPointerMove={updateJoystick}
        onPointerUp={resetJoystick}
        onPointerCancel={resetJoystick}
        onLostPointerCapture={resetJoystick}
      >
        <div className="joystick-ring" />
        <div className="joystick-knob" />
      </div>

      {/* Overlay */}
      <div className={`overlay ${currentPlace || panel ? 'open' : ''}`} onClick={onClose} />

      {/* Place modal */}
      {place && (
        <div className={`modal ${currentPlace ? 'open' : ''}`}>
          <div className="modal-header">
            <div>
              <h2>{place.title}</h2>
              <span className="type">{place.type}</span>
            </div>
            <button className="close-btn" onClick={onClose}>✕</button>
          </div>
          <div className="modal-body">
            {place.image && <img className="place-image" src={place.image} alt={place.title} />}
            {place.body.split('\n\n').map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <button
            className="visit-btn"
            disabled={isVisited}
            onClick={onMarkVisited}
          >
            {isVisited ? '✓ Ya visitado' : 'Marcar como visitado'}
          </button>
        </div>
      )}

      {/* Side panels */}
      <aside className={`panel ${panel === 'explorar' ? 'open' : ''}`}>
        <h2>🧭 Explorar</h2>
        <p>Usa <strong>WASD</strong> para moverte por el mundo 3D de Sutiaba y León.</p>
        <p>Haz clic en los marcadores flotantes 📍 o acércate y pulsa para descubrir cada lugar de memoria.</p>
        <p style={{ marginTop: 12, color: 'var(--muted)', fontSize: '0.85rem' }}>
          El personaje camina con animación. Las palmeras y La Gigantona también tienen movimiento.
        </p>
      </aside>

      <aside className={`panel ${panel === 'mapa' ? 'open' : ''}`}>
        <h2>🗺️ Mapa de la Memoria</h2>
        <ul className="place-list">
          {placeOrder.map((id, i) => {
            const p = places[id]
            const done = visited.has(id)
            return (
              <li key={id} className={done ? 'done' : ''} onClick={() => { onOpenPlace(id); }}>
                <div className="num">{done ? '✓' : i + 1}</div>
                {p.image && <img className="place-thumb" src={p.image} alt="" />}
                <div>
                  <strong>{p.title}</strong><br />
                  <small style={{ color: 'var(--muted)' }}>{p.type}</small>
                </div>
              </li>
            )
          })}
        </ul>
      </aside>

      <aside className={`panel ${panel === 'personaje' ? 'open' : ''}`}>
        <h2>🧍 Personaje principal</h2>
        <img className="character-showcase" src="/images/personaje-principal.jpg" alt="Personaje principal de Sutiaba Viva" />
        <h3 style={{ marginTop: 12 }}>Explorador de Sutiaba</h3>
        <p>Este es el personaje principal que acompaña al jugador durante el recorrido por el mundo 3D.</p>
      </aside>

      <aside className={`panel ${panel === 'historia' ? 'open' : ''}`}>
        <h2>📖 Historia de Sutiaba</h2>
        <p><strong>Sutiaba</strong> es la comunidad indígena más grande y organizada de la costa del Pacífico de Nicaragua. Sus habitantes descienden de los antiguos Maribios.</p>
        <p>El nombre significa “lugar del río de los caracolitos negros”. Antes de la llegada de los españoles ya existía como pueblo y ayudó a fundar la actual ciudad de León.</p>
        <p>Este mundo 3D busca mantener viva esa memoria: la arquitectura, las fiestas, los personajes populares y el espíritu del pueblo.</p>
      </aside>

      <aside className={`panel ${panel === 'ayuda' ? 'open' : ''}`}>
        <h2>❓ Ayuda</h2>
        <p><strong>Controles:</strong></p>
        <ul>
          <li><kbd>W A S D</kbd> — Mover al personaje</li>
          <li>Ratón (arrastrar) — Rotar cámara</li>
          <li>Rueda del ratón — Zoom</li>
          <li>Clic en marcadores — Abrir información</li>
        </ul>
        <p style={{ marginTop: 12 }}>Completa los 7 lugares para terminar el Mapa de la Memoria.</p>
        <p style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--muted)' }}>
          Hecho con React + Three.js (React Three Fiber)
        </p>
      </aside>

      {/* Proximity interact prompt */}
      <div className={`interact-prompt ${nearby ? 'show' : ''}`}>
        {nearby && <><kbd>E</kbd> / Clic para ver <strong>{nearby.title}</strong></>}
      </div>

      {/* Toast */}
      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
    </div>
  )
}
