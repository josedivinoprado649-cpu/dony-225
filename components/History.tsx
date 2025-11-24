
import React, { useState } from 'react';
import { HistoryItem } from '../services/siteContentService';

interface HistoryProps {
  onBack: () => void;
  items: HistoryItem[];
}

const HistoryGridItem: React.FC<{ item: HistoryItem; onClick: () => void }> = ({ item, onClick }) => (
    <div className="relative overflow-hidden group rounded-lg aspect-square cursor-pointer shadow-lg" onClick={onClick}>
        {item.type === 'image' ? (
            <img src={item.src} alt="Nossa história" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500" />
        ) : (
            <>
                <video muted loop playsInline src={item.src} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500 bg-black" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                </div>
            </>
        )}
        <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-40 transition-opacity duration-500"></div>
    </div>
);

const History: React.FC<HistoryProps> = ({ onBack, items }) => {
    const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
    const closeModal = () => setSelectedItem(null);

    return (
        <div className="fixed inset-0 bg-gray-900 z-50 p-4 overflow-y-auto">
            <div className="container mx-auto px-6 py-4 text-center text-white">
                <div className="flex justify-start mb-8">
                    <button
                        onClick={onBack}
                        className="font-heading bg-transparent border border-yellow-500 text-yellow-500 text-lg px-8 py-2 rounded-full hover:bg-yellow-500 hover:text-gray-900 transition-colors duration-300 active:scale-95"
                    >
                        &larr; Voltar
                    </button>
                </div>
                <h1 className="text-5xl lg:text-6xl font-heading text-yellow-500 mb-4">Nossa Luta</h1>
                <p className="text-gray-300 max-w-2xl mx-auto mb-12">
                  Cada imagem conta um pedaço da nossa jornada. Do sonho inicial à realidade de servir o melhor hambúrguer para você. Obrigado por fazer parte disso.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {items.map((item, index) => (
                        <HistoryGridItem key={index} item={item} onClick={() => setSelectedItem(item)} />
                    ))}
                </div>
            </div>

            {selectedItem && (
                <div 
                    className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4"
                    onClick={closeModal}
                >
                    <div className="relative max-w-4xl max-h-[90vh] w-auto animate-fadeIn" onClick={e => e.stopPropagation()}>
                        {selectedItem.type === 'image' ? (
                            <img src={selectedItem.src} alt="Visualização ampliada" className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" />
                        ) : (
                            <video src={selectedItem.src} controls autoPlay className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" />
                        )}
                        <button 
                            onClick={closeModal}
                            className="absolute -top-2 -right-2 md:top-2 md:right-2 bg-gray-800 text-white p-2 rounded-full hover:bg-gray-700 transition-colors"
                            aria-label="Fechar"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default History;
