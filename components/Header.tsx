/**
 * Author: José Divino Prado
 */

import React, { useState, useEffect, useRef } from 'react';
import { SiteHeader, NotificationItem } from '../services/siteContentService';
import { MotorcycleIcon } from './icons';

// Main Icons
const PlusIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
);
const SearchIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
);
const TopBellIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);

// Tab Bar Icons
const HomeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
    </svg>
);
const PartnersIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
);
const GamepadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16.5,9L13.5,12L16.5,15H22V9M9,16.5V22H15V16.5L12,13.5M7.5,9H2V15H7.5L12,10.5L9,7.5Z" />
    </svg>
);
const ShoppingCartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const LogoutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

const NotificationBadge = ({ count }: { count: string | number }) => (
    <div className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-gray-900 animate-bounce">
        {count}
    </div>
);

// Som de notificação estilo "Glass/Tri-tone"
const NOTIFICATION_SOUND_URL = "https://assets.mixkit.co/sfx/preview/mixkit-software-interface-start-2574.mp3";

interface HeaderProps {
    content: SiteHeader;
    notifications: NotificationItem[];
    onNavigateToCreatePost: () => void;
    onNavigateToDeliveryTracker: () => void;
    onNavigateToPartners: () => void;
    onNavigateToGames: () => void;
    isLoggedIn: boolean;
    onLogout: () => void;
    cartCount?: number;
    onOpenCart?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
    content, 
    notifications, 
    onNavigateToCreatePost, 
    onNavigateToDeliveryTracker, 
    onNavigateToPartners, 
    onNavigateToGames, 
    isLoggedIn, 
    onLogout, 
    cartCount = 0,
    onOpenCart
}) => {
    const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
    const notifMenuRef = useRef<HTMLDivElement>(null);
    const prevNotifLengthRef = useRef(notifications.length);
    
    const unreadCount = notifications.filter(n => !n.read).length;
    
    // Efeito para tocar som quando uma nova notificação chega
    useEffect(() => {
        if (notifications.length > prevNotifLengthRef.current) {
            const audio = new Audio(NOTIFICATION_SOUND_URL);
            audio.volume = 0.6;
            audio.play().catch(error => console.error("Erro ao tocar som de notificação:", error));
        }
        prevNotifLengthRef.current = notifications.length;
    }, [notifications]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notifMenuRef.current && !notifMenuRef.current.contains(event.target as Node)) {
                setIsNotifMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="fixed top-0 left-0 w-full z-40 bg-gray-900/80 backdrop-blur-sm shadow-2xl h-24">
            <div className="h-12 flex items-center justify-between px-4">
                <h1 className="text-3xl font-extrabold text-yellow-500" style={{textShadow: '0 2px 4px rgba(0,0,0,0.5)'}}>{content.title}</h1>
                <div className="flex items-center space-x-2">
                    <button 
                        onClick={onNavigateToCreatePost}
                        className="p-2 rounded-full bg-gray-700 text-gray-200 hover:bg-gray-600 active:scale-95 transition-transform" 
                        aria-label="Nova Postagem"
                    >
                        <PlusIcon />
                    </button>
                    <button 
                        onClick={onNavigateToDeliveryTracker}
                        className="p-2 rounded-full bg-gray-700 text-gray-200 hover:bg-gray-600 active:scale-95 transition-transform" 
                        aria-label="Acompanhar Entrega"
                    >
                        <MotorcycleIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
            {/* Tab Bar at the bottom of the header */}
            <nav className="h-12 flex items-center justify-around px-2 border-t border-gray-700/50">
                <button onClick={() => {}} className="flex flex-col items-center text-yellow-500 py-1">
                    <HomeIcon />
                    <span className="text-xs font-semibold mt-1">Início</span>
                </button>
                <button onClick={onNavigateToPartners} className="flex flex-col items-center text-purple-500 hover:text-purple-400 py-1 transition-colors">
                    <PartnersIcon />
                    <span className="text-xs font-semibold mt-1">Parceiros</span>
                </button>
                <button onClick={onNavigateToGames} className="flex flex-col items-center text-green-500 hover:text-green-400 py-1 transition-colors">
                    <GamepadIcon />
                    <span className="text-xs font-semibold mt-1">Jogos</span>
                </button>
                 <button onClick={onOpenCart} className="relative flex flex-col items-center text-blue-500 hover:text-blue-400 py-1 transition-colors">
                    <div className="relative">
                        <ShoppingCartIcon />
                        {cartCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-gray-900 min-w-[18px] text-center">
                                {cartCount}
                            </span>
                        )}
                    </div>
                    <span className="text-xs font-semibold mt-1">Carrinho</span>
                </button>
                
                {/* Botão de Notificações movido para baixo */}
                <div className="relative" ref={notifMenuRef}>
                     <button 
                        onClick={() => setIsNotifMenuOpen(!isNotifMenuOpen)}
                        className="flex flex-col items-center text-pink-500 hover:text-pink-400 py-1 transition-colors"
                        aria-label="Notificações"
                    >
                        <div className="relative">
                            <TopBellIcon />
                            {unreadCount > 0 && <NotificationBadge count={unreadCount} />}
                        </div>
                        <span className="text-xs font-semibold mt-1">Avisos</span>
                    </button>
                    {isNotifMenuOpen && (
                        <div className="absolute bottom-14 -right-10 w-80 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 animate-fadeIn" style={{transformOrigin: 'bottom right'}}>
                            <div className="p-3 font-bold border-b border-gray-700 flex justify-between items-center">
                                <span>Notificações</span>
                                <button onClick={() => setIsNotifMenuOpen(false)} className="text-gray-400 hover:text-white">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>
                            {notifications.length > 0 ? (
                                <ul className="max-h-60 overflow-y-auto custom-scrollbar">
                                    {notifications.map((notif) => (
                                        <li key={notif.id} className={`p-3 border-b border-gray-700/50 hover:bg-gray-700 cursor-pointer ${notif.read ? 'opacity-60' : ''}`}>
                                            <p className="text-sm">{notif.text}</p>
                                            <p className="text-xs text-gray-400 mt-1">{notif.timestamp}</p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="p-4 text-sm text-gray-400">Nenhuma notificação nova.</p>
                            )}
                        </div>
                    )}
                </div>

                 {isLoggedIn ? (
                    <button onClick={onLogout} className="flex flex-col items-center text-blue-500 hover:text-blue-400 py-1 transition-colors">
                        <LogoutIcon />
                        <span className="text-xs font-semibold mt-1">Sair</span>
                    </button>
                ) : (
                    null
                )}
            </nav>
        </header>
    );
};

export default Header;