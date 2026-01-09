# Colección de Juegos para Niños

¡Bienvenido! Este repositorio contiene varios juegos y experiencias interactivas diseñadas para niños pequeños (≈5 años). Están construidos con tecnologías web estándar para ser fáciles de ejecutar y extender.

## Juegos incluidos
- **Memoria** (`MemoryMatch/`) — Juego clásico de emparejar cartas. Pantalla táctil y accesible.
- **Simón Dice** (`SimonSay/`) — Secuencias de colores con sonidos generados por la Web Audio API.
- **Encuentra al intruso** (`Odd One Out/`) — Encuentra el emoji diferente. Feedback sonoro y visual.
- **¿Dónde está la bolita?** (`ShellGame/`) — Juego de seguimiento visual con animaciones lentas para niños.
- **Libro de Colorear** (`Colored/`) — Canvas + Flood Fill (relleno por inundación) con galería de plantillas SVG.
- **Viste a la Muñeca** (`DressUp/`) — Arrastra o haz clic para equipar capas sobre la muñeca; exporta foto.

## Tecnologías usadas
- HTML5, CSS3 (Grid / Flexbox), JavaScript (Vanilla ES6+)
- Web Audio API para tonos y efectos sonoros (sin archivos externos)
- HTML5 Canvas API para el Libro de Colorear (y flood-fill rápido, tolerante a anti-alias)
- SVG y PNG para assets, con ejemplos en `*/img/` de cada juego
- Accesibilidad: roles, etiquetas ARIA, soporte teclado básico

## Cómo ejecutar localmente
1. Abre la carpeta `Games/` con un servidor local para evitar problemas de CORS al usar `getImageData()` o componer imágenes:
   - Python: `python -m http.server 8000`
   - VS Code: usar Live Server
2. Visita `http://localhost:8000/index.html` para ver el **Menú de Juegos** y abrir cada juego.

> Nota: si ves errores al cargar imágenes locales, asegúrate de usar un servidor (no `file://`).

## Notas sobre la implementación
- Las vías de audio usan la Web Audio API; algunos navegadores requieren una interacción del usuario antes de reproducir sonido (por eso se reanuda el contexto en el primer gesto).
- El flood-fill del Libro de Colorear es iterativo (stack-based) con tolerancia para evitar problemas con bordes suavizados.
- El Dress Up está diseñado con capas absolutas (`.layer`) para que imágenes alineadas encajen automáticamente.

## Posibles mejoras (prioritarias)
- Añadir más assets artísticos (plantillas SVG, ropa, accesorios, fondos).
- Implementar undo/redo en el Libro de Colorear (pequejo historial de acciones) y/o mejorar fill con algoritmo scanline para áreas enormes.
- Añadir almacenamiento persistente (localStorage) para guardar progresos, puntuaciones y outfits.
- Mejorar la experiencia móvil: optimizar arrastrar/soltar en touch, UX para pantallas pequeñas.
- Tests automáticos básicos y linters para calidad del código.
- Añadir CI/CD y hosting (GitHub Pages o Netlify) para desplegar una demo pública.

## Siguientes pasos recomendados
1. Recolectar más plantillas y assets desde un diseñador o crear una pequeña librería de SVGs.
2. Hacer pruebas con niños para ajustar velocidad (Simón, ShellGame) y tamaño de botones.
3. Añadir opciones de accesibilidad ampliadas (contraste alto, lectura por voz, descripciones sonoras).
4. Preparar una versión de despliegue en GH Pages y agregar un pequeño README por juego si hace falta.

---

Si quieres, puedo:
- Añadir más plantillas de colorear (puedo generar SVGs simples de ejemplo). ✅
- Añadir undo al Livro de Colorear o mejorar la mezcla de ShellGame. 🔧
- Preparar la publicación en GitHub Pages y un script de build estático. 🚀

Dime cuál de estos pasos prefieres y lo hago a continuación.