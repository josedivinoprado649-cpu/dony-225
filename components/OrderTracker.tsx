
import React from 'react';
import { OrderStatus, OrderStatusValue } from '../services/deliveryService';

interface OrderTrackerProps {
    order: OrderStatus | null;
    onClose: () => void;
}

const statusMap: Record<OrderStatusValue, { index: number; label: string }> = {
    'queue': { index: 0, label: 'Pedido Recebido' },
    'preparing': { index: 1, label: 'Na Cozinha' },
    'delivering': { index: 2, label: 'Saiu para Entrega' },
    'delivered': { index: 3, label: 'Pedido Entregue' }
};

export const OrderTracker: React.FC<OrderTrackerProps> = ({ order, onClose }) => {
    if (!order) return null;

    const currentStatusInfo = statusMap[order.status];
    const currentStatusIndex = currentStatusInfo?.index ?? -1;
    const items = Object.values(statusMap).sort((a,b) => a.index - b.index);

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6 border border-gray-700 relative animate-fadeIn" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-yellow-400 mb-2">Pedido <span className="font-mono">{order.id}</span></h2>
                <p className="text-gray-400 mb-6">Acompanhe o status em tempo real.</p>

                <div className="space-y-6">
                    {items.map((item) => (
                        <div key={item.label} className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${item.index <= currentStatusIndex ? 'bg-yellow-500 border-yellow-500' : 'bg-gray-600 border-gray-500'}`}>
                                {item.index <= currentStatusIndex && (
                                    <svg className="w-5 h-5 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                )}
                            </div>
                            <div className={`ml-4 text-lg ${item.index <= currentStatusIndex ? 'text-white font-semibold' : 'text-gray-500'}`}>
                                {item.label}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-8 border-t border-gray-700 pt-4">
                    <h3 className="font-semibold text-gray-300">Itens:</h3>
                    <ul className="list-disc list-inside text-gray-400 mt-2">
                        {order.items.map((item, i) => (
                            <li key={i}>{item}</li>
                        ))}
                    </ul>
                </div>

                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white">&times;</button>
            </div>
        </div>
    );
};
