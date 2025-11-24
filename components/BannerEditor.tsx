
import React, { useState } from 'react';
import { SiteContent, FeedBannerContent } from '../services/siteContentService';

// Icons
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const SaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>;

interface BannerEditorProps {
    siteContent: SiteContent;
    onContentUpdate: (newContent: SiteContent) => void;
    onBackToAdmin: () => void;
}

const BannerEditor: React.FC<BannerEditorProps> = ({ siteContent, onContentUpdate, onBackToAdmin }) => {
    const [bannerData, setBannerData] = useState<FeedBannerContent>(
        siteContent.feedBanner || {
            title: 'Gire a Roleta',
            subtitle: 'Prêmios exclusivos todos os dias para você!',
            buttonText: 'Jogar Agora',
            modelImage: 'https://images.unsplash.com/photo-1596451190630-186aff535bf2?q=80&w=600&auto=format&fit=crop',
            showBanner: true
        }
    );
    const [showConfirmation, setShowConfirmation] = useState(false);

    const handleFieldChange = (field: keyof FeedBannerContent, value: string | boolean) => {
        setBannerData(prev => ({ ...prev, [field]: value }));
    };

    const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (reader.result) {
                    handleFieldChange('modelImage', reader.result as string);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        onContentUpdate({
            ...siteContent,
            feedBanner: bannerData
        });
        setShowConfirmation(true);
        setTimeout(() => setShowConfirmation(false), 3000);
    };

    return (
        <div className="min-h-screen bg-gray-800 text-white p-4 sm:p-8">
            <header className="mb-10 flex items-center justify-between">
                <div className="flex items-center">
                    <button onClick={onBackToAdmin} className="text-pink-400 hover:text-pink-300 p-2 rounded-full transition-colors mr-4" aria-label="Voltar ao painel de controle">
                        <BackIcon />
                    </button>
                    <div>
                        <h1 className="font-heading text-4xl sm:text-5xl text-pink-500">Editor de Banner</h1>
                        <p className="text-gray-400 mt-1">Personalize o banner principal do feed.</p>
                    </div>
                </div>
                <button onClick={handleSave} className="font-heading bg-pink-600 text-white px-5 py-2 rounded-full hover:bg-pink-500 transition-colors text-sm flex items-center space-x-2 active:scale-95">
                    <SaveIcon />
                    <span>Salvar Alterações</span>
                </button>
            </header>

            {showConfirmation && (
                <div className="mb-6 bg-green-900/50 text-green-300 p-4 rounded-lg border border-green-500 text-center animate-fadeIn">
                    Banner atualizado com sucesso!
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-900 p-6 rounded-lg border border-gray-700">
                    <h3 className="text-xl font-bold text-pink-400 mb-4">Configurações de Texto</h3>
                    
                    <div className="space-y-4">
                        <div className="flex items-center space-x-3 mb-4">
                            <input 
                                type="checkbox" 
                                id="showBanner" 
                                checked={bannerData.showBanner} 
                                onChange={(e) => handleFieldChange('showBanner', e.target.checked)}
                                className="w-5 h-5 text-pink-600 rounded bg-gray-700 border-gray-600 focus:ring-pink-500"
                            />
                            <label htmlFor="showBanner" className="text-gray-300 font-medium">Exibir Banner no Feed</label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Título Principal</label>
                            <input 
                                type="text" 
                                value={bannerData.title} 
                                onChange={(e) => handleFieldChange('title', e.target.value)} 
                                className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500" 
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Subtítulo</label>
                            <input 
                                type="text" 
                                value={bannerData.subtitle} 
                                onChange={(e) => handleFieldChange('subtitle', e.target.value)} 
                                className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500" 
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Texto do Botão</label>
                            <input 
                                type="text" 
                                value={bannerData.buttonText} 
                                onChange={(e) => handleFieldChange('buttonText', e.target.value)} 
                                className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-pink-500" 
                            />
                        </div>
                    </div>
                </div>

                <div className="bg-gray-900 p-6 rounded-lg border border-gray-700">
                    <h3 className="text-xl font-bold text-pink-400 mb-4">Imagem da Modelo</h3>
                    
                    <div className="space-y-4">
                        <div className="flex flex-col items-center">
                            <div className="relative w-48 h-64 bg-gray-800 rounded-lg overflow-hidden border-2 border-dashed border-gray-600 mb-4 group hover:border-pink-500 transition-colors">
                                <img 
                                    src={bannerData.modelImage} 
                                    alt="Modelo Atual" 
                                    className="w-full h-full object-cover" 
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <span className="text-white text-sm font-bold">Alterar</span>
                                </div>
                            </div>
                            
                            <input 
                                type="file" 
                                id="model-upload" 
                                accept="image/*" 
                                onChange={handleImageFileChange} 
                                className="hidden" 
                            />
                            <label 
                                htmlFor="model-upload" 
                                className="cursor-pointer bg-gray-700 text-gray-200 px-4 py-2 rounded-full hover:bg-gray-600 transition-colors border border-gray-500"
                            >
                                Carregar Nova Imagem
                            </label>
                            <p className="text-xs text-gray-500 mt-2 text-center">Recomendado: Imagem vertical (Portrait), fundo transparente ou compatível.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <h3 className="text-xl font-bold text-pink-400 mb-4">Pré-visualização</h3>
                <div className="border border-gray-700 rounded-2xl p-4 bg-black">
                     <div 
                        className="relative h-48 rounded-2xl overflow-hidden shadow-2xl group border border-yellow-500/30 w-full max-w-xl mx-auto"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-800 to-red-900"></div>
                        <img 
                            src="https://cdn-icons-png.flaticon.com/512/2643/2643666.png" 
                            alt="Roleta"
                            className="absolute -left-10 -bottom-10 w-48 h-48 opacity-20 animate-[spin_10s_linear_infinite]"
                        />
                        <div className="absolute top-0 left-0 h-full w-1/2 flex flex-col justify-center pl-6 z-10">
                            <span className="bg-yellow-500 text-gray-900 text-[10px] font-bold px-2 py-1 rounded w-fit mb-2 uppercase tracking-wide">
                                Área VIP
                            </span>
                            <h2 className="text-2xl font-bold text-white leading-tight mb-1">
                                {bannerData.title}
                            </h2>
                            <p className="text-gray-300 text-xs mb-4">
                                {bannerData.subtitle}
                            </p>
                            <button className="bg-yellow-500 text-gray-900 font-bold py-2 px-4 rounded-full text-xs w-fit shadow-lg">
                                {bannerData.buttonText}
                            </button>
                        </div>
                        <div className="absolute top-0 right-0 w-1/2 h-full">
                            <img 
                                src="https://cdn3d.iconscout.com/3d/premium/thumb/roulette-wheel-5360064-4489376.png?f=webp"
                                alt="Roleta 3D"
                                className="absolute bottom-2 right-12 w-20 h-20 z-20 drop-shadow-lg"
                            />
                            <div className="absolute right-0 bottom-0 h-full w-full flex items-end justify-end overflow-hidden">
                                <img 
                                    src={bannerData.modelImage} 
                                    alt="Modelo"
                                    className="h-[110%] object-cover object-top mask-image-gradient transform translate-x-4 translate-y-2"
                                    style={{ maskImage: 'linear-gradient(to left, black 70%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to left, black 70%, transparent 100%)' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BannerEditor;
