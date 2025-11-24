
import React from 'react';
import { MenuItem } from '../services/siteContentService';

const AddIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

interface FoodMenuProps {
    items: MenuItem[];
    onAddToCart: (item: MenuItem) => void;
}

const FoodMenu: React.FC<FoodMenuProps> = ({ items, onAddToCart }) => {
    if (!items || items.length === 0) return null;

    return (
        <div id="cardapio" className="px-4 py-4 border-b border-gray-800/50">
            <style>{`
                @keyframes heartbeat {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.08); }
                    100% { transform: scale(1); }
                }
            `}</style>
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-xl text-yellow-500 tracking-wide border-l-4 border-yellow-500 pl-3">CARDÁPIO</h2>
            </div>
            
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) => (
                    <div key={item.id} className="bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700/50 flex transition-transform hover:scale-[1.02]">
                        <div className="w-28 h-28 flex-shrink-0 bg-gray-700 relative overflow-hidden">
                            <img 
                                src={item.imageUrl || 'https://via.placeholder.com/150?text=Burguer'} 
                                alt={item.name} 
                                className="w-full h-full object-cover"
                                loading="lazy"
                                style={{
                                    animation: 'heartbeat 1.5s infinite ease-in-out',
                                    animationDelay: `${index * 0.2}s` // Cria o efeito cascata de cima para baixo
                                }}
                            />
                        </div>
                        <div className="p-3 flex flex-col justify-between flex-grow">
                            <div>
                                <h3 className="font-bold text-white text-base leading-tight">{item.name}</h3>
                                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.description}</p>
                            </div>
                            <div className="flex items-end justify-between mt-2">
                                <span className="text-yellow-400 font-bold">R$ {item.price.toFixed(2)}</span>
                                <button 
                                    onClick={() => onAddToCart(item)}
                                    className="bg-yellow-500 hover:bg-yellow-400 text-gray-900 p-1.5 rounded-full transition-colors active:scale-95 shadow-md"
                                    aria-label={`Adicionar ${item.name} ao carrinho`}
                                >
                                    <AddIcon />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
             <div className="mt-4 text-center">
                 <p className="text-xs text-gray-500 italic">Toque no microfone para fazer seu pedido 🎤</p>
            </div>
        </div>
    );
};

export default FoodMenu;
