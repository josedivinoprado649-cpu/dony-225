
import React from 'react';
import { SitePartner } from '../services/siteContentService';

interface PartnersProps {
  onBack: () => void;
  partners: SitePartner[];
}

const Partners: React.FC<PartnersProps> = ({ onBack, partners }) => {
    return (
        <div className="fixed inset-0 bg-gray-900 z-50 p-4 overflow-y-auto animate-fadeIn">
            <div className="container mx-auto px-6 py-4 text-center text-white">
                <div className="flex justify-start mb-8">
                    <button
                        onClick={onBack}
                        className="font-heading bg-transparent border border-yellow-500 text-yellow-500 text-lg px-8 py-2 rounded-full hover:bg-yellow-500 hover:text-gray-900 transition-colors duration-300 active:scale-95"
                    >
                        &larr; Voltar
                    </button>
                </div>
                <h1 className="text-5xl lg:text-6xl font-heading text-yellow-500 mb-4">Nossos Parceiros</h1>
                <p className="text-gray-300 max-w-2xl mx-auto mb-12">
                  Agradecemos aos nossos parceiros que nos ajudam a construir nossa história e a servir o melhor para você.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {partners.map((partner, index) => (
                        <div key={index} className="relative overflow-hidden group rounded-lg aspect-square shadow-lg">
                            <img 
                                src={partner.src} 
                                alt={partner.alt} 
                                className="w-full h-full object-contain bg-gray-800 p-2 transform group-hover:scale-105 transition-transform duration-500" 
                            />
                            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-20 transition-opacity duration-500"></div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Partners;
