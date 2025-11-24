/**
 * Author: José Divino Prado
 */

import React, { useState, useEffect } from 'react';
import Feed from './Feed';
import VoiceAssistant from './VoiceAssistant';
import Login from './components/Login';
import VipLogin from './components/VipLogin';
import VipHome from './components/VipHome';
import AdminDashboard from './components/AdminDashboard';
import History from './components/History';
import Partners from './components/Partners';
import DeliveryTracker from './components/DeliveryTracker';
import StoryViewer from './components/StoryViewer';
import CreatePostModal from './components/CreatePostModal';
import CreateStoryModal from './components/CreateStoryModal';
import GamesRoom from './components/GamesRoom';
import GamePlayerModal from './components/GamePlayerModal';
import CartModal, { CartItem } from './components/CartModal';
import ApiKeySetup from './components/ApiKeySetup';
import { useStoredState } from './hooks/useStoredState';
import { siteContentService, SiteContent, SitePost, SiteStory, Game, MenuItem } from './services/siteContentService';
import { deliveryService, OrderStatus } from './services/deliveryService';
import type { Client } from './types';

// This is a simplified list of initial clients for demonstration if none are in localStorage.
const initialClients: Client[] = [
    { id: 1, name: 'José Divino', phone: '5585912345678', email: 'Josedivinopradodalapa@gmail.com', purchases: 5, username: 'Josedivinopradodalapa@gmail.com', password: '030620' },
    { id: 2, name: 'Ana VIP', phone: '5585987654321', email: 'ana@example.com', purchases: 2, username: 'ana', password: '456' },
];

type Page =
    | 'vipLogin'
    | 'adminLogin'
    | 'vipHome'
    | 'feed'
    | 'history'
    | 'partners'
    | 'deliveryTracker'
    | 'adminPanel'
    | 'voiceAssistant'
    | 'gamesRoom';

const App: React.FC = () => {
    const [page, setPage] = useState<Page>('vipLogin');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [clients, setClients] = useStoredState<Client[]>('donyburguers-clients', initialClients);
    const [siteContent, setSiteContent] = useStoredState<SiteContent>('donyburguers-site-content', siteContentService.loadContent());
    const [roulettePrizes, setRoulettePrizes] = useStoredState<string[]>(
        'donyburguers-roulette-prizes',
        ['10% de Desconto', 'Batata Frita Grátis', 'Milkshake em Dobro', 'Não foi dessa vez!', 'Um Hambúrguer Clássico', 'Tente Novamente Amanhã']
    );
    // Centralized order state using the unified OrderStatus type and storage key
    const [orders, setOrders] = useStoredState<OrderStatus[]>('donyburguers-delivery-orders', deliveryService.loadOrders());
    
    // Cart State
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);

    // AI Key State
    const [hasApiKey, setHasApiKey] = useState(false);
    const [isCheckingKey, setIsCheckingKey] = useState(true);


    // Modal States
    const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
    const [storyStartIndex, setStoryStartIndex] = useState(0);
    const [isCreatePostModalOpen, setIsCreatePostModalOpen] = useState(false);
    const [isCreateStoryModalOpen, setIsCreateStoryModalOpen] = useState(false);
    const [playingGame, setPlayingGame] = useState<Game | null>(null);

    useEffect(() => {
        const checkApiKey = async () => {
            // Verificar se existe uma chave válida no ambiente (injetada pelo vite.config.ts que olha localStorage primeiro)
            // A verificação simples de string não vazia e não contendo "undefined"
            const currentKey = process.env.API_KEY;
            
            if (currentKey && currentKey.length > 10 && !currentKey.includes('undefined')) {
                setHasApiKey(true);
            } else {
                // Fallback para integração nativa do editor se disponível
                const aiStudio = (window as any).aistudio;
                if (aiStudio && aiStudio.hasSelectedApiKey) {
                    const hasKey = await aiStudio.hasSelectedApiKey();
                    setHasApiKey(hasKey);
                } else {
                    setHasApiKey(false);
                }
            }
            setIsCheckingKey(false);
        };
        checkApiKey();
    }, []);

    useEffect(() => {
        // Control body scroll based on the current view to prevent scrolling in full-screen modals/pages
        if (page === 'voiceAssistant' || isStoryViewerOpen || isCreatePostModalOpen || isCreateStoryModalOpen || playingGame || isCartOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    }, [page, isStoryViewerOpen, isCreatePostModalOpen, isCreateStoryModalOpen, playingGame, isCartOpen]);

    const handleLoginSuccess = (isAdminLogin: boolean) => {
        setIsLoggedIn(true);
        setIsAdmin(isAdminLogin);
        setPage(isAdminLogin ? 'adminPanel' : 'feed');
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        setIsAdmin(false);
        setPage('vipLogin');
    };

    const handleStoryClick = (index: number) => {
        setStoryStartIndex(index);
        setIsStoryViewerOpen(true);
    };

    const handlePostSubmit = (postData: { text?: string; media?: { data: string; type: 'image' | 'video' } }) => {
        const newPost: SitePost = {
            author: "Dony Burguer's",
            authorImage: siteContent.status.profileImage,
            timestamp: 'Agora',
            text: postData.text,
            postImage: postData.media?.data || '',
            postType: postData.media?.type || 'image',
            altText: postData.text?.substring(0, 50) || 'Nova postagem',
            hasGame: false,
            likes: '0',
            comments: '0',
        };
        setSiteContent(prev => ({ ...prev, posts: [newPost, ...prev.posts] }));
        setIsCreatePostModalOpen(false);
    };

    const handleStorySubmit = () => {
        alert("Funcionalidade de postar story em desenvolvimento.");
        setIsCreateStoryModalOpen(false);
    };
    
    const handleCharacterAdd = () => {
         alert("Funcionalidade de adicionar personagem em desenvolvimento.");
    };
    
    const handleCharacterUpdate = () => {
        alert("Funcionalidade de atualizar personagem em desenvolvimento.");
    };

    // Cart Logic
    const handleAddToCart = (item: MenuItem) => {
        const newItem: CartItem = {
            ...item,
            cartId: Date.now(), // Simple unique ID for this instance in cart
            observation: ''
        };
        setCartItems(prev => [...prev, newItem]);
        // Optional: Open cart immediately or show toast? For now, just adding.
    };

    const handleRemoveFromCart = (cartId: number) => {
        setCartItems(prev => prev.filter(item => item.cartId !== cartId));
    };

    const handleUpdateCartObservation = (cartId: number, observation: string) => {
        setCartItems(prev => prev.map(item => 
            item.cartId === cartId ? { ...item, observation } : item
        ));
    };

    const handleClearCart = () => {
        setCartItems([]);
    };


    const renderPage = () => {
        switch (page) {
            case 'vipLogin':
                return <VipLogin clients={clients} onVipLoginSuccess={handleLoginSuccess} onNavigateToAdminLogin={() => setPage('adminLogin')} onNavigateToHistory={() => setPage('history')} logoUrl={siteContent.logoUrl} />;
            case 'adminLogin':
                return <Login onLoginSuccess={() => handleLoginSuccess(true)} onBackToVipLogin={() => setPage('vipLogin')} logoUrl={siteContent.logoUrl} />;
            case 'vipHome':
                return <VipHome onNavigateToMenu={() => setPage('feed')} roulettePrizes={roulettePrizes} onLogout={handleLogout} />;
            case 'feed':
                return (
                    <Feed 
                        onNavigateToVoice={() => setPage('voiceAssistant')} 
                        content={siteContent} 
                        isLoggedIn={isLoggedIn} 
                        isAdmin={isAdmin} 
                        onLogout={handleLogout} 
                        onNavigateToPartners={() => setPage('partners')} 
                        onNavigateToDeliveryTracker={() => setPage('deliveryTracker')} 
                        onNavigateToCreatePost={() => setIsCreatePostModalOpen(true)} 
                        onNavigateToCreateStory={() => setIsCreateStoryModalOpen(true)} 
                        onStoryClick={handleStoryClick} 
                        onNavigateToVipHome={() => setPage('vipHome')} 
                        onNavigateToGames={() => setPage('gamesRoom')}
                        cartCount={cartItems.length}
                        onAddToCart={handleAddToCart}
                        onOpenCart={() => setIsCartOpen(true)}
                    />
                );
            case 'voiceAssistant':
                return <VoiceAssistant onBackToFeed={() => setPage('feed')} orders={orders} setOrders={setOrders} siteContent={siteContent} />;
            case 'adminPanel':
                return <AdminDashboard onLogout={handleLogout} clients={clients} setClients={setClients} siteContent={siteContent} setSiteContent={setSiteContent} roulettePrizes={roulettePrizes} setRoulettePrizes={setRoulettePrizes} orders={orders} setOrders={setOrders} />;
            case 'history':
                return <History onBack={() => isLoggedIn ? setPage('feed') : setPage('vipLogin')} items={siteContent.historyGallery} />;
            case 'partners':
                return <Partners onBack={() => setPage('feed')} partners={siteContent.partners} />;
            case 'deliveryTracker':
                return <DeliveryTracker onBack={() => setPage('feed')} />;
            case 'gamesRoom':
                return <GamesRoom onBack={() => setPage('feed')} games={siteContent.games} onPlayGame={(game) => setPlayingGame(game)} />;
            default:
                return <VipLogin clients={clients} onVipLoginSuccess={handleLoginSuccess} onNavigateToAdminLogin={() => setPage('adminLogin')} onNavigateToHistory={() => setPage('history')} logoUrl={siteContent.logoUrl} />;
        }
    };

    if (isCheckingKey) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-gray-900 text-yellow-500">
                <div className="flex flex-col items-center">
                    <span className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mb-4"></span>
                    <p>Iniciando Sistema...</p>
                </div>
            </div>
        );
    }

    if (!hasApiKey) {
        return <ApiKeySetup onSuccess={() => setHasApiKey(true)} logoUrl={siteContent.logoUrl} />;
    }

    return (
        <>
            {renderPage()}

            {isStoryViewerOpen && (
                <StoryViewer
                    stories={siteContent.stories.filter(s => s.type === 'regular')}
                    startIndex={storyStartIndex}
                    onClose={() => setIsStoryViewerOpen(false)}
                />
            )}
            
            {isCreatePostModalOpen && (
                <CreatePostModal
                    onClose={() => setIsCreatePostModalOpen(false)}
                    onPostSubmit={handlePostSubmit}
                />
            )}
            
            {isCreateStoryModalOpen && (
                <CreateStoryModal
                    onClose={() => setIsCreateStoryModalOpen(false)}
                    onStorySubmit={handleStorySubmit}
                    characters={siteContent.stories.filter((s): s is SiteStory & { type: 'regular' } => s.type === 'regular')}
                    onCharacterAdd={handleCharacterAdd}
                    onCharacterUpdate={handleCharacterUpdate}
                />
            )}

            {playingGame && (
                <GamePlayerModal
                    game={playingGame}
                    onClose={() => setPlayingGame(null)}
                />
            )}

            <CartModal 
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                items={cartItems}
                onRemoveItem={handleRemoveFromCart}
                onUpdateObservation={handleUpdateCartObservation}
                onClearCart={handleClearCart}
            />
        </>
    );
};

export default App;