
import React from 'react';
import type { Game } from '../services/siteContentService';

const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>;

interface GamePlayerModalProps {
    game: Game;
    onClose: () => void;
}

const GamePlayerModal: React.FC<GamePlayerModalProps> = ({ game, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/90 z-[60] flex flex-col items-center justify-center p-4 animate-fadeIn">
             <header className="w-full max-w-7xl flex justify-between items-center pb-3">
                <h2 className="text-2xl font-bold text-yellow-400">{game.name}</h2>
                 <button onClick={onClose} className="p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors" aria-label="Fechar jogo">
                    <CloseIcon />
                </button>
            </header>
            <div className="w-full max-w-7xl aspect-video bg-gray-800 rounded-lg overflow-hidden shadow-2xl">
                <iframe
                    src={game.gameUrl}
                    title={game.name}
                    className="w-full h-full border-0"
                    allow="fullscreen"
                    sandbox="allow-scripts allow-same-origin"
                ></iframe>
            </div>
        </div>
    );
};

export default GamePlayerModal;
