/**
 * Author: José Divino Prado
 */

import React, { useState, useEffect, useRef } from 'react';
import type { Client } from '../types';
import { useStoredState } from '../hooks/useStoredState';

// Import services and components for admin panels
import { dashboardService, DashboardStats, SaleRecord } from '../services/dashboardService';
import { deliveryService, OrderStatus, OrderStatusValue } from '../services/deliveryService';
import { SiteContent, NotificationItem } from '../services/siteContentService';
import ClientPanel from './ClientPanel';
import ReportsPanel from './ReportsPanel';
import SiteEditor from './SiteEditor';
import DeliveryNotesPanel from './DeliveryNotesPanel';
import MenuEditor from './MenuEditor';
import GamesEditor from './GamesEditor';
import BannerEditor from './BannerEditor';
import SalesReportPanel from './SalesReportPanel';

// Icons
const ClientsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.084-1.28-.24-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.084-1.28.24-1.857m10.48-9.474c0 1.037-.84 1.875-1.875 1.875S13.75 11.037 13.75 10s.84-1.875 1.875-1.875 1.875.838 1.875 1.875zm-4.375 0c0 1.037-.84 1.875-1.875 1.875S7.625 11.037 7.625 10s.84-1.875 1.875-1.875 1.875.838 1.875 1.875z" /></svg>;
const ReportsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const SiteEditorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const DeliveryNotesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M13 17H6v-6h7V4H4v13H2.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M13 17l5-4V4H4" /><path strokeLinecap="round" strokeLinejoin="round" d="M18 9l-4 4h4v4" /></svg>;
const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
const MenuEditorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
const GamesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="currentColor" viewBox="0 0 24 24">
        <path d="M16.5,9L13.5,12L16.5,15H22V9M9,16.5V22H15V16.5L12,13.5M7.5,9H2V15H7.5L10.5,12M9,7.5V2H15V7.5L12,10.5L9,7.5Z" />
    </svg>
);
const BannerIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);
const SalesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);
const InviteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
    </svg>
);
const GithubIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
);
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);
const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
    </svg>
);
const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.269.655 4.388 1.919 6.223l-1.288 4.725 4.885-1.284z"></path>
  </svg>
);


interface AdminDashboardProps {
    onLogout: () => void;
    clients: Client[];
    setClients: React.Dispatch<React.SetStateAction<Client[]>>;
    siteContent: SiteContent;
    setSiteContent: React.Dispatch<React.SetStateAction<SiteContent>>;
    roulettePrizes: string[];
    setRoulettePrizes: React.Dispatch<React.SetStateAction<string[]>>;
    orders: OrderStatus[];
    setOrders: React.Dispatch<React.SetStateAction<OrderStatus[]>>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = (props) => {
    const [panel, setPanel] = useState<'main' | 'clients' | 'reports' | 'siteEditor' | 'deliveryNotes' | 'menuEditor' | 'gamesEditor' | 'bannerEditor' | 'salesReport'>('main');
    const [showConfigModal, setShowConfigModal] = useState(false);
    const [githubRepoUrl, setGithubRepoUrl] = useState('');
    const [generatedCommand, setGeneratedCommand] = useState('');
    const [currentUrl, setCurrentUrl] = useState('');
    const [linkType, setLinkType] = useState<'admin' | 'client'>('client');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const url = window.location.href.split('?')[0].replace(/\/$/, '');
            setCurrentUrl(url);
        }
    }, []);

    // Load data specific to admin panels
    const [dashboardStats, setDashboardStats] = useStoredState<DashboardStats>('donyburguers-dashboard-stats', dashboardService.loadStats());
    const [salesRecords, setSalesRecords] = useStoredState<SaleRecord[]>('donyburguers-sales-records', []);
    
    const [sheetData, setSheetData] = useStoredState<string[][]>('donyburguers-sheet-data', [
        ['Produto', 'Quantidade', 'Observações'],
        ['kikao', '100', ''],
        ['X-Salada', '80', ''],
        ['pastel', '120', ''],
        ['Ref. 1L', '50', ''],
        ['Ref. 250ml', '75', ''],
    ]);

    const handleClientAdded = () => {
        setDashboardStats(prev => ({ ...prev, newClientsToday: prev.newClientsToday + 1 }));
    };

    const statusMap: Record<OrderStatusValue, string> = {
        'queue': 'Na Fila',
        'preparing': 'Preparando',
        'delivering': 'Saiu para Entrega',
        'delivered': 'Entregue'
    };

    const createNotification = (text: string) => {
        const newNotification: NotificationItem = {
            id: Date.now(),
            text: text,
            timestamp: 'Agora',
            read: false,
        };
        props.setSiteContent(prev => ({ ...prev, notifications: [newNotification, ...prev.notifications] }));
    };

    const recordSale = (order: OrderStatus) => {
        let orderTotal = 0;
        const items = order.items || [];
        
        items.forEach(orderItemStr => {
            const menuItem = props.siteContent.menuItems.find(m => 
                orderItemStr.toLowerCase().includes(m.name.toLowerCase())
            );
            if (menuItem) {
                const match = orderItemStr.match(/^(\d+)x/i);
                const quantity = match ? parseInt(match[1]) : 1;
                orderTotal += menuItem.price * quantity;
            }
        });

        const newSale: SaleRecord = {
            id: Date.now().toString(),
            orderId: order.id,
            customerName: order.customerName,
            items: order.items,
            total: orderTotal,
            date: new Date().toISOString(),
            timestamp: Date.now()
        };

        setSalesRecords(prev => [...prev, newSale]);
        
        setDashboardStats(prev => ({
            ...prev,
            ordersToday: prev.ordersToday + 1,
            revenueToday: prev.revenueToday + orderTotal,
            averageTicket: (prev.revenueToday + orderTotal) / (prev.ordersToday + 1)
        }));
    };

    const handleUpdateOrderStatus = (orderId: string, status: OrderStatusValue) => {
        const order = props.orders.find(o => o.id === orderId);
        if (order && order.status !== 'delivered' && status === 'delivered') {
             recordSale(order);
        }

        const updatedOrders = deliveryService.updateOrderStatus(orderId, status);
        props.setOrders(updatedOrders);

        const statusLabel = statusMap[status];
        createNotification(`Atualização do Pedido ${orderId}: Novo status - ${statusLabel} 🛵`);
    };

    const handleAddOrderUpdate = (orderId: string, update: string) => {
       const updatedOrders = deliveryService.addOrderUpdate(orderId, update);
       props.setOrders(updatedOrders);

       createNotification(`Nova mensagem sobre o Pedido ${orderId}: "${update}"`);
    };

    const handleDeleteOrder = (orderId: string) => {
        if (window.confirm(`Tem certeza que deseja excluir o pedido ${orderId}?`)) {
            const updatedOrders = deliveryService.deleteOrder(orderId);
            props.setOrders(updatedOrders);
        }
    };
    
    const handleInviteVip = async () => {
        const inviteUrl = `${currentUrl}?invite=true`;
        const message = `👑 *Convite Oficial Dony Burguer's*\n\nVocê foi selecionado para acessar nossa Área VIP Exclusiva!\n\nToque no link para entrar e fazer seu pedido:\n${inviteUrl}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Convite VIP Dony Burguer\'s',
                    text: message,
                    url: inviteUrl
                });
            } catch (err) {
                console.log('Compartilhamento cancelado');
            }
        } else {
            try {
                await navigator.clipboard.writeText(message);
                alert('Mensagem e Link copiados! Abra o WhatsApp do cliente e cole.');
            } catch (err) {
                prompt('Copie o link abaixo e mande para o cliente:', inviteUrl);
            }
        }
    };

    const handleShareLink = () => {
        const urlToShare = linkType === 'client' ? `${currentUrl}?invite=true` : currentUrl;
        const message = `🍔 *Dony Burguer's Online*\n\nFaça seu pedido agora pelo nosso App:\n${urlToShare}`;
        
        if (navigator.share) {
             navigator.share({
                title: 'Dony Burguers',
                text: message,
                url: urlToShare
            }).catch(console.error);
        } else {
             const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
             window.open(whatsappUrl, '_blank');
        }
    }

    const generateGithubCommands = (e: React.FormEvent) => {
        e.preventDefault();
        if (!githubRepoUrl) return;

        const commands = `
git init
git add .
git commit -m "Publicar Criar 2025"
git branch -M main
git remote remove origin
git remote add origin ${githubRepoUrl}
git push -u origin main --force
        `.trim();
        
        setGeneratedCommand(commands);
    };


    if (panel === 'clients') {
        return <ClientPanel clients={props.clients} setClients={props.setClients} onBackToAdmin={() => setPanel('main')} onClientAdded={handleClientAdded} />;
    }
    if (panel === 'reports') {
        return <ReportsPanel sheetData={sheetData} setSheetData={setSheetData} onBackToAdmin={() => setPanel('main')} />;
    }
    if (panel === 'siteEditor') {
        return <SiteEditor siteContent={props.siteContent} onContentUpdate={props.setSiteContent} onBackToAdmin={() => setPanel('main')} roulettePrizes={props.roulettePrizes} setRoulettePrizes={props.setRoulettePrizes} />;
    }
    if (panel === 'menuEditor') {
        return <MenuEditor siteContent={props.siteContent} onContentUpdate={props.setSiteContent} onBackToAdmin={() => setPanel('main')} />;
    }
    if (panel === 'deliveryNotes') {
        return <DeliveryNotesPanel orders={props.orders} onBackToAdmin={() => setPanel('main')} onAddOrderUpdate={handleAddOrderUpdate} onUpdateStatus={handleUpdateOrderStatus} onDeleteOrder={handleDeleteOrder} />;
    }
    if (panel === 'gamesEditor') {
        return <GamesEditor siteContent={props.siteContent} onContentUpdate={props.setSiteContent} onBackToAdmin={() => setPanel('main')} />;
    }
    if (panel === 'bannerEditor') {
        return <BannerEditor siteContent={props.siteContent} onContentUpdate={props.setSiteContent} onBackToAdmin={() => setPanel('main')} />;
    }
    if (panel === 'salesReport') {
        return <SalesReportPanel sales={salesRecords} onBackToAdmin={() => setPanel('main')} onClearHistory={() => setSalesRecords([])} logoUrl={props.siteContent.logoUrl} />;
    }


    // Main Dashboard View
    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
            <header className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-3xl sm:text-4xl text-yellow-500">Painel de Controle</h1>
                    <p className="text-gray-400 mt-1 text-sm">Author: José Divino Prado.</p>
                </div>
                <button onClick={props.onLogout} className="font-heading bg-gray-600 text-white px-4 py-2 rounded-full hover:bg-gray-500 transition-colors text-xs flex items-center space-x-2 active:scale-95 self-end">
                    <LogoutIcon />
                    <span>Sair</span>
                </button>
            </header>

            {/* SEÇÃO DE LINKS INTELIGENTE */}
            <section className="mb-8 bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-lg">
                <div className="flex gap-4 border-b border-gray-700 pb-2 mb-4 overflow-x-auto">
                    <button onClick={() => setLinkType('client')} className={`text-sm font-bold pb-1 px-2 whitespace-nowrap transition-colors ${linkType === 'client' ? 'text-yellow-500 border-b-2 border-yellow-500' : 'text-gray-400 hover:text-gray-200'}`}>
                        Link para Clientes (Seguro)
                    </button>
                    <button onClick={() => setLinkType('admin')} className={`text-sm font-bold pb-1 px-2 whitespace-nowrap transition-colors ${linkType === 'admin' ? 'text-yellow-500 border-b-2 border-yellow-500' : 'text-gray-400 hover:text-gray-200'}`}>
                        Link Administrativo
                    </button>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                    <div className="flex-grow bg-black/30 rounded p-3 text-white font-mono text-sm break-all border border-gray-600 flex items-center">
                        {linkType === 'client' ? `${currentUrl}?invite=true` : currentUrl}
                    </div>
                    <div className="flex gap-2 shrink-0">
                        <button 
                            onClick={() => {
                                navigator.clipboard.writeText(linkType === 'client' ? `${currentUrl}?invite=true` : currentUrl);
                                alert('Link copiado!');
                            }}
                            className="bg-white text-gray-900 px-4 py-2 rounded font-bold hover:bg-gray-200 text-sm flex items-center gap-2"
                        >
                            <CopyIcon /> Copiar
                        </button>
                        <button 
                            onClick={handleShareLink}
                            className="bg-green-500 text-white px-4 py-2 rounded font-bold hover:bg-green-400 text-sm flex items-center gap-2"
                        >
                            <WhatsAppIcon /> Enviar
                        </button>
                    </div>
                </div>
                <p className="text-gray-400 text-xs mt-2 bg-gray-900/50 p-2 rounded inline-block">
                    {linkType === 'client' 
                        ? "🔒 Este link oculta o botão de acesso administrativo. Use este para enviar aos seus clientes." 
                        : "🔓 Este link mostra o botão de acesso administrativo. Use apenas para você e seus gerentes."}
                </p>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <p className="text-gray-400 text-sm">Pedidos Hoje</p>
                    <p className="text-3xl font-bold text-yellow-400">{dashboardStats.ordersToday}</p>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <p className="text-gray-400 text-sm">Receita Hoje</p>
                    <p className="text-3xl font-bold text-yellow-400">R$ {dashboardStats.revenueToday.toFixed(2)}</p>
                </div>
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <p className="text-gray-400 text-sm">Novos Clientes VIP</p>
                    <p className="text-3xl font-bold text-yellow-400">{dashboardStats.newClientsToday}</p>
                </div>
                 <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <p className="text-gray-400 text-sm">Ticket Médio</p>
                    <p className="text-3xl font-bold text-yellow-400">R$ {dashboardStats.averageTicket.toFixed(2)}</p>
                </div>
            </section>
            
            <section>
                <h2 className="font-heading text-3xl text-white mb-6">Ferramentas</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    
                    {/* Botão GitHub (DESTAQUE) */}
                    <button onClick={() => setShowConfigModal(true)} className="bg-gray-800 text-white p-6 rounded-lg border-2 border-gray-600 hover:scale-105 transition-all flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden group">
                        <GithubIcon />
                        <span className="font-bold text-xl mt-2">Publicar GitHub</span>
                        <span className="text-xs text-gray-300 mt-1">Colocar Online</span>
                    </button>

                    <button onClick={handleInviteVip} className="bg-gradient-to-br from-yellow-500 to-yellow-700 text-white p-6 rounded-lg border-2 border-yellow-400 hover:scale-105 transition-all flex flex-col items-center justify-center text-center shadow-lg shadow-yellow-900/50">
                        <InviteIcon />
                        <span className="font-bold text-xl">Convidar VIP</span>
                        <span className="text-xs text-black font-semibold mt-1 bg-yellow-300 px-2 rounded-full">Link Automático</span>
                    </button>

                    <button onClick={() => setPanel('clients')} className="bg-blue-600/20 text-blue-300 p-6 rounded-lg border-2 border-blue-600/50 hover:bg-blue-600/40 hover:border-blue-500 transition-all flex flex-col items-center justify-center text-center">
                        <ClientsIcon />
                        <span className="font-bold text-xl">Gerenciar Clientes</span>
                    </button>
                     <button onClick={() => setPanel('deliveryNotes')} className="bg-yellow-600/20 text-yellow-300 p-6 rounded-lg border-2 border-yellow-600/50 hover:bg-yellow-600/40 hover:border-yellow-500 transition-all flex flex-col items-center justify-center text-center">
                        <DeliveryNotesIcon />
                        <span className="font-bold text-xl">Notas de Entrega</span>
                    </button>
                    <button onClick={() => setPanel('salesReport')} className="bg-green-600/20 text-green-300 p-6 rounded-lg border-2 border-green-600/50 hover:bg-green-600/40 hover:border-green-500 transition-all flex flex-col items-center justify-center text-center">
                        <SalesIcon />
                        <span className="font-bold text-xl">Relatório Vendas</span>
                    </button>
                    <button onClick={() => setPanel('reports')} className="bg-gray-600/20 text-gray-300 p-6 rounded-lg border-2 border-gray-600/50 hover:bg-gray-600/40 hover:border-gray-500 transition-all flex flex-col items-center justify-center text-center">
                        <ReportsIcon />
                        <span className="font-bold text-xl">Relatório Estoque</span>
                    </button>
                     <button onClick={() => setPanel('siteEditor')} className="bg-purple-600/20 text-purple-300 p-6 rounded-lg border-2 border-purple-600/50 hover:bg-purple-600/40 hover:border-purple-500 transition-all flex flex-col items-center justify-center text-center">
                        <SiteEditorIcon />
                        <span className="font-bold text-xl">Editor do Site</span>
                    </button>
                    <button onClick={() => setPanel('menuEditor')} className="bg-orange-600/20 text-orange-300 p-6 rounded-lg border-2 border-orange-600/50 hover:bg-orange-600/40 hover:border-orange-500 transition-all flex flex-col items-center justify-center text-center">
                        <MenuEditorIcon />
                        <span className="font-bold text-xl">Gerenciar Cardápio</span>
                    </button>
                    <button onClick={() => setPanel('gamesEditor')} className="bg-teal-600/20 text-teal-300 p-6 rounded-lg border-2 border-teal-600/50 hover:bg-teal-600/40 hover:border-teal-500 transition-all flex flex-col items-center justify-center text-center">
                        <GamesIcon />
                        <span className="font-bold text-xl">Salão de Jogos</span>
                    </button>
                    <button onClick={() => setPanel('bannerEditor')} className="bg-pink-600/20 text-pink-300 p-6 rounded-lg border-2 border-pink-600/50 hover:bg-pink-600/40 hover:border-pink-500 transition-all flex flex-col items-center justify-center text-center">
                        <BannerIcon />
                        <span className="font-bold text-xl">Gerenciar Banners</span>
                    </button>
                </div>
            </section>

             {/* Modal de Configuração do GitHub */}
             {showConfigModal && (
                <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-gray-900 rounded-lg shadow-2xl w-full max-w-2xl p-6 border border-gray-700 relative animate-fadeIn overflow-y-auto max-h-[90vh]">
                         <button onClick={() => setShowConfigModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10">
                            <CloseIcon />
                        </button>
                        
                        <div className="text-center mb-6">
                            <GithubIcon />
                            <h2 className="text-2xl font-bold text-white mt-2">Publicar no GitHub</h2>
                            <p className="text-gray-400 text-sm">Siga os passos abaixo para colocar seu site no ar.</p>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-black/50 p-4 rounded border border-gray-600">
                                <p className="text-yellow-400 font-bold mb-2">Passo 1: Crie o Repositório</p>
                                <p className="text-sm text-gray-300">
                                    Vá no site do GitHub, crie um novo repositório (público) e copie o link dele.
                                </p>
                            </div>

                            <form onSubmit={generateGithubCommands} className="space-y-3">
                                <label className="text-white font-bold">Passo 2: Cole o Link do Repositório Aqui</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={githubRepoUrl}
                                        onChange={(e) => setGithubRepoUrl(e.target.value)}
                                        placeholder="Ex: https://github.com/seu-nome/criar-2025.git"
                                        className="flex-1 bg-gray-800 border border-gray-600 rounded p-2 text-white focus:border-blue-500 focus:outline-none"
                                    />
                                    <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-bold">
                                        Gerar Comandos
                                    </button>
                                </div>
                            </form>

                            {generatedCommand && (
                                <div className="bg-gray-800 p-4 rounded border border-green-500/50 animate-fadeIn">
                                    <p className="text-green-400 font-bold mb-2">Passo 3: Copie e Cole no Terminal</p>
                                    <div className="relative">
                                        <pre className="bg-black text-green-500 p-4 rounded text-xs sm:text-sm overflow-x-auto font-mono">
                                            {generatedCommand}
                                        </pre>
                                        <button 
                                            onClick={() => {
                                                navigator.clipboard.writeText(generatedCommand);
                                                alert('Comandos copiados! Abra o terminal e cole.');
                                            }}
                                            className="absolute top-2 right-2 bg-white text-black text-xs font-bold px-2 py-1 rounded hover:bg-gray-200"
                                        >
                                            Copiar Tudo
                                        </button>
                                    </div>
                                    <div className="mt-4 bg-blue-900/30 p-3 rounded border border-blue-500/50">
                                        <p className="text-white font-bold text-sm mb-1">🚀 Passo Final (No site do GitHub):</p>
                                        <ul className="list-decimal list-inside text-xs text-gray-300 space-y-1">
                                            <li>Vá em <strong>Settings</strong> (Configurações) no seu repositório.</li>
                                            <li>Clique em <strong>Pages</strong> no menu lateral esquerdo.</li>
                                            <li>Em <strong>Source</strong>, mude de "Deploy from a branch" para <strong>GitHub Actions</strong>.</li>
                                            <li>Pronto! Aguarde uns 2 minutos e seu link aparecerá lá.</li>
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;