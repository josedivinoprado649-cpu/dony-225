/**
 * Author: José Divino Prado
 */

import React, { useState, useEffect } from 'react';
import { FeedBannerContent } from '../services/siteContentService';

interface FeedBannerProps {
    onClick: () => void;
    content?: FeedBannerContent;
}

// Componente SVG da Roleta para garantir que sempre carregue
const RouletteSVG: React.FC = () => {
    const colors = ['#EF4444', '#1F2937']; // Red and Gray/Black
    const sectors = 8;
    
    return (
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl">
            <defs>
                <radialGradient id="gold-center" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                    <stop offset="0%" stopColor="#FCD34D" />
                    <stop offset="100%" stopColor="#D97706" />
                </radialGradient>
                <filter id="shadow-3d">
                    <feDropShadow dx="2" dy="4" stdDeviation="2" floodOpacity="0.5"/>
                </filter>
            </defs>
            
            {/* Borda Externa 3D */}
            <circle cx="50" cy="52" r="48" fill="#78350F" />
            <circle cx="50" cy="50" r="48" fill="#B45309" stroke="#FCD34D" strokeWidth="2" filter="url(#shadow-3d)" />
            
            {/* Setores */}
            <g transform="rotate(-90 50 50)">
                {Array.from({ length: sectors }).map((_, i) => {
                    const angle = 360 / sectors;
                    const rotation = i * angle;
                    // Path para um setor de círculo (fatia de pizza)
                    // Calculando coordenadas simples para 8 fatias é mais fácil desenhar caminhos aproximados ou usar rotate
                    return (
                        <path
                            key={i}
                            d={`M50 50 L50 2 A48 48 0 0 1 83.9 16.1 Z`} // Forma simplificada, o rotate cuida do resto
                            fill={colors[i % 2]}
                            stroke="#FCD34D"
                            strokeWidth="0.5"
                            transform={`rotate(${rotation} 50 50)`}
                        />
                    );
                })}
            </g>

            {/* Anel Interno Decorativo */}
            <circle cx="50" cy="50" r="35" fill="none" stroke="#FCD34D" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />

            {/* Centro Dourado */}
            <circle cx="50" cy="50" r="12" fill="url(#gold-center)" stroke="#78350F" strokeWidth="1" />
            <circle cx="50" cy="50" r="8" fill="#F59E0B" />
            <circle cx="50" cy="50" r="4" fill="#FEF3C7" />
            
            {/* Brilho "3D" */}
            <circle cx="50" cy="50" r="48" fill="url(#gold-center)" opacity="0.1" style={{mixBlendMode: 'overlay'}} pointerEvents="none" />
        </svg>
    );
};

const DemoRoulette: React.FC = () => {
    const [rotation, setRotation] = useState(0);
    const [prize, setPrize] = useState<string | null>(null);
    const [showPrize, setShowPrize] = useState(false);
    
    const demoPrizes = ['Kikão', 'X-Salada', 'Pastel', 'Refri', 'Batata', 'Milkshake'];

    useEffect(() => {
        let isMounted = true;

        const spinCycle = () => {
            if (!isMounted) return;

            // 1. Iniciar giro (esconde prêmio anterior)
            setShowPrize(false);
            
            // Adiciona rotação (mínimo 3 voltas + aleatório para parecer real)
            const spinAmount = 1080 + Math.floor(Math.random() * 360);
            setRotation(prev => prev + spinAmount);

            // 2. Tempo girando (2.5s)
            setTimeout(() => {
                if (!isMounted) return;
                
                // Escolhe prêmio aleatório
                const randomPrize = demoPrizes[Math.floor(Math.random() * demoPrizes.length)];
                setPrize(randomPrize);
                setShowPrize(true);

                // 3. Tempo parado mostrando prêmio (2s)
                setTimeout(() => {
                    if (isMounted) spinCycle();
                }, 2000);

            }, 2500); 
        };

        // Inicia o primeiro ciclo após um pequeno delay
        const initialTimeout = setTimeout(spinCycle, 500);

        return () => {
            isMounted = false;
            clearTimeout(initialTimeout);
        };
    }, []);

    return (
        <div className="relative w-28 h-28 flex items-center justify-center transform perspective-500">
            {/* Balão do Prêmio */}
            <div 
                className={`absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-gray-900 px-3 py-1 rounded-lg shadow-xl border-2 border-yellow-500 z-30 transition-all duration-300 transform ${showPrize ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-75 translate-y-2'}`}
            >
                <div className="text-[10px] font-bold whitespace-nowrap uppercase tracking-wider text-center text-gray-500">
                    Sorteado
                </div>
                <div className="text-sm font-extrabold text-red-600 whitespace-nowrap">
                    {prize}
                </div>
                {/* Triângulo do balão */}
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-yellow-500 transform rotate-45"></div>
            </div>

            {/* Seta indicadora Fixa */}
            <div className="absolute -top-3 z-20 drop-shadow-md">
                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 22L7 12H17L12 22Z" fill="#fbbf24" stroke="white" strokeWidth="2"/>
                </svg>
            </div>

            {/* Container da Roleta Giratória com aparência 3D */}
            <div 
                className="w-full h-full"
                style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: 'transform 2.5s cubic-bezier(0.25, 1, 0.5, 1)' 
                }}
            >
                <RouletteSVG />
            </div>
            
            <div className="absolute -bottom-6 w-full text-center">
                <span className="text-[10px] text-gray-400 bg-black/60 px-2 py-0.5 rounded-full backdrop-blur-sm border border-gray-700">Demonstração</span>
            </div>
        </div>
    );
};

const FeedBanner: React.FC<FeedBannerProps> = ({ onClick, content }) => {
    // Valores padrão caso o content não seja fornecido (fallback)
    const title = content?.title || 'Gire a Roleta';
    const subtitle = content?.subtitle || 'Prêmios exclusivos todos os dias para você!';
    const buttonText = content?.buttonText || 'Jogar Agora';
    const modelImage = content?.modelImage || 'https://images.unsplash.com/photo-1596451190630-186aff535bf2?q=80&w=600&auto=format&fit=crop';
    
    if (content && !content.showBanner) {
        return null;
    }

    return (
        <div 
            onClick={onClick}
            className="mx-4 mb-6 relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-2xl group border border-yellow-500/30 bg-gray-900"
        >
            <style>{`
                @keyframes heartbeat-title {
                    0% { transform: scale(1); }
                    15% { transform: scale(1.05); }
                    30% { transform: scale(1); }
                    45% { transform: scale(1.05); }
                    60% { transform: scale(1); }
                    100% { transform: scale(1); }
                }
            `}</style>

            {/* Background com Gradiente */}
            <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-800 to-red-900"></div>

            {/* Elemento Decorativo: Fundo animado suave */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] animate-pulse"></div>

            {/* Conteúdo de Texto */}
            <div className="absolute top-0 left-0 h-full w-1/2 flex flex-col justify-center pl-5 z-10">
                <h2 
                    className="text-2xl font-bold text-white leading-tight mb-1"
                    style={{ animation: 'heartbeat-title 2s infinite' }}
                >
                    {title}
                </h2>
                <p className="text-gray-300 text-xs mb-4 pr-2">
                    {subtitle}
                </p>
                <button className="bg-yellow-500 text-gray-900 font-bold py-2 px-4 rounded-full text-xs w-fit group-hover:bg-yellow-400 transition-colors shadow-lg animate-bounce">
                    {buttonText}
                </button>
            </div>

            {/* Lado Direito: Roleta Demo e Modelo */}
            <div className="absolute top-0 right-0 w-1/2 h-full flex items-center justify-center">
                
                {/* Roleta Demonstrativa (Miniatura) - Posicionada no 'quadrado vazio' */}
                <div className="absolute right-20 sm:right-32 bottom-8 z-20">
                    <DemoRoulette />
                </div>
                
                {/* Mulher de Biquíni Vermelho */}
                <div className="absolute right-0 bottom-0 h-full w-full flex items-end justify-end overflow-hidden pointer-events-none">
                     <img 
                        src={modelImage} 
                        alt="Modelo Promocional"
                        className="h-[110%] object-cover object-top mask-image-gradient transform translate-x-4 translate-y-2 group-hover:scale-105 transition-transform duration-500"
                        style={{ maskImage: 'linear-gradient(to left, black 60%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to left, black 60%, transparent 100%)' }}
                    />
                </div>
            </div>

            {/* Brilho Interativo */}
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-5 transition-opacity duration-300 pointer-events-none"></div>
        </div>
    );
};

export default FeedBanner;