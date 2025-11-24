
import React, { useState } from 'react';
import { OrderStatus } from '../services/deliveryService';

const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" /></svg>;
const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

interface DeliveryNotesPanelProps {
    orders: OrderStatus[];
    onBackToAdmin: () => void;
    onAddOrderUpdate: (orderId: string, update: string) => void;
    onUpdateStatus: (orderId: string, status: OrderStatus['status']) => void;
    onDeleteOrder: (orderId: string) => void;
}

const DeliveryNotesPanel: React.FC<DeliveryNotesPanelProps> = ({ orders, onBackToAdmin, onAddOrderUpdate, onUpdateStatus, onDeleteOrder }) => {
    const [notes, setNotes] = useState<{ [key: string]: string }>({});

    const handleNoteChange = (orderId: string, text: string) => {
        setNotes(prev => ({ ...prev, [orderId]: text }));
    };

    const handleSendNote = (orderId: string) => {
        const noteToSend = notes[orderId];
        if (noteToSend && noteToSend.trim()) {
            onAddOrderUpdate(orderId, noteToSend.trim());
            handleNoteChange(orderId, ''); // Clear input after sending
        }
    };

    const handleSendOk = (orderId: string) => {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;
    
        let okMessage = '';
        switch(order.status) {
            case 'queue':
                okMessage = "Seu pedido foi confirmado e já está na fila de preparo!";
                break;
            case 'preparing':
                okMessage = "Já estamos preparando seu pedido com muito carinho! 👨‍🍳";
                break;
            case 'delivering':
                okMessage = "Seu pedido saiu para entrega! Fique de olho. 👀";
                break;
            default:
                okMessage = "Seu pedido foi atualizado.";
        }
    
        onAddOrderUpdate(orderId, okMessage);
    };

    const getStatusInfo = (status: OrderStatus['status']) => {
        switch(status) {
            case 'queue': return { text: 'Na Fila', color: 'bg-green-500' };
            case 'preparing': return { text: 'Preparando', color: 'bg-yellow-500' };
            case 'delivering': return { text: 'A Caminho', color: 'bg-blue-500' };
            case 'delivered': return { text: 'Entregue', color: 'bg-purple-500' };
            default: return { text: 'Desconhecido', color: 'bg-gray-500' };
        }
    };

    const activeOrders = orders.filter(order => order.status !== 'delivered');

    return (
        <div className="min-h-screen bg-gray-800 text-white p-4 sm:p-8 animate-fadeIn">
            <header className="mb-10 flex items-center">
                <button onClick={onBackToAdmin} className="text-yellow-500 hover:text-yellow-400 p-2 rounded-full transition-colors mr-4" aria-label="Voltar ao painel de controle">
                    <BackIcon />
                </button>
                <div>
                    <h1 className="font-heading text-4xl sm:text-5xl text-yellow-500">Notas de Entrega</h1>
                    <p className="text-gray-400 mt-1">Envie atualizações para os clientes.</p>
                </div>
            </header>

            <div className="space-y-6">
                {activeOrders.length > 0 ? (
                    activeOrders.map(order => (
                        <div key={order.id} className="bg-gray-900/50 backdrop-blur-sm p-4 rounded-lg border border-gray-700">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-gray-700 pb-3 mb-3">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-xl text-yellow-400">{order.id} - {order.customerName}</h3>
                                        <button 
                                            onClick={() => onDeleteOrder(order.id)}
                                            className="text-red-500 hover:text-red-400 p-1.5 rounded-full hover:bg-red-900/30 transition-colors"
                                            title="Excluir Pedido"
                                        >
                                            <TrashIcon />
                                        </button>
                                    </div>
                                    <p className="text-sm text-gray-400 sm:ml-2">{order.items.join(', ')}</p>
                                </div>
                                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${getStatusInfo(order.status).color} mt-2 sm:mt-0 w-fit`}>
                                    {getStatusInfo(order.status).text}
                                </span>
                            </div>

                            <div className="mt-4">
                                <label className="text-sm font-semibold text-gray-300 mb-2 block">Mudar Status para:</label>
                                <div className="flex flex-wrap justify-start items-center gap-2">
                                    <button onClick={() => onUpdateStatus(order.id, 'queue')} disabled={order.status === 'queue'} className="text-xs font-semibold bg-green-500/80 text-white px-3 py-1 rounded-full hover:bg-green-500 disabled:bg-gray-600 disabled:opacity-50 transition-colors">Na Fila</button>
                                    <button onClick={() => onUpdateStatus(order.id, 'preparing')} disabled={order.status === 'preparing'} className="text-xs font-semibold bg-yellow-500/80 text-black px-3 py-1 rounded-full hover:bg-yellow-500 disabled:bg-gray-600 disabled:opacity-50 transition-colors">Preparando</button>
                                    <button onClick={() => onUpdateStatus(order.id, 'delivering')} disabled={order.status === 'delivering'} className="text-xs font-semibold bg-blue-500/80 text-white px-3 py-1 rounded-full hover:bg-blue-500 disabled:bg-gray-600 disabled:opacity-50 transition-colors">A Caminho</button>
                                    <button onClick={() => onUpdateStatus(order.id, 'delivered')} disabled={order.status === 'delivered'} className="text-xs font-semibold bg-purple-500/80 text-white px-3 py-1 rounded-full hover:bg-purple-500 disabled:bg-gray-600 disabled:opacity-50 transition-colors">Entregue</button>
                                </div>
                            </div>
                            
                            <div className="mt-4 pt-4 border-t border-gray-700">
                                <label htmlFor={`note-${order.id}`} className="text-sm font-semibold text-gray-300 mb-2 block">Enviar atualização personalizada:</label>
                                <div className="flex gap-3 items-center">
                                    <input
                                        id={`note-${order.id}`}
                                        type="text"
                                        value={notes[order.id] || ''}
                                        onChange={(e) => handleNoteChange(order.id, e.target.value)}
                                        placeholder="Ex: Seu pedido já saiu para entrega!"
                                        className="flex-1 bg-gray-700 border border-gray-600 rounded-full py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                    />
                                    <button
                                        onClick={() => handleSendNote(order.id)}
                                        disabled={!notes[order.id] || !notes[order.id]?.trim()}
                                        className="text-yellow-500 hover:text-yellow-400 disabled:text-gray-500 transition-colors p-2 rounded-full active:scale-95"
                                        aria-label="Enviar nota"
                                    >
                                        <SendIcon />
                                    </button>
                                     <button
                                        onClick={() => handleSendOk(order.id)}
                                        className="font-semibold bg-green-600 text-white px-4 py-2 rounded-full hover:bg-green-500 transition-colors text-sm active:scale-95 whitespace-nowrap"
                                    >
                                        Ok 👍
                                    </button>
                                </div>
                            </div>

                            {order.updates && order.updates.length > 0 && (
                                <div className="mt-4 border-t border-gray-700 pt-3">
                                    <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Atualizações Enviadas</h4>
                                    <ul className="space-y-1 text-sm text-gray-300">
                                        {order.updates.map((update, index) => (
                                            <li key={index}>- {update}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                        </div>
                    ))
                ) : (
                    <div className="text-center py-10 bg-gray-900/50 rounded-lg">
                        <p className="text-gray-400">Nenhum pedido ativo no momento.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeliveryNotesPanel;
