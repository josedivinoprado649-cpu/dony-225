
import React from 'react';
import type { Game } from '../services/siteContentService';

const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const PlayIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>;

interface GamesRoomProps {
    onBack: () => void;
    games: Game[];
    onPlayGame: (game: Game) => void;
}

const GamesRoom: React.FC<GamesRoomProps> = ({ onBack, games, onPlayGame }) => {
    return (
        <div className="fixed inset-0 bg-gray-900 z-50 p-4 overflow-y-auto animate-fadeIn">
            <div className="container mx-auto max-w-4xl">
                <header className="mb-8 flex items-center">
                    <button onClick={onBack} className="text-yellow-500 hover:text-yellow-400 p-2 rounded-full transition-colors mr-4" aria-label="Voltar">
                        <BackIcon />
                    </button>
                    <div>
                        <h1 className="font-heading text-4xl text-yellow-500" style={{textShadow: '0 2px 4px rgba(251, 191, 36, 0.3)'}}>Salão de Jogos</h1>
                        <p className="text-gray-400 mt-1">Relaxe e divirta-se enquanto espera seu pedido!</p>
                    </div>
                </header>

                <main className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {games.map(game => (
                        <div key={game.id} onClick={() => onPlayGame(game)} className="relative aspect-square bg-gray-800 rounded-lg overflow-hidden shadow-lg group cursor-pointer border border-gray-700 hover:border-yellow-500 transition-all duration-300 transform hover:-translate-y-1">
                            <img src={game.thumbnailUrl} alt={game.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/70 transition-all duration-300 flex flex-col items-center justify-center p-2 text-center">
                                <div className="opacity-0 group-hover:opacity-100 transform group-hover:scale-100 scale-90 transition-all duration-300">
                                    <PlayIcon />
                                </div>
                                <h3 className="font-bold text-white text-lg mt-2 absolute bottom-4 left-4 right-4 transition-all duration-300 group-hover:bottom-12" style={{textShadow: '0 2px 5px rgba(0,0,0,0.8)'}}>{game.name}</h3>
                            </div>
                        </div>
                    ))}
                </main>
            </div>
        </div>
    );
};

export default GamesRoom;
