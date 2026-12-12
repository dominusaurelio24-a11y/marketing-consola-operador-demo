# Empleado digital de Marketing — consola del operador (demo)

Consola del operador que mide qué funcionó, propone temas/formatos y responde preguntas de la audiencia. No es un chat entrante de clientes: es la herramienta interna del operador de Marketing.

Todos los datos son **ficticios y están etiquetados como demo**. Sin precios reales, sin testimonios, sin secretos y sin contacto real publicado.

## Paneles

1. **Medición** — publicaciones demo por plataforma, formato y tema, con vistas, me gusta, comentarios, compartidos, guardados, tasa de interacción calculada, ranking y mejores formato/tema/plataforma.
2. **Propuestas** — temas y formatos derivados de la medición, con gancho, puntaje y razón con evidencia.
3. **Preguntas de la audiencia** — respuestas por reglas desde una base demo ES/EN; si no está en la base: «No lo sé con los datos demo disponibles; lo paso al operador». Nunca inventa precios.

## Ejecutar local

Requiere Node 18 o superior. Sin dependencias externas.

```bash
node server.js
# abre http://localhost:3000
npm test
```

## API

- `GET /health` → `{ ok, gemini, model, demo }`
- `GET /api/metrics` → totales, ranking y agregados demo
- `GET /api/proposals` → propuestas derivadas de la medición demo
- `POST /api/ask` con `{ "question": "...", "lang": "es" }` → respuesta de la base demo

Reglas primero. Gemini solo se usa si existe `GEMINI_API_KEY` en el entorno del servidor (modelo `gemini-flash-lite-latest`) y solo para redactar desde la respuesta de la base demo; sin clave, responde por reglas.

## Despliegue (pasos para el Supervisor)

Detalle completo en `docs/despliegue.md`. Resumen:

1. Crear el repo y subir este bundle (sin `node_modules`, sin secretos).
2. GitHub Pages: publicar la carpeta `public/` en la rama `gh-pages`.
3. Render: crear el servicio web desde `render.yaml` (Node, `node server.js`), con `GEMINI_API_KEY` solo en el panel de Render si se quiere redacción con Gemini.
4. En `public/index.html`, fijar `window.BACKEND_URL` a la URL pública de Render y volver a publicar Pages.
5. Verificar `GET /health` en Render y los tres paneles en Pages antes de anunciar nada.

Nada se publica sin aprobación explícita de David.
