import { defineConfig } from 'vite'

// GitHub Pages sirve el sitio en https://jmmm11.github.io/Boda/
// Rutas relativas: funciona en Pages y abriendo dist/ con Live Server.
export default defineConfig({
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 0 },
})
