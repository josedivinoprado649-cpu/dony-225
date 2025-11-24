
import React from 'react';
import { MenuItem } from '../services/siteContentService';

// Icons
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const WhatsAppIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.269.655 4.388 1.919 6.223l-1.288 4.725 4.885-1.284z"></path>
    </svg>
);

// Extended interface for Cart Items including internal logic
export interface CartItem extends MenuItem {
    cartId: number; // Unique ID for the item in the cart (to allow duplicates with different notes)
    observation: string;
}

interface CartModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: CartItem[];
    onRemoveItem: (cartId: number) => void;
    onUpdateObservation: (cartId: number, observation: string) => void;
    onClearCart: () => void;
}

const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose, items, onRemoveItem, onUpdateObservation, onClearCart }) => {
    if (!isOpen) return null;

    const total = items.reduce((sum, item) => sum + item.price, 0);

    const handleFinalizeOrder = () => {
        if (items.length === 0) return;

        let message = "*Olá! Gostaria de fazer um pedido pelo App Dony Burguer's:*\n\n";
        
        items.forEach((item, index) => {
            message += `${index + 1}. *${item.name}* - R$ ${item.price.toFixed(2)}\n`;
            if (item.observation.trim()) {
                message += `   📝 _Obs: ${item.observation.trim()}_\n`;
            }
            message += "\n";
        });

        message += `*Total: R$ ${total.toFixed(2)}*\n\n`;
        message += "Aguardo confirmação!";

        // Replace with the actual restaurant number
        const phoneNumber = "5585992165620"; 
        const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        
        window.open(url, '_blank');
        // Optional: Clear cart after sending? 
        // onClearCart(); 
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-50 flex justify-end animate-fadeIn">
            <div className="w-full max-w-md bg-gray-900 h-full shadow-2xl flex flex-col border-l border-gray-800 transform transition-transform duration-300">
                
                {/* Header */}
                <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900">
                    <h2 className="text-xl font-bold text-yellow-500 flex items-center">
                        <span className="mr-2">🛒</span> Seu Carrinho
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors">
                        <CloseIcon />
                    </button>
                </div>

                {/* Items List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <p>Seu carrinho está vazio.</p>
                            <button onClick={onClose} className="text-yellow-500 hover:underline">
                                Voltar para o cardápio
                            </button>
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.cartId} className="bg-gray-800 rounded-lg p-3 border border-gray-700">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center space-x-3">
                                        <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-md object-cover bg-gray-700" />
                                        <div>
                                            <h3 className="font-bold text-gray-200 text-sm">{item.name}</h3>
                                            <p className="text-yellow-500 font-bold text-sm">R$ {item.price.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => onRemoveItem(item.cartId)}
                                        className="text-red-400 hover:text-red-300 p-1.5 hover:bg-gray-700 rounded-md transition-colors"
                                    >
                                        <TrashIcon />
                                    </button>
                                </div>
                                <div>
                                    <input
                                        type="text"
                                        placeholder="Alguma observação? Ex: Sem verdura"
                                        value={item.observation}
                                        onChange={(e) => onUpdateObservation(item.cartId, e.target.value)}
                                        className="w-full bg-gray-900 border border-gray-700 rounded-md px-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-yellow-500 transition-colors"
                                    />
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="p-4 bg-gray-800 border-t border-gray-700 space-y-4">
                        <div className="flex justify-between items-center text-lg font-bold text-white">
                            <span>Total:</span>
                            <span className="text-yellow-400">R$ {total.toFixed(2)}</span>
                        </div>
                        <button
                            onClick={handleFinalizeOrder}
                            className="w-full bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold py-3.5 rounded-full flex items-center justify-center transition-colors active:scale-95 shadow-lg"
                        >
                            <WhatsAppIcon />
                            Finalizar Pedido no WhatsApp
                        </button>
                        <button 
                            onClick={onClearCart}
                            className="w-full text-xs text-red-400 hover:text-red-300 hover:underline text-center"
                        >
                            Esvaziar carrinho
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartModal;
