import { defineConfig } from 'vite'

// base: '/' sirve para Vercel o Netlify.
// Si lo publicas en GitHub Pages (usuario.github.io/invitacion-boda/),
// cambia base a '/invitacion-boda/'.
export default defineConfig({
  base: '/',
  build: { target: 'es2020', assetsInlineLimit: 0 },
})
