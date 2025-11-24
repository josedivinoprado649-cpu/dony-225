
import React from 'react';

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
);

interface WelcomeBannerProps {
  isVisible: boolean;
  onClose: () => void;
}

const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ isVisible, onClose }) => {
  return (
    <div
      className={`fixed top-0 left-0 w-full h-12 bg-gradient-to-r from-yellow-500 to-orange-500 text-gray-900 flex items-center justify-center text-center z-50 font-heading tracking-wider transition-all duration-500 ease-in-out ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}
      role="alert"
      aria-live="polite"
    >
      <p className="text-sm sm:text-base px-12">Bem vindo ao Dony burguer's, aqui sua experiência é completa. Gires grátis todo dia</p>
      <button
        onClick={onClose}
        className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-900 hover:bg-black/20 rounded-full p-1 transition-colors"
        aria-label="Fechar banner"
      >
        <CloseIcon />
      </button>
    </div>
  );
};

export default WelcomeBanner;
