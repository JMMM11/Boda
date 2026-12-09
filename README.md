# Invitación de boda digital 💌

Invitación web para celulares con un sobre pintado que se abre al tocarlo, cuenta regresiva en vivo, historia de la pareja, detalles de la celebración e itinerario del día. Todas las ilustraciones (costa, flores, azulejos, fuente) se dibujan con SVG desde el código, así que no hay imágenes con derechos de autor.

| Sobre | Tarjeta |
| --- | --- |
| ![Sobre cerrado](docs/captura-sobre.jpg) | ![Tarjeta principal](docs/captura-tarjeta.jpg) |

**Demo:** _agrega aquí el link de Vercel_

## Qué incluye

- Sobre con lazo de satín: el lazo se desata, la solapa se abre en 3D y sale la tarjeta.
- Tarjeta principal con los nombres, la fecha y el lugar sobre una costa pintada.
- Cuenta regresiva en vivo (días, horas, minutos, segundos) con marco de azulejos y flores.
- Sección "Nuestra historia", sección oscura "La celebración" con botón **Cómo llegar**, y "El día" con calendario y línea de tiempo con íconos.
- Botón de música: usa `public/musica.mp3` si existe; si no, genera una melodía suave en el navegador.
- Botón **Guardar en mi calendario** (descarga un `.ics`).
- Animaciones con [Motion](https://motion.dev) al abrir y al hacer scroll. Respeta "reducir movimiento" del sistema.

## Texturas

En `public/texturas/` están el papel (`papel.jpg`) y el satín de la cinta y del moño (`cinta.png` y `lazo.png`). La cinta y el moño se renderizan en 3D con Blender usando `tools/render_texturas.py`:

```bash
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup -P tools/render_texturas.py -- --solo-satin
```

Sin `--solo-satin`, el script también genera un papel procedural.

## Stack

HTML, CSS y JavaScript con [Vite](https://vite.dev) y [Motion](https://motion.dev). Fuentes locales con Fontsource (Cormorant Garamond y Pinyon Script).

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # genera la carpeta dist/
npm run preview  # prueba la versión final
```

## Personalizar

Todo se cambia en **`src/config.js`**: nombres, fecha, lugar, link de Google Maps, historia, programa del día y música. Si cambias los nombres, actualiza también el `<title>` y las etiquetas `og:` de `index.html` (lo que se ve al compartir el link por WhatsApp).

Para usar tu propia canción, copia el archivo como `public/musica.mp3` (que tengas permiso para usarla).

## Publicar

**Vercel (recomendado):** importa el repo en vercel.com → Framework: Vite → Deploy. El archivo `vercel.json` agrega las cabeceras de seguridad.

**GitHub Pages:** en `vite.config.js` cambia `base` a `'/nombre-del-repo/'`, corre `npm run build` y publica la carpeta `dist/`.

## Seguridad y privacidad

- Sin backend, sin base de datos, sin formularios y sin claves: no guarda datos de nadie.
- Cabeceras: CSP estricta, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy` y `Permissions-Policy` (en `vercel.json`).
- Los textos de `config.js` se insertan como texto, nunca como HTML.
- `noindex` + `robots.txt` para que la invitación no aparezca en Google.
- Fuentes servidas desde el propio sitio (sin rastreo de terceros), por eso no hace falta aviso de cookies.

## Licencia

MIT. Ver [LICENSE](LICENSE).
