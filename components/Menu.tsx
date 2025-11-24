/**
 * Author: José Divino Prado
 */

import React from 'react';
import { SiteStory } from '../services/siteContentService';

const PlusIcon = () => (
    <svg className="w-6 h-6 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
);

interface MenuProps {
    content: SiteStory[];
    profileImage: string;
    onStoryClick: (index: number) => void;
    isAdmin: boolean;
    onCreateStory: () => void;
}

const Menu: React.FC<MenuProps> = ({ content, profileImage, onStoryClick, isAdmin, onCreateStory }) => {
    const handleCreateStoryClick = () => {
        if (isAdmin) {
            onCreateStory();
        } else {
            alert(`Funcionalidade "Criar Story" disponível apenas para administradores.`);
        }
    };

    const createStoryCard = content.find(s => s.type === 'create');
    const regularStories = content.filter(s => s.type !== 'create');

    return (
        <div className="p-4 pt-2">
            <div className="overflow-x-auto flex space-x-2.5 custom-scrollbar -mx-4 px-4 py-3">
                {/* Create Story Card */}
                {createStoryCard && (
                    <div onClick={handleCreateStoryClick} className="flex-shrink-0 w-28 rounded-lg overflow-hidden relative shadow-lg bg-gray-800 border border-gray-700 cursor-pointer hover:opacity-90 transition-opacity">
                       <div className="h-3/5 overflow-hidden">
                        <img src={profileImage} className="w-full h-full object-cover" alt="Sua foto de perfil"/>
                       </div>
                       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/4">
                           <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center border-4 border-gray-800">
                               <PlusIcon />
                           </div>
                       </div>
                       <div className="h-2/5 flex items-end justify-center pb-2">
                           <p className="text-xs font-semibold text-center text-gray-300" dangerouslySetInnerHTML={{ __html: createStoryCard.name.replace('\n', '<br/>') }}></p>
                       </div>
                    </div>
                )}


                {/* Map other stories */}
                {regularStories.map((story, index) => (
                    <div key={index} onClick={() => onStoryClick(index)} className="flex-shrink-0 w-28 h-48 rounded-lg overflow-hidden relative shadow-xl cursor-pointer hover:opacity-90 transition-opacity">
                        {story.notificationCount > 0 && <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-black/50 z-20">{story.notificationCount}</div>}
                        <img src={story.userImage} className="absolute top-2 left-2 w-9 h-9 rounded-full border-4 border-blue-500 z-10" alt={`Foto de perfil de ${story.name}`}/>
                        <img src={story.storyImage} className="w-full h-full object-cover" alt={`Story de ${story.name}`} />
                        <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-black/80 to-transparent"></div>
                        <p className="absolute bottom-2 left-2 text-white text-sm font-bold" style={{textShadow: '0 2px 5px rgba(0,0,0,0.8)'}}>{story.name}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Menu;