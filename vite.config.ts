import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Carrega as variáveis de ambiente do arquivo .env
  const env = loadEnv(mode, process.cwd(), '');
  
  // Variável de fallback para a API KEY (se não estiver no .env)
  const fallbackKey = "API_KEY_AQUI_SE_NAO_ENCONTRADA";

  return {
    // 🚀 CORREÇÃO CRÍTICA PARA GITHUB PAGES:
    // Define o caminho base como o nome do repositório. 
    // Isso garante que os links para CSS e JS compilados funcionem
    // corretamente no subdiretório: https://[usuário].github.io/dony-225/
    base: '/dony-225/', 
    
    plugins: [react()],
    
    server: {
      // Configurações do servidor local
      host: '0.0.0.0',
      port: 80,
      cors: true,
      // CRÍTICO: Permite que o site funcione em subdiretórios do GitHub Pages
      // O host '0.0.0.0' é bom para ambientes Docker, mas o Vite costuma usar 'localhost'
      // O seu código original parece estar configurado para um ambiente de desenvolvimento específico (como Cloud Workstations)
      // Se você estiver desenvolvendo localmente, use: host: 'localhost'
    },
    
    define: {
      // Define a variável de ambiente para ser usada no Front-end
      'process.env.API_KEY': 
        // Verifica se a variável de ambiente está definida e, se não estiver, usa a que está no storage local
        typeof window === 'undefined' 
          ? JSON.stringify(env.API_KEY || fallbackKey) 
          : 'window.localStorage.getItem("clientPort_API_KEY")' 
    }
  };
});
