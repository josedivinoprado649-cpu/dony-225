
import React from 'react';
// FIX: Import OrderStatusValue from deliveryService instead of OrderStatus from types.
import type { OrderStatusValue } from '../services/deliveryService';

interface AdminPanelProps {
    lastOrderId: string;
    // FIX: The callback should expect a status value, not the whole OrderStatus object.
    onStatusChange: (newStatus: OrderStatusValue) => void;
}

// FIX: The statuses array was incorrectly typed and contained labels instead of values.
// This maps labels to the correct status values.
const statuses: { label: string, value: OrderStatusValue }[] = [
    { label: 'Na Fila', value: 'queue' },
    { label: 'Preparando', value: 'preparing' },
    { label: 'A Caminho', value: 'delivering' },
    { label: 'Entregue', value: 'delivered' },
];


export const AdminPanel: React.FC<AdminPanelProps> = ({ lastOrderId, onStatusChange }) => {
    return (
        <div className="mt-4 p-4 bg-gray-800/50 border border-gray-700 rounded-lg w-full max-w-4xl">
            <h2 className="text-sm font-bold text-yellow-400 mb-2">Painel do Admin (Simulação)</h2>
            <p className="text-xs text-gray-400 mb-3">Simule a atualização do pedido <span className="font-mono bg-gray-700 px-1 rounded">{lastOrderId}</span> para testar as atualizações por voz.</p>
            <div className="flex flex-wrap gap-2">
                {/* FIX: Iterate over the corrected statuses array and use the label for display and value for the callback. */}
                {statuses.map(status => (
                    <button
                        key={status.value}
                        onClick={() => onStatusChange(status.value)}
                        className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-500 transition-colors"
                    >
                        Mudar para "{status.label}"
                    </button>
                ))}
            </div>
        </div>
    );
};
