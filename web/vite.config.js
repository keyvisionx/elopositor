import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // La web se sirve desde la raíz del dominio; con rutas como /privacidad/ una
  // base relativa ('./') rompería la carga de /assets.
  base: '/',
  // shared/ está fuera de web/: sin esto Vite carga dos copias de React
  // (la de la raíz y la de web/) y la web queda en blanco en producción.
  resolve: {
    dedupe: ['react', 'react-dom', 'framer-motion', 'lucide-react', 'firebase'],
  },
  build: {
    outDir: 'dist',
  }
})
