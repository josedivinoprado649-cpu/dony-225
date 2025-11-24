
import React, { useState } from 'react';
import { SiteContent, Game } from '../services/siteContentService';

// Icons
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;

interface GamesEditorProps {
    siteContent: SiteContent;
    onContentUpdate: (newContent: SiteContent) => void;
    onBackToAdmin: () => void;
}

const GamesEditor: React.FC<GamesEditorProps> = ({ siteContent, onContentUpdate, onBackToAdmin }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentGame, setCurrentGame] = useState<Game | null>(null);

    const openModal = (game: Game | null = null) => {
        setCurrentGame(game ? { ...game } : { id: 0, name: '', thumbnailUrl: '', gameUrl: '' });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentGame(null);
    };

    const handleSave = () => {
        if (!currentGame) return;

        let updatedGames;
        if (currentGame.id === 0) { // New game
            const newGame = { ...currentGame, id: Date.now() };
            updatedGames = [...siteContent.games, newGame];
        } else { // Existing game
            updatedGames = siteContent.games.map(game => game.id === currentGame.id ? currentGame : game);
        }
        onContentUpdate({ ...siteContent, games: updatedGames });
        closeModal();
    };

    const handleDelete = (id: number) => {
        const updatedGames = siteContent.games.filter(game => game.id !== id);
        onContentUpdate({ ...siteContent, games: updatedGames });
    };

    const handleFieldChange = (field: keyof Omit<Game, 'id'>, value: string) => {
        if (currentGame) {
            setCurrentGame({ ...currentGame, [field]: value });
        }
    };

    return (
        <div className="min-h-screen bg-gray-800 text-white p-4 sm:p-8">
            <header className="mb-10 flex items-center justify-between">
                <div className="flex items-center">
                    <button onClick={onBackToAdmin} className="text-teal-400 hover:text-teal-300 p-2 rounded-full transition-colors mr-4" aria-label="Voltar ao painel de controle">
                        <BackIcon />
                    </button>
                    <div>
                        <h1 className="font-heading text-4xl sm:text-5xl text-teal-400">Gerenciar Salão de Jogos</h1>
                        <p className="text-gray-400 mt-1">Adicione ou remova jogos da plataforma.</p>
                    </div>
                </div>
                <button onClick={() => openModal()} className="font-heading bg-teal-500 text-white px-5 py-2 rounded-full hover:bg-teal-400 transition-colors text-sm flex items-center space-x-2 active:scale-95">
                    <PlusIcon />
                    <span>Novo Jogo</span>
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {siteContent.games.map(game => (
                    <div key={game.id} className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden flex flex-col group">
                        <img src={game.thumbnailUrl || 'https://via.placeholder.com/400x300/1f2937/FBBF24?text=Sem+Imagem'} alt={game.name} className="w-full h-40 object-cover" />
                        <div className="p-4 flex flex-col flex-grow">
                            <h3 className="font-bold text-lg text-teal-400">{game.name}</h3>
                            <div className="flex justify-end items-center mt-4">
                                <div className="flex items-center gap-2">
                                     <button onClick={() => openModal(game)} className="p-2 bg-gray-700 rounded-full hover:bg-blue-600 transition-colors"><EditIcon /></button>
                                     <button onClick={() => handleDelete(game.id)} className="p-2 bg-gray-700 rounded-full hover:bg-red-600 transition-colors"><DeleteIcon /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && currentGame && (
                 <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg p-6 border border-gray-700 relative animate-fadeIn">
                        <h3 className="font-heading text-2xl text-teal-400 mb-6">{currentGame.id === 0 ? 'Adicionar Novo Jogo' : 'Editar Jogo'}</h3>
                        <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
                            <CloseIcon />
                        </button>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Nome do Jogo</label>
                                <input type="text" value={currentGame.name} onChange={(e) => handleFieldChange('name', e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">URL da Miniatura (Thumbnail)</label>
                                <input type="text" value={currentGame.thumbnailUrl} onChange={(e) => handleFieldChange('thumbnailUrl', e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">URL de Incorporação do Jogo (Embed)</label>
                                <input type="text" value={currentGame.gameUrl} onChange={(e) => handleFieldChange('gameUrl', e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                            </div>
                        </div>
                        <div className="mt-8 flex justify-end space-x-4">
                             <button onClick={closeModal} className="font-heading bg-gray-600 text-white px-6 py-2 rounded-full hover:bg-gray-500 transition-colors active:scale-95">
                                Cancelar
                            </button>
                            <button onClick={handleSave} className="font-heading bg-teal-500 text-white px-6 py-2 rounded-full hover:bg-teal-400 transition-colors active:scale-95">
                                Salvar
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default GamesEditor;
