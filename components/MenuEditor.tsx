
import React, { useState } from 'react';
import { SiteContent, MenuItem } from '../services/siteContentService';

// Icons
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>;

interface MenuEditorProps {
    siteContent: SiteContent;
    onContentUpdate: (newContent: SiteContent) => void;
    onBackToAdmin: () => void;
}

const MenuEditor: React.FC<MenuEditorProps> = ({ siteContent, onContentUpdate, onBackToAdmin }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<MenuItem | null>(null);

    const openModal = (item: MenuItem | null = null) => {
        setCurrentItem(item ? { ...item } : { id: 0, name: '', price: 0, description: '', imageUrl: '' });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setCurrentItem(null);
    };

    const handleSave = () => {
        if (!currentItem) return;

        let updatedMenuItems;
        if (currentItem.id === 0) { // New item
            const newItem = { ...currentItem, id: Date.now() };
            updatedMenuItems = [...siteContent.menuItems, newItem];
        } else { // Existing item
            updatedMenuItems = siteContent.menuItems.map(item => item.id === currentItem.id ? currentItem : item);
        }
        onContentUpdate({ ...siteContent, menuItems: updatedMenuItems });
        closeModal();
    };

    const handleDelete = (id: number) => {
        const updatedMenuItems = siteContent.menuItems.filter(item => item.id !== id);
        onContentUpdate({ ...siteContent, menuItems: updatedMenuItems });
    };

    const handleFieldChange = (field: keyof Omit<MenuItem, 'id'>, value: string | number) => {
        if (currentItem) {
            setCurrentItem({ ...currentItem, [field]: value });
        }
    };
    
     const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && currentItem) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (reader.result) {
                   handleFieldChange('imageUrl', reader.result as string)
                }
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="min-h-screen bg-gray-800 text-white p-4 sm:p-8">
            <header className="mb-10 flex items-center justify-between">
                <div className="flex items-center">
                    <button onClick={onBackToAdmin} className="text-orange-400 hover:text-orange-300 p-2 rounded-full transition-colors mr-4" aria-label="Voltar ao painel de controle">
                        <BackIcon />
                    </button>
                    <div>
                        <h1 className="font-heading text-4xl sm:text-5xl text-orange-400">Gerenciar Cardápio</h1>
                        <p className="text-gray-400 mt-1">Adicione, edite ou remova produtos.</p>
                    </div>
                </div>
                <button onClick={() => openModal()} className="font-heading bg-orange-500 text-white px-5 py-2 rounded-full hover:bg-orange-400 transition-colors text-sm flex items-center space-x-2 active:scale-95">
                    <PlusIcon />
                    <span>Novo Item</span>
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {siteContent.menuItems.map(item => (
                    <div key={item.id} className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden flex flex-col group">
                        <img src={item.imageUrl || 'https://via.placeholder.com/400x300/1f2937/FBBF24?text=Sem+Imagem'} alt={item.name} className="w-full h-40 object-cover" />
                        <div className="p-4 flex flex-col flex-grow">
                            <h3 className="font-bold text-lg text-orange-400">{item.name}</h3>
                            <p className="text-gray-400 text-sm mt-1 flex-grow">{item.description}</p>
                            <div className="flex justify-between items-center mt-4">
                                <span className="text-xl font-semibold text-white">R$ {item.price.toFixed(2)}</span>
                                <div className="flex items-center gap-2">
                                     <button onClick={() => openModal(item)} className="p-2 bg-gray-700 rounded-full hover:bg-blue-600 transition-colors"><EditIcon /></button>
                                     <button onClick={() => handleDelete(item.id)} className="p-2 bg-gray-700 rounded-full hover:bg-red-600 transition-colors"><DeleteIcon /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && currentItem && (
                 <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg p-6 border border-gray-700 relative animate-fadeIn">
                        <h3 className="font-heading text-2xl text-orange-400 mb-6">{currentItem.id === 0 ? 'Adicionar Novo Item' : 'Editar Item'}</h3>
                        <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors">
                            <CloseIcon />
                        </button>
                        <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Imagem do Produto</label>
                                <input type="file" id="item-image-upload" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                                <label htmlFor="item-image-upload" className="cursor-pointer">
                                     <img src={currentItem.imageUrl || 'https://via.placeholder.com/400x200/1f2937/FBBF24?text=Selecionar+Imagem'} alt="Preview" className="w-full h-40 object-cover rounded-md bg-gray-700" />
                                </label>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Nome do Produto</label>
                                <input type="text" value={currentItem.name} onChange={(e) => handleFieldChange('name', e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                            </div>
                             <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Preço</label>
                                    <input type="number" value={currentItem.price} onChange={(e) => handleFieldChange('price', parseFloat(e.target.value) || 0)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                                </div>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Descrição</label>
                                <textarea value={currentItem.description} onChange={(e) => handleFieldChange('description', e.target.value)} rows={3} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500" />
                            </div>
                        </div>
                        <div className="mt-8 flex justify-end space-x-4">
                             <button onClick={closeModal} className="font-heading bg-gray-600 text-white px-6 py-2 rounded-full hover:bg-gray-500 transition-colors active:scale-95">
                                Cancelar
                            </button>
                            <button onClick={handleSave} className="font-heading bg-orange-500 text-white px-6 py-2 rounded-full hover:bg-orange-400 transition-colors active:scale-95">
                                Salvar
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default MenuEditor;
