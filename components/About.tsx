
import React from 'react';
import { SiteStatus } from '../services/siteContentService';

const PhotoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
    </svg>
);

interface AboutProps {
    content: SiteStatus;
    onClick: () => void;
    isAdmin: boolean;
}

const About: React.FC<AboutProps> = ({ content, onClick, isAdmin }) => {
    const handleDisabledClick = () => {
        alert("A criação de postagens é uma funcionalidade disponível apenas para administradores.");
    };
    
    const effectiveClickHandler = isAdmin ? onClick : handleDisabledClick;

    return (
        <div 
            className="p-4 border-b border-gray-700/50 cursor-pointer"
            onClick={effectiveClickHandler}
        >
            <div className="flex items-center space-x-4">
                <div className="relative w-10 h-10">
                    <img src={content.profileImage} alt="Profile" className="rounded-full" />
                    <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 border-2 border-white"></span>
                </div>
                <div className="flex-1 text-gray-300 text-lg">
                    {content.placeholder}
                </div>
                <button onClick={(e) => {
                    e.stopPropagation();
                    effectiveClickHandler();
                }} className="flex flex-col items-center text-gray-400 font-semibold text-sm p-2 rounded-md">
                    <PhotoIcon />
                    <span>Foto</span>
                </button>
            </div>
        </div>
    );
};

export default About;
