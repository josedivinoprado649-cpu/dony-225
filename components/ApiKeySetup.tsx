
import React, { useEffect, useState } from 'react';
import { Logo } from './Logo';

interface ApiKeySetupProps {
    onSuccess: () => void;
    logoUrl: string;
}

const ApiKeySetup: React.FC<ApiKeySetupProps> = ({ onSuccess, logoUrl }) => {
    const [manualKey, setManualKey] = useState('');
    const [error, setError] = useState('');

    const handleSaveManualKey = () => {
        if (!manualKey.trim().startsWith('AIza')) {
            setError('A chave deve começar com "AIza"');
            return;
        }
        localStorage.setItem('dony_api_key', manualKey.trim());
        // Force reload to pick up the new key from vite config injection
        window.location.reload();
    };

    const handleGoogleConnect = async () => {
        const aiStudio = (window as any).aistudio;
        if (aiStudio) {
            try {
                const success = await aiStudio.openSelectKey();
                if(success) onSuccess();
            } catch (error) {
                console.error("Erro ao selecionar chave:", error);
                setError("Não foi possível conectar automaticamente.");
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900 flex flex-col items-center justify-center p-6 z-50 animate-fadeIn">
            <div className="w-full max-w-md bg-gray-800/80 backdrop-blur-md border border-gray-700 rounded-xl shadow-2xl p-8 text-center">
                <div className="flex justify-center mb-6">
                    <div className="w-32 h-32">
                        <Logo src={logoUrl} />
                    </div>
                </div>
                
                <h1 className="font-heading text-3xl text-yellow-500 mb-2">
                    Configuração de Acesso
                </h1>
                <p className="text-gray-400 text-sm mb-6">
                    Para ativar a Inteligência Artificial (Voz, Roleta, Relatórios), precisamos de uma chave válida.
                </p>

                {/* Opção 1: Manual Input (Mais confiável para o usuário agora) */}
                <div className="bg-black/40 p-4 rounded-lg border border-gray-600 mb-6">
                    <label className="block text-left text-xs font-bold text-gray-300 mb-2 uppercase">
                        Cole sua Chave API (Google AI Studio)
                    </label>
                    <input 
                        type="text" 
                        value={manualKey}
                        onChange={(e) => { setManualKey(e.target.value); setError(''); }}
                        placeholder="AIzaSy..."
                        className="w-full bg-gray-900 border border-gray-600 rounded-md py-3 px-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-yellow-500 mb-3 font-mono text-sm"
                    />
                    {error && <p className="text-red-400 text-xs mb-3 text-left">{error}</p>}
                    
                    <button
                        onClick={handleSaveManualKey}
                        disabled={!manualKey}
                        className="w-full font-heading bg-yellow-500 text-gray-900 text-lg px-6 py-2 rounded-full hover:bg-yellow-400 transition-all disabled:bg-gray-600 disabled:cursor-not-allowed shadow-lg active:scale-95"
                    >
                        Salvar e Entrar
                    </button>
                </div>

                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-gray-600"></div>
                    <span className="flex-shrink-0 mx-4 text-gray-500 text-xs">OU</span>
                    <div className="flex-grow border-t border-gray-600"></div>
                </div>

                {/* Links úteis */}
                <div className="mt-4">
                    <a 
                        href="https://aistudio.google.com/app/apikey" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-sm underline"
                    >
                        Criar nova chave (Gratuito)
                    </a>
                </div>
                
                {/* Botão Original (Escondido se não suportado, mas mantido para compatibilidade) */}
                {(window as any).aistudio && (
                    <button
                        onClick={handleGoogleConnect}
                        className="mt-6 text-gray-500 hover:text-white text-xs flex items-center justify-center w-full gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Tentar conexão automática
                    </button>
                )}
            </div>
        </div>
    );
};

export default ApiKeySetup;
