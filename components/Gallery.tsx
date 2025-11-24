/**
 * Author: José Divino Prado
 */

import React from 'react';
import { SitePost } from '../services/siteContentService';

const MoreHorizIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
    </svg>
);

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const UsersIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 inline-block" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
    </svg>
);

const BrokenMediaIcon = () => (
    <div className="w-24 h-24 bg-gray-600 rounded-full flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    </div>
);

interface PostProps {
  post: SitePost;
}

const Post: React.FC<PostProps> = ({ post }) => {
  const handleButtonClick = (featureName: string) => {
    alert(`Funcionalidade "${featureName}" em desenvolvimento.`);
  };
  
  return (
    <div 
      className="bg-gray-800/80 backdrop-blur-sm shadow-2xl mt-4 rounded-lg border border-gray-700/50"
    >
       <div className="p-4">
        <div className="flex items-center justify-between">
          <div onClick={() => handleButtonClick(`Ver Perfil de ${post.author}`)} className="flex items-center space-x-3 cursor-pointer">
            <div className="w-10 h-10">
               <img src={post.authorImage} alt={`Profile of ${post.author}`} className="rounded-full" />
            </div>
            <div>
              <p className="font-bold">{post.author}</p>
              <p className="text-xs text-gray-400">{post.timestamp} · <UsersIcon /></p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-gray-400">
            <button onClick={() => handleButtonClick('Mais Opções')} className="hover:bg-gray-700 rounded-full p-1"><MoreHorizIcon /></button>
            <button onClick={() => handleButtonClick('Ocultar Postagem')} className="hover:bg-gray-700 rounded-full p-1"><CloseIcon /></button>
          </div>
        </div>
      </div>
       {post.text && <p className="px-4 pb-2">{post.text}</p>}
      
      {post.postImage ? (
        <div className="w-full bg-black rounded-b-lg overflow-hidden">
          {post.postType === 'video' ? (
            <video
              src={post.postImage}
              controls
              loop
              muted
              playsInline
              className="w-full h-full max-h-[70vh] object-contain"
            />
          ) : (
            <img
              src={post.postImage}
              alt={post.altText}
              className="w-full h-auto object-cover"
            />
          )}
        </div>
      ) : (
        <div className="w-full bg-gray-700 aspect-[16/10] flex items-center justify-center rounded-b-lg">
            <BrokenMediaIcon />
        </div>
      )}
    </div>
  );
};

interface GalleryProps {
    content: SitePost[];
}

const Gallery: React.FC<GalleryProps> = ({ content }) => {
    return (
        <div className="px-2 pb-20">
            {content.map((post, index) => (
                <Post key={index} post={post} />
            ))}
        </div>
    );
};


export default Gallery;