# SUTIABA VIVA — Mundo 3D

Proyecto interactivo en **React + Three.js (React Three Fiber)** inspirado en la imagen conceptual de Sutiaba Viva y en el estilo de exploración de *Messenger* (abeto.co).

## Características

- Mundo 3D estilizado de León / Sutiaba (catedral, iglesia, casas, palmeras, océano)
- Estética "cel-shaded" pintada (materiales toon con degradado suave, estilo *Messenger* de abeto.co): formas redondeadas, colores cálidos, luz de relleno fría, bloom + viñeta sutiles
- Vegetación y detalle ambiental: arbustos, flores, rocas, nubes que se desplazan, agua animada, luciérnagas doradas en la plaza
- Personaje controlable con animación de caminar (WASD), proporciones más redondeadas y expresivas
- Cámara orbital (ratón)
- Marcadores 3D interactivos con etiquetas
- Animaciones:
  - Personaje (brazos, piernas y bobbing al caminar)
  - Palmeras balanceándose con el viento
  - La Gigantona y el Enano Cabezón con movimiento suave
- Sistema de 7 lugares de memoria + progreso guardado
- UI completa (menú, modal, paneles, toast, brújula)

## Cómo ejecutar

```bash
cd sutiaba-viva-3d
npm install
npm run dev
```

Abre http://localhost:5173 en el navegador.

## Controles

| Tecla / Acción     | Función              |
|--------------------|----------------------|
| W A S D            | Mover personaje      |
| Ratón (arrastrar)  | Rotar cámara         |
| Rueda del ratón    | Zoom                 |
| Clic en marcadores | Abrir información    |

## Estructura

```
sutiaba-viva-3d/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles.css
    ├── data/
    │   └── places.js
    ├── utils/
    │   ├── toon.js         # Degradado para el material toon (cel-shading)
    │   └── textures.js     # Texturas procedurales (césped, piedra, agua...)
    └── components/
        ├── Character.jsx   # Personaje + animación de caminar
        ├── World.jsx       # Ciudad, catedral, palmeras, Gigantona...
        ├── Markers.jsx     # Pines 3D interactivos
        └── UI.jsx          # Interfaz HTML overlay
```

## Tecnologías

- React 18
- Vite
- Three.js
- React Three Fiber
- @react-three/drei
- @react-three/postprocessing (bloom + viñeta)

---

Hecho para mantener viva la memoria indígena y patrimonial de León y Sutiaba, Nicaragua.


## Mejora: escenas interactivas por lugar

Al acercarse a cada marcador, aparece una pequeña escena 3D temática con animación y etiqueta: Mercado San Juan, alfombra de Semana Santa, La Gigantona y el Enano Cabezón, Sutiaba, Rubén Darío, Catedral de León e Iglesia San Juan Bautista. Las escenas aparecen con una transición suave y desaparecen al alejarse.

El proyecto conserva la interacción con `E`, el recorrido en tercera persona y los marcadores existentes.


## Fotografías reales

Las fichas y los paneles 3D utilizan fotografías reales enlazadas desde fuentes externas. Se priorizaron fotografías de Wikimedia Commons con licencias abiertas para Catedral, San Juan Bautista, Gigantona/Enano y Rubén Darío. La fotografía de la alfombra de Semana Santa procede de VOS TV y la del mercado de FotoPaíses; si el proyecto se publica fuera de un entorno académico, conviene revisar las condiciones de reutilización de esas dos fotografías.

## Mejoras de interacción visual

- Cada punto de memoria tiene ahora una representación 3D propia en el mundo: mercadito, alfombra de Semana Santa, Catedral de León, Iglesia San Juan Bautista, rótulo de Sutiaba, homenaje 3D a Rubén Darío y Gigantona con Enano Cabezón.
- Las casas genéricas se mantienen alejadas de las zonas de interés para que el elemento cultural sea el protagonista.
- Los objetos 3D son táctiles/clicables: al tocarlos se abre la ficha del lugar.
- La ficha conserva la fotografía real correspondiente almacenada en `public/images/real/`.
