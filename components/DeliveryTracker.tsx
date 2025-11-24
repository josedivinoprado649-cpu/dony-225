import React, { useState, useEffect } from 'react';
import { deliveryService, OrderStatus } from '../services/deliveryService';

// Icons
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const SearchIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;

const StatusButton: React.FC<{ title: string; bgColor: string; textColor: string; isActive: boolean }> = ({ title, bgColor, textColor, isActive }) => {
    const activeClasses = `${bgColor} ${textColor} border-transparent shadow-lg`;
    const inactiveClasses = 'bg-gray-700 text-gray-500 border-gray-600';

    return (
        <div className={`flex-1 py-3 px-2 text-center rounded-lg font-bold text-sm border transition-all duration-500 transform ${isActive ? activeClasses + ' scale-105' : inactiveClasses}`}>
            {title}
        </div>
    );
};

interface DeliveryTrackerProps {
    onBack: () => void;
    initialOrderId?: string | null;
}

const DeliveryTracker: React.FC<DeliveryTrackerProps> = ({ onBack, initialOrderId }) => {
    const [orderIdInput, setOrderIdInput] = useState(initialOrderId || '');
    const [foundOrder, setFoundOrder] = useState<OrderStatus | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const performSearch = async (id: string) => {
        if (!id.trim()) return;

        setIsLoading(true);
        setError(null);
        setFoundOrder(null);
        
        const result = await deliveryService.getOrderStatus(id);

        if (result) {
            setFoundOrder(result);
        } else {
            setError('Pedido não encontrado. Verifique o número ou nome e tente novamente.');
        }

        setIsLoading(false);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        performSearch(orderIdInput);
    };

    useEffect(() => {
        if (initialOrderId) {
            performSearch(initialOrderId);
        }
    }, [initialOrderId]);

    useEffect(() => {
        // Only poll if there's an active order being tracked
        if (foundOrder && foundOrder.status !== 'delivered') {
            const pollInterval = setInterval(async () => {
                // Silently refresh the order data without showing a loading spinner
                const latestOrderData = await deliveryService.getOrderStatus(foundOrder.id);
                if (latestOrderData) {
                    // Update the state only if there's a change to prevent unnecessary re-renders
                    if (JSON.stringify(foundOrder) !== JSON.stringify(latestOrderData)) {
                       setFoundOrder(latestOrderData);
                    }
                }
            }, 5000); // Refresh every 5 seconds

            return () => clearInterval(pollInterval);
        }
    }, [foundOrder]);
    
    const getStatusIndex = (status: OrderStatus['status']) => {
        if (status === 'queue') return 0;
        if (status === 'preparing') return 1;
        if (status === 'delivering') return 2;
        if (status === 'delivered') return 3;
        return -1;
    };

    const currentStatusIndex = foundOrder ? getStatusIndex(foundOrder.status) : -1;

    return (
        <div className="fixed inset-0 bg-gray-900 z-50 p-4 overflow-y-auto animate-fadeIn">
            <div className="container mx-auto max-w-lg">
                <header className="mb-8 flex items-center">
                    <button onClick={onBack} className="text-yellow-500 hover:text-yellow-400 p-2 rounded-full transition-colors mr-4" aria-label="Voltar">
                        <BackIcon />
                    </button>
                    <div>
                        <h1 className="font-heading text-4xl text-yellow-500">Acompanhe seu Pedido</h1>
                        <p className="text-gray-400 mt-1">Veja o status do seu Dony Burguer's.</p>
                    </div>
                </header>

                <main className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <form onSubmit={handleSearch} className="flex gap-3 mb-8">
                        <input
                            type="text"
                            value={orderIdInput}
                            onChange={(e) => setOrderIdInput(e.target.value)}
                            placeholder="Nº do pedido ou seu nome"
                            className="flex-1 bg-gray-700 border border-gray-600 rounded-full py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="font-heading bg-yellow-500 text-gray-900 px-5 py-2 rounded-full hover:bg-yellow-400 transition-colors flex items-center gap-2 active:scale-95 disabled:bg-gray-600"
                        >
                            <SearchIcon />
                            <span>{isLoading ? '...' : 'Buscar'}</span>
                        </button>
                    </form>

                    {/* Status Display Area */}
                    <div className="mt-8 flex justify-between items-center w-full gap-2">
                        <StatusButton title="Na Fila" bgColor="bg-green-500" textColor="text-white" isActive={currentStatusIndex >= 0} />
                        <StatusButton title="Preparando" bgColor="bg-yellow-500" textColor="text-black" isActive={currentStatusIndex >= 1} />
                        <StatusButton title="A Caminho" bgColor="bg-blue-500" textColor="text-white" isActive={currentStatusIndex >= 2} />
                        <StatusButton title="Entregue" bgColor="bg-purple-500" textColor="text-white" isActive={currentStatusIndex >= 3} />
                    </div>

                    <div className="mt-8 min-h-[150px] flex items-center justify-center">
                        {isLoading && (
                             <div className="flex items-center space-x-1 text-yellow-400">
                               <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0s]"></span>
                               <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.2s]"></span>
                               <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.4s]"></span>
                               <span className="ml-2">Buscando pedido...</span>
                             </div>
                        )}
                        {error && <p className="text-red-400 text-center">{error}</p>}
                        
                        {!isLoading && !error && foundOrder && (
                            <div className="w-full text-center animate-fadeIn">
                                <h2 className="text-2xl font-bold">Pedido <span className="text-yellow-400">{foundOrder.id}</span></h2>
                                {foundOrder.status === 'delivered' ? (
                                    <p className="text-gray-300 mt-2 text-lg">
                                        Seu pedido foi <span className="font-bold text-white">entregue</span>! Bom apetite!
                                    </p>
                                ) : (
                                    <p className="text-gray-300 mt-2 text-lg">
                                        Chega em aproximadamente <span className="font-bold text-white">{foundOrder.eta} minutos</span>.
                                    </p>
                                )}
                                {foundOrder.updates && foundOrder.updates.length > 0 && (
                                    <div className="mt-8 text-left border-t border-gray-700 pt-6">
                                        <h3 className="font-semibold text-lg text-yellow-400 mb-3">Atualizações do Pedido:</h3>
                                        <ul className="space-y-3">
                                            {foundOrder.updates.map((update, index) => (
                                                <li key={index} className="text-gray-300 text-sm bg-gray-700/50 p-3 rounded-md animate-fadeIn" style={{ animationDelay: `${index * 100}ms` }}>
                                                    {update}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                         {!isLoading && !error && !foundOrder && (
                             <p className="text-gray-500 text-center">Clique no ícone de caminhão após fazer um pedido para rastreá-lo automaticamente, ou digite seu nome/número do pedido acima.</p>
                         )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DeliveryTracker;