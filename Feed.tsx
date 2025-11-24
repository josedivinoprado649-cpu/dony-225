/**
 * Author: José Divino Prado
 */

import React from 'react';
import Header from './components/Header';
import About from './components/About';
import Menu from './components/Menu';
import FoodMenu from './components/FoodMenu';
import Gallery from './components/Gallery';
import FloatingRouletteButton from './components/FloatingRouletteButton';
import FeedBanner from './components/FeedBanner';
import { SiteContent, MenuItem } from './services/siteContentService';
import { MicIcon } from './components/icons';

const FloatingAttendantButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
    <button
        onClick={onClick}
        className="fixed bottom-6 right-6 bg-yellow-500 rounded-full p-4 shadow-lg hover:bg-yellow-400 transition-transform duration-300 z-40 hover:scale-110 animate-pulse"
        aria-label="Iniciar atendente por voz"
    >
        <MicIcon className="w-8 h-8 text-gray-900" />
    </button>
);

interface FeedProps {
    onNavigateToVoice: () => void;
    content: SiteContent;
    isLoggedIn: boolean;
    isAdmin: boolean;
    onLogout: () => void;
    onNavigateToPartners: () => void;
    onNavigateToDeliveryTracker: () => void;
    onNavigateToCreatePost: () => void;
    onNavigateToCreateStory: () => void;
    onStoryClick: (index: number) => void;
    onNavigateToVipHome: () => void;
    onNavigateToGames: () => void;
    cartCount: number;
    onAddToCart: (item: MenuItem) => void;
    onOpenCart: () => void;
}

const Feed: React.FC<FeedProps> = ({
    onNavigateToVoice,
    content,
    isLoggedIn,
    isAdmin,
    onLogout,
    onNavigateToPartners,
    onNavigateToDeliveryTracker,
    onNavigateToCreatePost,
    onNavigateToCreateStory,
    onStoryClick,
    onNavigateToVipHome,
    onNavigateToGames,
    cartCount,
    onAddToCart,
    onOpenCart
}) => {
    return (
        <div className="bg-gray-900 min-h-screen text-white" style={{ zoom: '83%' } as any}>
            <Header
                content={content.header}
                notifications={content.notifications}
                onNavigateToCreatePost={onNavigateToCreatePost}
                onNavigateToDeliveryTracker={onNavigateToDeliveryTracker}
                onNavigateToPartners={onNavigateToPartners}
                onNavigateToGames={onNavigateToGames}
                isLoggedIn={isLoggedIn}
                onLogout={onLogout}
                cartCount={cartCount}
                onOpenCart={onOpenCart}
            />
            <main className="pt-24 pb-4">
                {/* Banner Promocional no Topo do Feed */}
                <FeedBanner onClick={onNavigateToVipHome} content={content.feedBanner} />

                <About
                    content={content.status}
                    onClick={onNavigateToCreatePost}
                    isAdmin={isAdmin}
                />
                <Menu
                    content={content.stories}
                    profileImage={content.status.profileImage}
                    onStoryClick={onStoryClick}
                    isAdmin={isAdmin}
                    onCreateStory={onNavigateToCreateStory}
                />
                
                {/* Food Menu Section */}
                <FoodMenu items={content.menuItems} onAddToCart={onAddToCart} />

                <Gallery content={content.posts} />
            </main>
            
            {/* Conditional Floating Buttons */}
            {isLoggedIn && !isAdmin && <FloatingRouletteButton onClick={onNavigateToVipHome} />}
            <FloatingAttendantButton onClick={onNavigateToVoice} />
        </div>
    );
};
export default Feed;