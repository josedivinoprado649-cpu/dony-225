
import React, { useState, useEffect, useRef } from 'react';
import { SiteContent, SiteHeader, SiteStatus, SiteStory, SitePost, HistoryItem, NotificationItem, SitePartner } from '../services/siteContentService';

// Icons
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" /></svg>;


interface SiteEditorProps {
    siteContent: SiteContent;
    onContentUpdate: (newContent: SiteContent) => void;
    onBackToAdmin: () => void;
    roulettePrizes: string[];
    setRoulettePrizes: React.Dispatch<React.SetStateAction<string[]>>;
}

const ImageInput: React.FC<{
    src?: string;
    onImageSelected: (base64: string) => void;
    label: string;
    id: string;
}> = ({ src, onImageSelected, label, id }) => {
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (reader.result) {
                    onImageSelected(reader.result as string);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div>
            <label htmlFor={id} className="block text-xs font-medium text-gray-400 mb-1">{label}</label>
            <input
                type="file"
                id={id}
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="hidden"
            />
            <label htmlFor={id} className="cursor-pointer group">
                <img
                    src={src || 'https://via.placeholder.com/150/1f2937/FBBF24?text=Select'}
                    alt={label}
                    className="w-16 h-16 object-cover rounded-md border-2 border-gray-600 group-hover:border-yellow-500 transition-all transform group-hover:scale-105"
                />
            </label>
        </div>
    );
};


const SiteEditor: React.FC<SiteEditorProps> = ({ siteContent, onContentUpdate, onBackToAdmin, roulettePrizes, setRoulettePrizes }) => {
    const [editableContent, setEditableContent] = useState<SiteContent>(siteContent);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [newPrize, setNewPrize] = useState('');


    useEffect(() => {
        setEditableContent(siteContent);
    }, [siteContent]);

    const handleSaveContent = () => {
        onContentUpdate(editableContent);
        setShowConfirmation(true);
        setTimeout(() => setShowConfirmation(false), 3000);
    };

    const handleHeaderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEditableContent(prev => ({ ...prev, header: { ...prev.header, title: e.target.value } }));
    };

    const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEditableContent(prev => ({ ...prev, status: { ...prev.status, [e.target.name]: e.target.value } }));
    };

    const handleStoryChange = (originalIndex: number, field: keyof SiteStory, value: string) => {
        setEditableContent(prev => {
            const newStories = prev.stories.map((story, i) => {
                if (i === originalIndex) {
                    return { ...story, [field]: value };
                }
                return story;
            });
            return { ...prev, stories: newStories };
        });
    };
    
    const removeStory = (originalIndex: number) => {
        setEditableContent(prev => ({
            ...prev,
            stories: prev.stories.filter((_, i) => i !== originalIndex),
        }));
    };
    
    const addStory = () => {
        const newStory: SiteStory = {
            type: 'regular',
            name: 'Novo Personagem',
            userImage: 'https://via.placeholder.com/150/1f2937/FBBF24?text=Perfil',
            storyImage: 'https://via.placeholder.com/400x711/1f2937/FBBF24?text=Story',
            notificationCount: 0,
        };
        setEditableContent(prev => ({
            ...prev,
            stories: [...prev.stories, newStory],
        }));
    };

    const removeHistoryItem = (index: number) => {
        setEditableContent(prev => ({
            ...prev,
            historyGallery: prev.historyGallery.filter((_, i) => i !== index),
        }));
    };

    const handleHistoryFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (reader.result) {
                    const type = file.type.startsWith('video') ? 'video' : 'image';
                    const newHistoryItem: HistoryItem = { src: reader.result as string, type };
                    setEditableContent(prev => ({
                        ...prev,
                        historyGallery: [...prev.historyGallery, newHistoryItem],
                    }));
                }
            };
            reader.readAsDataURL(file);
        }
    };
    
    const removePartnerItem = (index: number) => {
        setEditableContent(prev => ({
            ...prev,
            partners: prev.partners.filter((_, i) => i !== index),
        }));
    };

    const handlePartnerFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (reader.result) {
                    const newPartner: SitePartner = { src: reader.result as string, alt: file.name };
                     setEditableContent(prev => ({
                        ...prev,
                        partners: [...prev.partners, newPartner],
                    }));
                }
            };
            reader.readAsDataURL(file);
        }
    };


    const handleAddPrize = () => {
        if (newPrize.trim()) {
            setRoulettePrizes(prev => [...prev, newPrize.trim()]);
            setNewPrize('');
        }
    };

    const handleRemovePrize = (index: number) => {
        setRoulettePrizes(prev => prev.filter((_, i) => i !== index));
    };


    const [scheduledDay, setScheduledDay] = useState('Sexta-feira');
    const [scheduledTime, setScheduledTime] = useState('20:00');
    const [showScheduleConfirmation, setShowScheduleConfirmation] = useState(false);

    const handleSaveSchedule = () => {
        setShowScheduleConfirmation(true);
        setTimeout(() => setShowScheduleConfirmation(false), 3000);
    };

    const handleNotificationTextChange = (index: number, newText: string) => {
        const updatedNotifications = [...editableContent.notifications];
        updatedNotifications[index].text = newText;
        setEditableContent(prev => ({ ...prev, notifications: updatedNotifications }));
    };

    const addNotification = () => {
        const newNotification: NotificationItem = {
            id: Date.now(), // simple unique id
            text: 'Nova notificação...',
            timestamp: 'Agora',
            read: false,
        };
        setEditableContent(prev => ({ ...prev, notifications: [newNotification, ...prev.notifications] }));
    };

    const removeNotification = (id: number) => {
        setEditableContent(prev => ({
            ...prev,
            notifications: prev.notifications.filter(n => n.id !== id),
        }));
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
            <header className="mb-10 flex items-center justify-between">
                <div className="flex items-center">
                    <button onClick={onBackToAdmin} className="text-yellow-400 hover:text-yellow-300 p-2 rounded-full transition-colors mr-4" aria-label="Voltar ao painel de controle">
                        <BackIcon />
                    </button>
                    <h1 className="font-heading text-4xl sm:text-5xl text-yellow-400">Editor do Site</h1>
                </div>
                <div className="flex items-center gap-4">
                    {showConfirmation && (
                        <p className="text-green-400 text-sm animate-fadeIn">
                            Alterações salvas com sucesso!
                        </p>
                    )}
                    <button onClick={handleSaveContent} className="font-heading bg-yellow-500 text-gray-900 px-6 py-2 rounded-full hover:bg-yellow-400 transition-colors active:scale-95">
                        Salvar Alterações
                    </button>
                </div>
            </header>

            <div className="container mx-auto space-y-12">
                <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Gerenciar Feed</h2>

                    <div className="space-y-8">
                        <div>
                            <label htmlFor="headerTitle" className="block text-sm font-medium text-gray-300 mb-1">Título do Cabeçalho</label>
                            <input id="headerTitle" type="text" value={editableContent.header.title} onChange={handleHeaderChange} className="w-full max-w-sm bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                        </div>
                        
                        <div>
                            <h3 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">Logo</h3>
                             <div className="flex items-center space-x-4 pt-3">
                                <ImageInput
                                    label="Logo do Site"
                                    id="site-logo-image"
                                    src={editableContent.logoUrl}
                                    onImageSelected={(base64) => setEditableContent(prev => ({ ...prev, logoUrl: base64 }))}
                                />
                                <p className="text-sm text-gray-400">
                                    Altere a logo principal do site. Ela será exibida nas páginas de login e no rodapé.
                                </p>
                            </div>
                        </div>

                         <div>
                            <h3 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">Status</h3>
                            <div className="flex items-center space-x-4 pt-3">
                                <ImageInput
                                    label="Foto de Perfil"
                                    id="status-profile-image"
                                    src={editableContent.status.profileImage}
                                    onImageSelected={(base64) => setEditableContent(prev => ({ ...prev, status: { ...prev.status, profileImage: base64 } }))}
                                />
                                <div className="flex-grow">
                                    <label htmlFor="statusPlaceholder" className="block text-sm font-medium text-gray-300 mb-1">Texto do Status</label>
                                    <input id="statusPlaceholder" name="placeholder" type="text" value={editableContent.status.placeholder} onChange={handleStatusChange} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Gerenciar Personagens (Stories)</h2>
                    <div className="space-y-6">
                        {editableContent.stories.map((story, index) => {
                            if (story.type === 'create') return null;

                            return (
                                <div key={index} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="flex-grow">
                                            <label htmlFor={`story-name-${index}`} className="block text-sm font-medium text-gray-300 mb-1">Nome do Personagem</label>
                                            <input 
                                                id={`story-name-${index}`} 
                                                type="text" 
                                                value={story.name} 
                                                onChange={(e) => handleStoryChange(index, 'name', e.target.value)} 
                                                className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" 
                                            />
                                        </div>
                                        <button 
                                            onClick={() => removeStory(index)}
                                            className="text-red-500 hover:text-red-400 p-2 rounded-full transition-colors ml-4"
                                            aria-label={`Remover personagem ${story.name}`}
                                        >
                                            <DeleteIcon />
                                        </button>
                                    </div>
                                    
                                    <div className="flex items-center space-x-4">
                                        <ImageInput
                                            label="Foto Perfil"
                                            id={`story-user-image-${index}`}
                                            src={story.userImage}
                                            onImageSelected={(base64) => handleStoryChange(index, 'userImage', base64)}
                                        />
                                        <ImageInput
                                            label="Imagem Story"
                                            id={`story-story-image-${index}`}
                                            src={story.storyImage}
                                            onImageSelected={(base64) => handleStoryChange(index, 'storyImage', base64)}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-6">
                        <button
                            onClick={addStory}
                            className="flex items-center justify-center font-heading bg-green-600 text-white px-5 py-2 rounded-full hover:bg-green-500 transition-colors text-sm active:scale-95"
                        >
                            <PlusIcon />
                            Adicionar Personagem
                        </button>
                    </div>
                </section>

                <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Gerenciar Notificações (Promoções/Missões)</h2>
                    <div className="space-y-4">
                        {editableContent.notifications.map((notification, index) => (
                            <div key={notification.id} className="flex items-center justify-between bg-gray-700 p-2 rounded-md gap-3">
                                <input
                                    type="text"
                                    value={notification.text}
                                    onChange={(e) => handleNotificationTextChange(index, e.target.value)}
                                    className="flex-grow bg-gray-600 border border-gray-500 rounded-md py-1 px-2 text-white focus:outline-none focus:ring-1 focus:ring-yellow-500"
                                />
                                <button
                                    onClick={() => removeNotification(notification.id)}
                                    className="text-red-500 hover:text-red-400 p-1 rounded-full transition-colors flex-shrink-0"
                                    aria-label={`Remover notificação`}
                                >
                                    <DeleteIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                     <div className="mt-6">
                        <button
                            onClick={addNotification}
                            className="flex items-center justify-center font-heading bg-blue-600 text-white px-5 py-2 rounded-full hover:bg-blue-500 transition-colors text-sm active:scale-95"
                        >
                            <PlusIcon />
                            Adicionar Notificação
                        </button>
                    </div>
                </section>
                
                <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Agendamento de Ganhador</h2>
                    <div className="max-w-sm space-y-4">
                        <div>
                            <label htmlFor="dayOfWeek" className="block text-sm font-medium text-gray-300 mb-1">Dia da semana garantido</label>
                            <select id="dayOfWeek" value={scheduledDay} onChange={(e) => setScheduledDay(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500">
                                <option>Domingo</option>
                                <option>Segunda-feira</option>
                                <option>Terça-feira</option>
                                <option>Quarta-feira</option>
                                <option>Quinta-feira</option>
                                <option>Sexta-feira</option>
                                <option>Sábado</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="time" className="block text-sm font-medium text-gray-300 mb-1">Horário do Sorteio</label>
                            <input type="time" id="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500" />
                        </div>
                        <button onClick={handleSaveSchedule} className="w-full font-heading bg-blue-600 text-white px-5 py-2 rounded-full hover:bg-blue-500 transition-colors active:scale-95">
                            Salvar Agendamento
                        </button>
                        {showScheduleConfirmation && (
                            <p className="text-green-400 text-sm text-center animate-fadeIn">
                                Agendamento salvo: {scheduledDay} às {scheduledTime}.
                            </p>
                        )}
                    </div>
                </section>
                
                <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Gerenciar Roleta VIP</h2>
                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">Prêmios Atuais:</label>
                        {roulettePrizes.length > 0 ? (
                            <ul className="space-y-2">
                                {roulettePrizes.map((prize, index) => (
                                    <li key={index} className="flex items-center justify-between bg-gray-700 p-2 rounded-md">
                                        <span className="text-gray-200">{prize}</span>
                                        <button
                                            onClick={() => handleRemovePrize(index)}
                                            className="text-red-500 hover:text-red-400 p-1 rounded-full transition-colors"
                                            aria-label={`Remover prêmio ${prize}`}
                                        >
                                            <DeleteIcon />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-500">Nenhum prêmio cadastrado.</p>
                        )}
                    </div>
                    <div className="mt-6 flex flex-col sm:flex-row gap-3">
                        <input
                            type="text"
                            value={newPrize}
                            onChange={(e) => setNewPrize(e.target.value)}
                            placeholder="Digite o nome do novo prêmio"
                            className="flex-grow bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                        />
                        <button
                            onClick={handleAddPrize}
                            className="flex items-center justify-center font-heading bg-yellow-500 text-gray-900 px-5 py-2 rounded-full hover:bg-yellow-400 transition-colors text-sm active:scale-95"
                        >
                            <PlusIcon />
                            Adicionar Prêmio
                        </button>
                    </div>
                </section>

                <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Gerenciar Galeria (Nossa História)</h2>
                     <input
                        type="file"
                        id="history-media-upload"
                        accept="image/*,video/*"
                        onChange={handleHistoryFileUpload}
                        className="hidden"
                    />
                     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                        <label htmlFor="history-media-upload" className="cursor-pointer group aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-md hover:border-yellow-500 hover:bg-gray-700/50 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500 group-hover:text-yellow-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            <span className="mt-2 text-sm font-semibold text-gray-500 group-hover:text-yellow-500 transition-colors">Adicionar</span>
                        </label>
                        {editableContent.historyGallery.map((item, index) => (
                            <div key={index} className="relative group aspect-square">
                                {item.type === 'image' ? (
                                    <img src={item.src} alt={`History item ${index + 1}`} className="w-full h-full object-cover rounded-md" />
                                ) : (
                                     <video src={item.src} className="w-full h-full object-cover rounded-md bg-black" />
                                )}
                                <button
                                    onClick={() => removeHistoryItem(index)}
                                    className="absolute top-1 right-1 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    aria-label="Remover item da galeria"
                                >
                                    <DeleteIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>
                
                <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Gerenciar Parceiros</h2>
                     <input
                        type="file"
                        id="partner-media-upload"
                        accept="image/*"
                        onChange={handlePartnerFileUpload}
                        className="hidden"
                    />
                     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                         <label htmlFor="partner-media-upload" className="cursor-pointer group aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-md hover:border-yellow-500 hover:bg-gray-700/50 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500 group-hover:text-yellow-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            <span className="mt-2 text-sm font-semibold text-gray-500 group-hover:text-yellow-500 transition-colors">Adicionar</span>
                        </label>
                        {editableContent.partners.map((partner, index) => (
                            <div key={index} className="relative group aspect-square">
                                <img src={partner.src} alt={partner.alt} className="w-full h-full object-cover rounded-md" />
                                <button
                                    onClick={() => removePartnerItem(index)}
                                    className="absolute top-1 right-1 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    aria-label="Remover parceiro"
                                >
                                    <DeleteIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                 <section className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h2 className="font-heading text-3xl text-white mb-6">Gerenciar Banners</h2>
                    <div className="bg-gray-900 rounded-md p-8 text-center text-gray-500">
                        <p>Em breve: Altere o vídeo principal e os textos do banner aqui.</p>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default SiteEditor;
