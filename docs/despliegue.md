# Despliegue — Empleado digital de Marketing, consola del operador (demo)

Pasos para el Supervisor. Nada se publica sin aprobación explícita de David.

## 1. Repo

- Crear un repo nuevo para esta consola y subir el contenido del bundle tal cual.
- No subir `node_modules` (no hace falta: solo biblioteca estándar de Node) ni ningún archivo `.env` real.
- Comprobar antes de subir: sin claves, sin precios reales, sin testimonios, datos etiquetados demo.

## 2. Frontend en GitHub Pages (rama gh-pages, carpeta public/)

- Publicar el contenido de `public/` (`index.html`, `styles.css`, `app.js`) en la rama `gh-pages`.
- Activar Pages sobre esa rama y verificar que la página carga los tres paneles.
- Sin backend configurado, la página usa su respaldo local demo y lo indica en «Fuente».

## 3. Backend en Render

- Crear el servicio web desde `render.yaml` incluido (runtime Node, arranque `node server.js`, chequeo `/health`).
- Variables de entorno: `PORT` lo fija Render; `GEMINI_API_KEY` es opcional y va solo en el panel de Render, nunca en el repo ni en el chat.
- Modelo usado si hay clave: `gemini-flash-lite-latest`. Sin clave, las respuestas salen por reglas desde la base demo.

## 4. Conectar frontend y backend (BACKEND_URL)

- En `public/index.html`, cambiar `window.BACKEND_URL = "";` por la URL pública de Render, por ejemplo `window.BACKEND_URL = "https://TU-SERVICIO.onrender.com";`
- Volver a publicar la rama `gh-pages` con ese cambio.

## 5. Verificación en vivo

1. `GET https://TU-SERVICIO.onrender.com/health` debe responder `{ "ok": true, "gemini": true|false, "model": "gemini-flash-lite-latest", "demo": true }`.
2. `GET /api/metrics` y `GET /api/proposals` deben devolver datos con `demo: true`.
3. En Pages: panel de medición con ranking, propuestas con razón y evidencia, y una pregunta de la audiencia respondida desde la base demo.
4. Probar una pregunta fuera de la base: debe responder que lo pasa al operador, sin inventar datos ni precios.
5. Solo después de verificar, reportar la URL viva. La publicación/anuncio espera aprobación de David.
