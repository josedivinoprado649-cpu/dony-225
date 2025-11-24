import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  const fallbackKey = "AIzaSyCNCDQynVsiXeuIFIlHOzhzAxs_GX5UXAY";
  const envKey = env.API_KEY || fallbackKey;

  return {
    plugins: [react()],
    base: './', // CRÍTICO: Permite que o site funcione em subdiretórios do GitHub Pages
    server: {
      host: '0.0.0.0', 
      port: 5173,
      strictPort: false,
      allowedHosts: ['localhost', '.cloudworkstations.dev', '.idx.dev', '.googleusercontent.com'], 
      cors: true,
      hmr: {
        clientPort: 443 
      }
    },
    define: {
      'process.env.API_KEY': `(typeof window !== 'undefined' ? window.localStorage.getItem("dony_api_key") : undefined) || "${envKey}"`
    }
  }
})