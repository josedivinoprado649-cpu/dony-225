import React, { useState, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
// FIX: The 'Client' type was not exported from App.tsx. It is now defined in and imported from types.ts.
import type { Client } from '../types';

// Icons
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" /></svg>;
const MinusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M18 12H6" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>;
const AssistantIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-12v4m-2-2h4m6 4a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;


interface ClientPanelProps {
    clients: Client[];
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    onBackToAdmin: () => void;
    onClientAdded: () => void;
}

const ClientPanel: React.FC<ClientPanelProps> = ({ clients, setClients, onBackToAdmin, onClientAdded }) => {
    const [isNotifying, setIsNotifying] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newClientName, setNewClientName] = useState('');
    const [newClientPhone, setNewClientPhone] = useState('');
    const [newClientEmail, setNewClientEmail] = useState('');
    const [newClientUsername, setNewClientUsername] = useState('');
    const [newClientPassword, setNewClientPassword] = useState('');
    
    // State for delete confirmation
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

    const isAlertPeriod = new Date().getDate() >= 28;
    const VIP_PURCHASE_GOAL = 4;

    const clientStats = useMemo(() => {
        if (clients.length === 0) {
            return {
                totalVips: 0,
                averagePurchases: 0,
                topClient: null,
                purchaseTiers: {
                    beginner: 0,
                    engaged: 0,
                    loyal: 0,
                }
            };
        }

        const totalPurchases = clients.reduce((acc, client) => acc + client.purchases, 0);
        const topClient = [...clients].sort((a, b) => b.purchases - a.purchases)[0];

        const purchaseTiers = clients.reduce((tiers, client) => {
            if (client.purchases <= 1) tiers.beginner++;
            else if (client.purchases <= 3) tiers.engaged++;
            else tiers.loyal++;
            return tiers;
        }, { beginner: 0, engaged: 0, loyal: 0 });


        return {
            totalVips: clients.length,
            averagePurchases: parseFloat((totalPurchases / clients.length).toFixed(1)),
            topClient,
            purchaseTiers
        };
    }, [clients]);

    const handlePurchaseChange = (clientId: number, delta: number) => {
        setClients(prevClients => 
            prevClients.map(client => {
                if (client.id === clientId) {
                    const newCount = client.purchases + delta;
                    return { ...client, purchases: Math.max(0, newCount) };
                }
                return client;
            })
        );
    };
    
    const handleAddClient = () => {
        if (newClientName.trim() && newClientPhone.trim() && newClientUsername.trim() && newClientPassword.trim()) {
            const newClient: Client = {
                id: clients.length > 0 ? Math.max(...clients.map(c => c.id)) + 1 : 1,
                name: newClientName.trim(),
                phone: newClientPhone.replace(/\D/g, ''), // Remove non-digits
                email: newClientEmail.trim() || undefined,
                purchases: 0,
                username: newClientUsername.trim(),
                password: newClientPassword.trim(),
            };
            setClients([...clients, newClient]);
            onClientAdded(); // Notify App component that a new client was added
            setIsAddModalOpen(false);
            setNewClientName('');
            setNewClientPhone('');
            setNewClientEmail('');
            setNewClientUsername('');
            setNewClientPassword('');
        }
    };

    // Opens the delete confirmation modal
    const openDeleteModal = (client: Client) => {
        setClientToDelete(client);
        setIsDeleteModalOpen(true);
    };

    // Closes the delete confirmation modal
    const closeDeleteModal = () => {
        setClientToDelete(null);
        setIsDeleteModalOpen(false);
    };

    // Performs the actual deletion
    const confirmRemoveClient = () => {
        if (clientToDelete) {
            setClients(clients.filter(client => client.id !== clientToDelete.id));
            closeDeleteModal();
        }
    };

    const handleNotify = async (client: Client) => {
        setSelectedClient(client);
        setShowNotificationModal(true);
        setIsNotifying(true);
        setNotificationMessage('');

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `Você é Code Assistente, assistente da Dony Burguers. Crie uma mensagem amigável e curta para o WhatsApp do cliente VIP "${client.name}". Ele fez ${client.purchases} compras este mês e precisa de ${VIP_PURCHASE_GOAL} para se manter VIP. Incentive-o a fazer mais uma compra para não perder os benefícios exclusivos, como promoções e a roleta de prêmios. Seja persuasiva e simpática.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            
            setNotificationMessage(response.text);
        } catch (error) {
            console.error("Error generating notification:", error);
            let errorMessage = "Desculpe, não consegui gerar la mensagem. Tente novamente.";
            if (error instanceof Error) {
                const lowerCaseError = error.message.toLowerCase();
                if (lowerCaseError.includes('quota')) {
                    errorMessage = "A cota da API foi excedida. Não foi possível gerar a notificação.";
                } else if (lowerCaseError.includes('permission denied') || lowerCaseError.includes('api key not valid')) {
                    errorMessage = "Falha ao gerar notificação devido a um problema na chave da API. Verifique as configurações.";
                }
            }
            setNotificationMessage(errorMessage);
        } finally {
            setIsNotifying(false);
        }
    };
    
    const closeNotificationModal = () => {
        setShowNotificationModal(false);
        setSelectedClient(null);
    }

    const ProgressBar: React.FC<{ value: number; max: number }> = ({ value, max }) => {
        const percentage = Math.min((value / max) * 100, 100);
        let color = 'bg-blue-500';
        if (percentage >= 100) color = 'bg-green-500';
        else if (percentage > 50) color = 'bg-yellow-500';

        return (
            <div className="w-full bg-gray-600 rounded-full h-5 relative overflow-hidden border border-gray-500/50">
                <div 
                    className={`h-full rounded-full transition-all duration-500 ${color}`}
                    style={{ width: `${percentage}%` }}
                ></div>
                <span className="absolute inset-0 text-center text-xs font-bold text-white flex items-center justify-center" style={{textShadow: '0 1px 2px rgba(0,0,0,0.5)'}}>
                    {value} / {max}
                </span>
            </div>
        );
    };


    return (
        <div className="min-h-screen bg-gray-800 text-white p-4 sm:p-8">
            <header className="mb-10 flex items-center justify-between">
                <div className="flex items-center">
                    <button onClick={onBackToAdmin} className="text-yellow-500 hover:text-yellow-400 p-2 rounded-full transition-colors mr-4" aria-label="Voltar ao painel de controle">
                        <BackIcon />
                    </button>
                    <div>
                        <h1 className="font-heading text-4xl sm:text-5xl text-yellow-500">Painel de Clientes VIP</h1>
                        <p className="text-gray-400 mt-1">Gerencie a fidelidade dos seus melhores clientes.</p>
                    </div>
                </div>
                <button onClick={() => setIsAddModalOpen(true)} className="font-heading bg-yellow-500 text-gray-900 px-5 py-2 rounded-full hover:bg-yellow-400 transition-colors text-sm flex items-center space-x-2 active:scale-95">
                    <PlusIcon />
                    <span>Adicionar Cliente</span>
                </button>
            </header>

            <section className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-700">
                    <p className="text-gray-400 text-sm">Total de Clientes VIP</p>
                    <p className="text-3xl font-bold text-yellow-500">{clientStats.totalVips}</p>
                </div>
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-700">
                    <p className="text-gray-400 text-sm">Média de Compras/Mês</p>
                    <p className="text-3xl font-bold text-yellow-500">{clientStats.averagePurchases}</p>
                </div>
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-700">
                    <p className="text-gray-400 text-sm">Top Cliente do Mês</p>
                    <p className="text-3xl font-bold text-yellow-500 truncate">{clientStats.topClient?.name || 'N/A'}</p>
                </div>
            </section>

            <section className="bg-gray-900 p-6 rounded-lg border border-gray-700 mb-10">
                <h3 className="font-heading text-2xl text-white mb-4">Distribuição de Compras</h3>
                <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-4">
                        <span className="w-28 text-gray-400">Iniciante (0-1)</span>
                        <div className="flex-1 bg-gray-700 rounded-full h-5 relative">
                            <div className="bg-blue-500 h-5 rounded-full text-center text-white font-bold" style={{width: `${(clientStats.purchaseTiers.beginner / clients.length) * 100}%`}}></div>
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">{clientStats.purchaseTiers.beginner}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="w-28 text-gray-400">Engajado (2-3)</span>
                        <div className="flex-1 bg-gray-700 rounded-full h-5 relative">
                            <div className="bg-yellow-500 h-5 rounded-full text-center text-black font-bold" style={{width: `${(clientStats.purchaseTiers.engaged / clients.length) * 100}%`}}></div>
                             <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-900">{clientStats.purchaseTiers.engaged}</span>
                        </div>
                    </div>
                     <div className="flex items-center gap-4">
                        <span className="w-28 text-gray-400">VIP Fiel (4+)</span>
                        <div className="flex-1 bg-gray-700 rounded-full h-5 relative">
                            <div className="bg-green-500 h-5 rounded-full text-center text-white font-bold" style={{width: `${(clientStats.purchaseTiers.loyal / clients.length) * 100}%`}}></div>
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">{clientStats.purchaseTiers.loyal}</span>
                        </div>
                    </div>
                </div>
            </section>


            <div className="bg-gray-900/50 backdrop-blur-sm rounded-lg border border-gray-700 overflow-x-auto">
                <table className="w-full text-left min-w-[1000px]">
                    <thead className="bg-gray-800/70">
                        <tr>
                            <th className="p-4 font-semibold text-yellow-500">Cliente</th>
                            <th className="p-4 font-semibold text-yellow-500">Usuário</th>
                            <th className="p-4 font-semibold text-yellow-500">Celular</th>
                            <th className="p-4 font-semibold text-center text-yellow-500">Compras</th>
                            <th className="p-4 font-semibold text-center text-yellow-500 w-48">Progresso VIP</th>
                            <th className="p-4 font-semibold text-center text-yellow-500">Ações</th>
                            <th className="p-4 font-semibold text-center text-yellow-500"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {clients.map((client) => {
                            const needsAttention = isAlertPeriod && client.purchases < VIP_PURCHASE_GOAL;
                            return (
                                <tr key={client.id} className={`border-t border-gray-700 transition-colors ${needsAttention ? 'bg-red-900/30 hover:bg-red-900/40' : 'hover:bg-gray-800/50'}`}>
                                    <td className={`p-4 font-bold ${needsAttention ? 'text-red-400' : 'text-white'}`}>{client.name}</td>
                                    <td className="p-4 text-gray-300">{client.username}</td>
                                    <td className="p-4 text-gray-300">{client.phone}</td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center space-x-3">
                                            <button onClick={() => handlePurchaseChange(client.id, -1)} className="bg-gray-700 p-1 rounded-full hover:bg-gray-600 transition-colors active:scale-95"><MinusIcon /></button>
                                            <span className="text-lg font-bold w-8 text-center text-gray-100">{client.purchases}</span>
                                            <button onClick={() => handlePurchaseChange(client.id, 1)} className="bg-gray-700 p-1 rounded-full hover:bg-gray-600 transition-colors active:scale-95"><PlusIcon /></button>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <ProgressBar value={client.purchases} max={VIP_PURCHASE_GOAL} />
                                    </td>
                                    <td className="p-4 text-center">
                                        {needsAttention && (
                                            <button 
                                                onClick={() => handleNotify(client)}
                                                className="font-heading bg-yellow-500 text-gray-900 px-4 py-2 rounded-full hover:bg-yellow-400 text-xs flex items-center justify-center mx-auto active:scale-95"
                                            >
                                                <AssistantIcon /> Notificar
                                            </button>
                                        )}
                                    </td>
                                     <td className="p-4 text-center">
                                        <button onClick={() => openDeleteModal(client)} className="text-red-500 hover:text-red-400 p-2 rounded-full transition-colors active:scale-95" aria-label={`Remover ${client.name}`}>
                                            <DeleteIcon />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Add Client Modal */}
            {isAddModalOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg p-6 border border-gray-700 relative animate-fadeIn">
                        <h3 className="font-heading text-2xl text-yellow-500 mb-6">Adicionar Novo Cliente VIP</h3>
                        <button onClick={() => setIsAddModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
                            <CloseIcon />
                        </button>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Nome Completo</label>
                                <input type="text" value={newClientName} onChange={(e) => setNewClientName(e.target.value)} placeholder="Ex: João Silva" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Celular (com DDD)</label>
                                <input type="tel" value={newClientPhone} onChange={(e) => setNewClientPhone(e.target.value)} placeholder="Ex: 5585999999999" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Email (Opcional)</label>
                                <input type="email" value={newClientEmail} onChange={(e) => setNewClientEmail(e.target.value)} placeholder="Ex: joao.silva@example.com" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Usuário</label>
                                <input type="text" value={newClientUsername} onChange={(e) => setNewClientUsername(e.target.value)} placeholder="Ex: joaosilva" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Senha</label>
                                <input type="password" value={newClientPassword} onChange={(e) => setNewClientPassword(e.target.value)} placeholder="********" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                            </div>
                        </div>
                        <div className="mt-8 flex justify-end space-x-4">
                             <button onClick={() => setIsAddModalOpen(false)} className="font-heading bg-gray-600 text-white px-6 py-2 rounded-full hover:bg-gray-500 transition-colors active:scale-95">
                                Cancelar
                            </button>
                            <button onClick={handleAddClient} className="font-heading bg-yellow-500 text-gray-900 px-6 py-2 rounded-full hover:bg-yellow-400 transition-colors active:scale-95">
                                Salvar Cliente
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Notification Modal */}
            {showNotificationModal && selectedClient && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg p-6 border border-gray-700 relative animate-fadeIn">
                        <h3 className="font-heading text-2xl text-yellow-500 mb-4">Notificar {selectedClient.name}</h3>
                        <button onClick={closeNotificationModal} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
                            <CloseIcon />
                        </button>
                        
                        <div className="bg-gray-900 p-4 rounded-md min-h-[150px]">
                            {isNotifying ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="flex items-center space-x-1 text-yellow-400">
                                      <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0s]"></span>
                                      <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                      <span className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:0.4s]"></span>
                                      <span className="ml-2">Code Assistente está escrevendo...</span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-200 whitespace-pre-wrap">{notificationMessage}</p>
                            )}
                        </div>

                        {!isNotifying && notificationMessage && (
                            <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
                                <button 
                                    onClick={() => navigator.clipboard.writeText(notificationMessage)}
                                    className="font-heading bg-blue-600 text-white px-5 py-2 rounded-full hover:bg-blue-500 transition-colors text-center active:scale-95"
                                >
                                    Copiar Mensagem
                                </button>
                                <a 
                                    href={`https://wa.me/${selectedClient.phone}?text=${encodeURIComponent(notificationMessage)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-heading bg-green-500 text-white px-5 py-2 rounded-full hover:bg-green-400 transition-colors text-center active:scale-95"
                                >
                                    Enviar no WhatsApp
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {isDeleteModalOpen && clientToDelete && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-md p-6 border border-gray-700 relative animate-fadeIn">
                        <h3 className="font-heading text-2xl text-red-500 mb-4">Confirmar Exclusão</h3>
                        <p className="text-gray-300 mb-8">
                            Você realmente deseja excluir o cliente <strong>{clientToDelete.name}</strong>? Esta ação não pode ser desfeita.
                        </p>
                        <div className="flex justify-end space-x-4">
                             <button onClick={closeDeleteModal} className="font-heading bg-gray-600 text-white px-6 py-2 rounded-full hover:bg-gray-500 transition-colors active:scale-95">
                                Não, Cancelar
                            </button>
                            <button onClick={confirmRemoveClient} className="font-heading bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-500 transition-colors active:scale-95">
                                Sim, Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientPanel;