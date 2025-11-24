
import React, { useState, useRef } from 'react';

// Icons
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);
const PhotoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
    </svg>
);
const VideoIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" viewBox="0 0 20 20" fill="currentColor">
        <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" />
    </svg>
);


interface CreatePostModalProps {
    onClose: () => void;
    onPostSubmit: (postData: { text?: string; media?: { data: string; type: 'image' | 'video' } }) => void;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({ onClose, onPostSubmit }) => {
    const [text, setText] = useState('');
    const [media, setMedia] = useState<{ data: string; type: 'image' | 'video' } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (reader.result) {
                    setMedia({
                        data: reader.result as string,
                        type: file.type.startsWith('video') ? 'video' : 'image',
                    });
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = () => {
        if (!text.trim() && !media) return; // Don't post if empty
        onPostSubmit({ text: text.trim(), media: media || undefined });
    };

    const isPostButtonDisabled = !text.trim() && !media;

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex justify-center items-start p-4 overflow-y-auto">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg my-auto relative border border-gray-700 animate-fadeIn">
                <header className="p-4 border-b border-gray-700 text-center relative">
                    <h2 className="text-xl font-bold text-gray-100">Criar Publicação</h2>
                    <button onClick={onClose} className="absolute top-1/2 -translate-y-1/2 right-3 bg-gray-600 rounded-full p-2 hover:bg-gray-500 transition-colors" aria-label="Fechar modal">
                        <CloseIcon />
                    </button>
                </header>
                
                <div className="p-4">
                    <div className="flex items-center space-x-3 mb-4">
                        <img src="https://i.ibb.co/x1bCDLp/dony-burgers-logo.png" alt="Dony Burguer's Logo" className="w-10 h-10 rounded-full" />
                        <div>
                            <p className="font-bold text-gray-100">Dony Burguer's</p>
                            <p className="text-xs text-gray-400">Publicando como a página</p>
                        </div>
                    </div>
                    
                    <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Seja bem-vindo ao Dony Burguer's"
                        className="w-full h-28 border-none text-lg bg-transparent text-gray-100 focus:ring-0 resize-none p-2 placeholder-gray-500"
                    />

                    {media && (
                        <div className="mt-4 relative max-h-60 overflow-hidden rounded-lg">
                            {media.type === 'image' ? (
                                <img src={media.data} alt="Preview" className="w-full h-full object-contain" />
                            ) : (
                                <video src={media.data} controls className="w-full h-full object-contain bg-black" />
                            )}
                            <button onClick={() => setMedia(null)} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70 transition-colors" aria-label="Remover mídia">
                                <CloseIcon />
                            </button>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-700">
                    <div className="flex justify-between items-center">
                         <div className="flex items-center space-x-2">
                             <p className="text-sm font-semibold text-gray-300">Adicionar à sua publicação:</p>
                         </div>
                        <input
                            type="file"
                            accept="image/*,video/*"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <button 
                            onClick={() => fileInputRef.current?.click()} 
                            className="p-2 rounded-full hover:bg-gray-700 transition-colors"
                            aria-label="Adicionar foto ou vídeo"
                        >
                            <div className="flex items-center">
                               <PhotoIcon />
                               <VideoIcon />
                            </div>
                        </button>
                    </div>
                </div>

                <div className="p-4">
                    <button 
                        onClick={handleSubmit}
                        disabled={isPostButtonDisabled}
                        className="w-full bg-yellow-500 text-gray-900 font-bold py-2 rounded-lg hover:bg-yellow-400 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed active:scale-95"
                    >
                        Publicar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreatePostModal;
