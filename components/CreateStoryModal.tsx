
import React, { useState, useRef, useEffect } from 'react';
import { SiteStory } from '../services/siteContentService';

// Icons
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);
const PhotoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
    </svg>
);
const PlusIcon = () => (
    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
);
const EditIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-900" viewBox="0 0 20 20" fill="currentColor">
        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
    </svg>
);


type PostableCharacter = Pick<SiteStory, 'name' | 'userImage'>;

interface CreateStoryModalProps {
    onClose: () => void;
    onStorySubmit: (data: { character: PostableCharacter; media: { data: string; type: 'image' | 'video' } }) => void;
    characters: SiteStory[];
    onCharacterAdd: () => void;
    onCharacterUpdate: (originalName: string, updatedData: Partial<PostableCharacter>) => void;
}

const CreateStoryModal: React.FC<CreateStoryModalProps> = ({ onClose, onStorySubmit, characters, onCharacterAdd, onCharacterUpdate }) => {
    const [media, setMedia] = useState<{ data: string; type: 'image' | 'video' } | null>(null);
    const [selectedCharacter, setSelectedCharacter] = useState<PostableCharacter | null>(characters[0] || null);
    const [editingName, setEditingName] = useState('');

    const storyMediaInputRef = useRef<HTMLInputElement>(null);
    const characterImageInputRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        if(selectedCharacter) {
            setEditingName(selectedCharacter.name);
        }
    }, [selectedCharacter]);

    const handleStoryFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
    
    const handleCharacterImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && selectedCharacter) {
             const reader = new FileReader();
             reader.onloadend = () => {
                if (reader.result) {
                    onCharacterUpdate(selectedCharacter.name, { userImage: reader.result as string });
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleNameUpdate = () => {
        if (selectedCharacter && editingName.trim() && selectedCharacter.name !== editingName.trim()) {
            onCharacterUpdate(selectedCharacter.name, { name: editingName.trim() });
        }
    };

    const handleSubmit = () => {
        if (!media || !selectedCharacter) return;
        onStorySubmit({ character: selectedCharacter, media });
    };

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex justify-center items-start p-4 overflow-y-auto">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg my-auto relative border border-gray-700 animate-fadeIn">
                <header className="p-4 border-b border-gray-700 text-center relative">
                    <h2 className="text-xl font-bold text-gray-100">Criar Story</h2>
                    <button onClick={onClose} className="absolute top-1/2 -translate-y-1/2 right-3 bg-gray-600 rounded-full p-2 hover:bg-gray-500 transition-colors" aria-label="Fechar modal">
                        <CloseIcon />
                    </button>
                </header>
                
                <div className="p-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-200 mb-3">Publicar como:</h3>
                        <div className="overflow-x-auto flex items-center space-x-4 custom-scrollbar pb-3 -mx-4 px-4">
                            {characters.map((character, index) => (
                                <div
                                    key={`${character.name}-${index}`}
                                    onClick={() => setSelectedCharacter(character)}
                                    className="flex flex-col items-center flex-shrink-0 w-24 cursor-pointer group"
                                    role="button"
                                    aria-pressed={selectedCharacter?.name === character.name}
                                >
                                    <div className="relative p-1 rounded-full transition-all">
                                         <div className={`absolute inset-0 rounded-full transition-all ${selectedCharacter?.name === character.name ? 'bg-yellow-500' : ''}`}></div>
                                        <img
                                            src={character.userImage}
                                            alt={character.name}
                                            className={`relative w-16 h-16 rounded-full object-cover border-2 transition-all ${selectedCharacter?.name === character.name ? 'border-yellow-500' : 'border-gray-600'}`}
                                        />
                                        {selectedCharacter?.name === character.name && (
                                            <>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    ref={characterImageInputRef}
                                                    onChange={handleCharacterImageChange}
                                                    className="hidden"
                                                />
                                                <button 
                                                    onClick={() => characterImageInputRef.current?.click()}
                                                    className="absolute bottom-0 right-0 bg-yellow-500 rounded-full p-1 border-2 border-gray-800 text-gray-900"
                                                    aria-label="Editar foto do personagem"
                                                >
                                                    <EditIcon />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                    {selectedCharacter?.name === character.name ? (
                                        <input
                                            type="text"
                                            value={editingName}
                                            onChange={(e) => setEditingName(e.target.value)}
                                            onBlur={handleNameUpdate}
                                            onKeyDown={(e) => { if(e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
                                            className="text-xs text-center text-white bg-gray-700 border border-gray-600 rounded mt-1 w-20 px-1 py-0.5"
                                        />
                                    ) : (
                                        <p className="text-xs text-center text-gray-300 mt-1 w-20 truncate">{character.name}</p>
                                    )}
                                </div>
                            ))}
                             <button
                                onClick={onCharacterAdd}
                                className="flex flex-col items-center justify-center flex-shrink-0 w-24 h-28 cursor-pointer group"
                            >
                                <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center border-2 border-dashed border-gray-600 group-hover:border-yellow-500 transition-colors">
                                    <PlusIcon />
                                </div>
                                <p className="text-xs text-center text-gray-400 mt-1">Adicionar</p>
                            </button>
                        </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-700 min-h-[300px] flex flex-col justify-center items-center">
                        <input
                            type="file"
                            accept="image/*,video/*"
                            ref={storyMediaInputRef}
                            onChange={handleStoryFileChange}
                            className="hidden"
                        />
                        {!media ? (
                            <button 
                                onClick={() => storyMediaInputRef.current?.click()} 
                                className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-600 rounded-lg hover:bg-gray-700/50 hover:border-yellow-500 transition-colors"
                                aria-label="Selecionar mídia para o story"
                            >
                               <PhotoIcon />
                               <span className="mt-2 text-sm font-semibold text-gray-400">Selecionar mídia</span>
                            </button>
                        ) : (
                             <div className="relative w-full max-w-xs aspect-[9/16] overflow-hidden rounded-lg shadow-lg">
                                {media.type === 'image' ? (
                                    <img src={media.data} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <video src={media.data} controls className="w-full h-full object-cover bg-black" />
                                )}
                                <button onClick={() => setMedia(null)} className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70 transition-colors" aria-label="Remover mídia">
                                    <CloseIcon />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-4 border-t border-gray-700">
                    <button 
                        onClick={handleSubmit}
                        disabled={!media || !selectedCharacter}
                        className="w-full bg-yellow-500 text-gray-900 font-bold py-2 rounded-lg hover:bg-yellow-400 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed active:scale-95"
                    >
                        Publicar Story
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateStoryModal;
