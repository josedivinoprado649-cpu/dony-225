
import React, { useState, useEffect } from 'react';
// FIX: The 'Client' type was not exported from App.tsx. It is now defined in and imported from types.ts.
import type { Client } from '../types';
import { authService } from '../services/auth';
import { Logo } from './Logo';

interface VipLoginProps {
  clients: Client[];
  onVipLoginSuccess: (isAdmin: boolean) => void;
  onNavigateToAdminLogin: () => void;
  onNavigateToHistory: () => void;
  logoUrl: string;
}

const VipLogin: React.FC<VipLoginProps> = ({ clients, onVipLoginSuccess, onNavigateToAdminLogin, onNavigateToHistory, logoUrl }) => {
  const [loginId, setLoginId] = useState(() => localStorage.getItem('vipLoginId') || '');
  const [password, setPassword] = useState(() => localStorage.getItem('vipPassword') || '');
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem('vipLoginId'));
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInviteMode, setIsInviteMode] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  useEffect(() => {
    // Verifica se o usuário chegou através de um link de convite
    const params = new URLSearchParams(window.location.search);
    if (params.get('invite') === 'true') {
        setIsInviteMode(true);
    }
  }, []);

  const handleLogoClick = () => {
    if (isInviteMode) {
        setClickCount(prev => {
            const newCount = prev + 1;
            if (newCount >= 5) {
                // Secret Unlock: Show admin button if clicked 5 times
                setIsInviteMode(false);
                alert("Modo Admin Liberado!");
                return 0;
            }
            return newCount;
        });
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await authService.loginVip({ loginId, password, clients });
      
      if (rememberMe) {
        localStorage.setItem('vipLoginId', loginId);
        localStorage.setItem('vipPassword', password);
      } else {
        localStorage.removeItem('vipLoginId');
        localStorage.removeItem('vipPassword');
      }
      onVipLoginSuccess(result.isAdmin);

    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Ocorreu um erro desconhecido.');
      }
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="bg-black min-h-screen flex justify-center items-center p-4">
      <div className="w-full max-w-sm p-6 space-y-6 bg-[#1C1C1E] rounded-xl shadow-lg animate-fadeIn">
        <div className="flex justify-center cursor-pointer" onClick={handleLogoClick} title={isInviteMode ? "Toque 5x para liberar Admin" : ""}>
            <div className="w-28 h-28">
                <Logo src={logoUrl} />
            </div>
        </div>
        <div className="text-center">
            <h2 className="text-3xl font-bold text-yellow-500">Acesso VIP</h2>
            <p className="text-gray-400 mt-2 text-sm">Entre para ver suas vantagens exclusivas.</p>
        </div>
        <form className="space-y-4" onSubmit={handleLogin}>
          <div>
            <label htmlFor="loginId" className="block text-sm font-medium text-gray-300 mb-1">
              Usuário VIP
            </label>
            <input
              id="loginId"
              name="loginId"
              type="text"
              autoComplete="username"
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              className="w-full bg-[#2C2C2E] border-transparent rounded-lg py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              placeholder="Seu nome de usuário"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#2C2C2E] border-transparent rounded-lg py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              placeholder="********"
            />
          </div>
          <div className="flex items-center">
            <input
              id="remember-me-vip"
              name="remember-me-vip"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 text-yellow-500 bg-gray-700 border-gray-600 rounded-sm focus:ring-yellow-500"
            />
            <label htmlFor="remember-me-vip" className="ml-2 block text-sm text-gray-300">
              Lembrar-me
            </label>
          </div>
          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}
          <div className="space-y-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full font-semibold bg-yellow-500 text-black py-3 rounded-full hover:bg-yellow-400 transition-colors disabled:bg-gray-600"
            >
              {isLoading ? 'ENTRANDO...' : 'ENTRAR NA ÁREA VIP'}
            </button>
            <button
                type="button"
                onClick={onNavigateToHistory}
                className="w-full font-semibold border border-yellow-500 text-yellow-500 py-2 rounded-full hover:bg-yellow-500 hover:text-black transition-colors"
            >
                Nossa História
            </button>
          </div>
        </form>
        
        {/* Oculta o acesso administrativo se estiver em modo de convite */}
        {!isInviteMode && (
            <div className="text-center pt-2 animate-fadeIn">
                <button
                    onClick={onNavigateToAdminLogin}
                    className="text-sm text-gray-500 hover:text-yellow-500 transition-colors"
                >
                    Acesso do Administrador
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default VipLogin;