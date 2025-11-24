
import React from 'react';

const RouletteWheelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v20" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2 12h20" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m18.364 5.636-12.728 12.728" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m5.636 5.636 12.728 12.728" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
);


interface FloatingRouletteButtonProps {
    onClick: () => void;
}

const FloatingRouletteButton: React.FC<FloatingRouletteButtonProps> = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            className="fixed bottom-5 left-5 z-40 flex items-center justify-center bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-full shadow-2xl hover:bg-yellow-400 transition-transform hover:scale-105 active:scale-100"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}
            aria-label="Acessar Roleta"
        >
            <RouletteWheelIcon />
            <span className="ml-2 font-heading tracking-wider">Roleta</span>
        </button>
    );
};

export default FloatingRouletteButton;
