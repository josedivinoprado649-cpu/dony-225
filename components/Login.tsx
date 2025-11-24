

import React, { useState } from 'react';
import { Logo } from './Logo';
import { authService } from '../services/auth';

interface LoginProps {
  onLoginSuccess: () => void;
  onBackToVipLogin: () => void;
  logoUrl: string;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onBackToVipLogin, logoUrl }) => {
  const [email, setEmail] = useState(() => localStorage.getItem('adminEmail') || '');
  const [password, setPassword] = useState(() => localStorage.getItem('adminPassword') || '');
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem('adminEmail'));
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await authService.loginAdmin({ email, password });

      if (rememberMe) {
        localStorage.setItem('adminEmail', email);
        localStorage.setItem('adminPassword', password);
      } else {
        localStorage.removeItem('adminEmail');
        localStorage.removeItem('adminPassword');
      }
      onLoginSuccess();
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
    <div className="fixed inset-0 bg-gray-900 flex justify-center items-start z-50 p-4 overflow-y-auto">
      <div className="w-full max-w-sm p-8 my-auto space-y-6 bg-black/50 backdrop-blur-md rounded-lg shadow-2xl border border-gray-700 animate-fadeIn">
        <div className="flex justify-center">
            <div className="w-28 h-28">
                <Logo src={logoUrl} />
            </div>
        </div>
        <h2 className="font-heading text-4xl text-center text-yellow-500" style={{textShadow: "0 2px 8px rgba(0,0,0,0.7)"}}>Área Restrita</h2>
        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:[box-shadow:0_0_15px_rgba(251,191,36,0.5),0_2px_5px_rgba(0,0,0,0.5)_inset] transition-all"
              placeholder="seu@email.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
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
              className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:[box-shadow:0_0_15px_rgba(251,191,36,0.5),0_2px_5px_rgba(0,0,0,0.5)_inset] transition-all"
              placeholder="********"
            />
          </div>
          <div className="flex items-center">
            <input
              id="remember-me-admin"
              name="remember-me-admin"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-500 rounded bg-gray-700"
            />
            <label htmlFor="remember-me-admin" className="ml-2 block text-sm text-gray-300">
              Lembrar-me
            </label>
          </div>
          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full font-heading bg-yellow-500 text-gray-900 text-xl px-8 py-3 rounded-full hover:bg-yellow-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/30 disabled:bg-gray-500 disabled:cursor-not-allowed active:scale-95"
            >
              {isLoading ? 'ENTRANDO...' : 'ENTRAR'}
            </button>
          </div>
        </form>
         <div className="text-center border-t border-gray-700 pt-5">
            <button
                onClick={onBackToVipLogin}
                className="text-sm text-gray-400 hover:text-yellow-500 transition-colors"
            >
                &larr; Voltar para Login VIP
            </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
