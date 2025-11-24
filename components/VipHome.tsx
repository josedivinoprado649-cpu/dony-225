

import React, { useState } from 'react';

const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.269.655 4.388 1.919 6.223l-1.288 4.725 4.885-1.284z"></path>
  </svg>
);

const LogoutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
);

interface VipHomeProps {
  onNavigateToMenu: () => void;
  roulettePrizes: string[];
  onLogout: () => void;
}

const LOSING_PRIZES = [
    'não foi dessa vez!',
    'tente novamente amanhã',
];

// A new, stylized SVG roulette wheel component that displays prize names
const RouletteWheel: React.FC<{ prizes: string[] }> = ({ prizes }) => {
    const numSectors = prizes.length;
    if (numSectors === 0) return null;
    const sectorAngle = 360 / numSectors;
    // New color scheme based on user image
    const colors = ['#22d3ee', '#f9fafb']; // Cyan, White

    const formatPrize = (prize: string) => {
        const words = prize.split(' ');
        if (prize.length > 20 && words.length > 2) {
            return [words.slice(0, 2).join(' '), words.slice(2).join(' ')];
        }
        return [prize];
    }

    return (
        <svg viewBox="0 0 200 200" width="100%" height="100%">
            <defs>
                <radialGradient id="goldGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                    <stop offset="0%" style={{ stopColor: '#fde047' }} />
                    <stop offset="70%" style={{ stopColor: '#facc15' }} />
                    <stop offset="95%" style={{ stopColor: '#eab308' }} />
                    <stop offset="100%" style={{ stopColor: '#ca8a04' }} />
                </radialGradient>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>

            {/* 1. Outer cyan ring */}
            <circle cx="100" cy="100" r="100" fill="#0891b2" /> {/* Darker cyan for border */}
            <circle cx="100" cy="100" r="97" fill="#22d3ee" /> {/* Main cyan color */}

            {/* 2. White dots on the cyan ring */}
            {Array.from({ length: 16 }).map((_, i) => {
                const angle = (i / 16) * 2 * Math.PI;
                const cx = 100 + 90 * Math.cos(angle);
                const cy = 100 + 90 * Math.sin(angle);
                return <circle key={i} cx={cx} cy={cy} r="4" fill="white" filter="url(#glow)" />;
            })}

            {/* 3. Gold ring */}
            <circle cx="100" cy="100" r="82" fill="url(#goldGradient)" />

            {/* 4. Sectors */}
            {prizes.map((prize, i) => {
                // Sectors are drawn inside the gold ring
                const sectorRadius = 80;
                const startAngle = i * sectorAngle - 90;
                const endAngle = startAngle + sectorAngle;
                const largeArcFlag = sectorAngle > 180 ? 1 : 0;
                const start = {
                    x: 100 + sectorRadius * Math.cos(Math.PI * startAngle / 180),
                    y: 100 + sectorRadius * Math.sin(Math.PI * startAngle / 180)
                };
                const end = {
                    x: 100 + sectorRadius * Math.cos(Math.PI * endAngle / 180),
                    y: 100 + sectorRadius * Math.sin(Math.PI * endAngle / 180)
                };
                const pathData = `M 100 100 L ${start.x} ${start.y} A ${sectorRadius} ${sectorRadius} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;

                const textAngle = startAngle + sectorAngle / 2;
                const textRadius = 55;
                const textX = 100 + textRadius * Math.cos(Math.PI * textAngle / 180);
                const textY = 100 + textRadius * Math.sin(Math.PI * textAngle / 180);
                const lines = formatPrize(prize);

                return (
                    <g key={i}>
                        <path d={pathData} fill={colors[i % 2]} stroke="#ca8a04" strokeWidth="1" />
                        <text
                            x={textX}
                            y={textY}
                            transform={`rotate(${textAngle + 90}, ${textX}, ${textY})`}
                            fill={'#1f2937'}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={lines.length > 1 ? "4.5" : "6"}
                            fontWeight="bold"
                            fontFamily="sans-serif"
                        >
                            {lines.map((line, lineIndex) => (
                                <tspan key={lineIndex} x={textX} dy={lineIndex > 0 ? '1.2em' : 0}>{line}</tspan>
                            ))}
                        </text>
                    </g>
                );
            })}
            
            {/* 5. Center hub */}
            <circle cx="100" cy="100" r="15" fill="url(#goldGradient)" stroke="#a16207" strokeWidth="2" />
            <circle cx="100" cy="100" r="8" fill="#fde047" />
        </svg>
    );
};


const VipHome: React.FC<VipHomeProps> = ({ onNavigateToMenu, roulettePrizes, onLogout }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [prize, setPrize] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const donyWhatsappLink = 'https://wa.me/message/ZXUQUGCCU7FBC1';

  const isLoser = prize ? LOSING_PRIZES.some(losingPrize => prize.toLowerCase().includes(losingPrize)) : false;

  // Duplicate the prize list to have 12 sectors for a fuller look, matching the reference style
  const displayPrizes = roulettePrizes.length > 0 ? [...roulettePrizes, ...roulettePrizes] : [];
  const numSectors = displayPrizes.length;

  const handleSpin = () => {
    if (isSpinning || prize || numSectors === 0) return;

    setIsSpinning(true);
    
    const randomIndex = Math.floor(Math.random() * numSectors);
    const winningPrize = displayPrizes[randomIndex];

    const sectorAngle = 360 / numSectors;
    const randomJitter = (Math.random() - 0.5) * (sectorAngle * 0.8);
    const targetAngle = 360 - ((randomIndex * sectorAngle) + (sectorAngle / 2) + randomJitter);

    const spins = 10;
    const totalRotation = (spins * 360) + targetAngle;
    
    setRotation(prev => prev + totalRotation);

    setTimeout(() => {
      setPrize(winningPrize);
      setIsSpinning(false);
    }, 6000); // Animation duration
  };
  
  const handleClaimPrize = () => {
    if (!prize || isLoser) return;
    const message = `Olá! Eu ganhei na Roleta de Prêmios da Dony Burguers! Meu prêmio é: *${prize}*`;
    const whatsappUrl = `${donyWhatsappLink}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };


  return (
    <section id="vip-home" className="h-screen w-full relative flex items-center justify-center overflow-hidden bg-gray-900">
        <button
            onClick={onLogout}
            className="absolute top-6 right-6 z-30 text-white bg-black/30 backdrop-blur-sm p-3 rounded-full hover:bg-black/50 transition-colors"
            aria-label="Sair"
        >
            <LogoutIcon />
        </button>

        <div 
            className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571091718767-18b5b1457add?q=80&w=1287&auto=format&fit=crop')" }}
            aria-hidden="true"
        ></div>
         <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/80 to-transparent z-10"></div>
      
        <div className="relative z-20 grid md:grid-cols-2 gap-8 w-full max-w-6xl mx-auto px-6 items-center">
          
          <div className="text-center md:text-left">
            <h1 className="font-heading text-6xl sm:text-7xl text-white tracking-wider leading-none" style={{ textShadow: '0 4px 8px rgba(0,0,0,0.5)' }}>
                ROLETA DE PRÊMIOS
            </h1>
            <p className="text-xl md:text-2xl text-yellow-500 tracking-widest mt-2 mb-8" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
              Gire a roleta e ganhe prêmios diários!
            </p>

            {prize && (
                 <div className="mt-8 text-center md:text-left animate-fadeIn">
                    <p className="text-white text-2xl">{isLoser ? 'Que pena!' : 'Parabéns! Você ganhou:'}</p>
                    <p className={`font-heading text-4xl mt-2 ${isLoser ? 'text-gray-400' : 'text-yellow-400'}`}>{prize}</p>
                    {isLoser && <p className="text-white text-lg mt-2">Mais sorte da próxima vez!</p>}
                </div>
            )}
          </div>

          <div className="flex flex-col items-center justify-center">
             <div className="relative w-64 h-64 md:w-80 md:h-80 mb-8">
                <div 
                    className="absolute top-[-15px] left-1/2 -translate-x-1/2 z-20"
                    style={{ filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.5))' }}
                >
                    <svg width="40" height="50" viewBox="0 0 40 50">
                        <defs>
                            <radialGradient id="pointerGoldGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                                <stop offset="0%" style={{ stopColor: '#fde047' }} />
                                <stop offset="70%" style={{ stopColor: '#facc15' }} />
                                <stop offset="95%" style={{ stopColor: '#eab308' }} />
                                <stop offset="100%" style={{ stopColor: '#ca8a04' }} />
                            </radialGradient>
                        </defs>
                        <polygon points="20,50 0,0 40,0" fill="url(#pointerGoldGradient)" />
                    </svg>
                </div>
            
                <div 
                    onClick={handleSpin} 
                    title="Girar a roleta"
                    className="w-full h-full cursor-pointer"
                >
                    <div 
                        className="w-full h-full"
                        style={{
                            transition: 'transform 6s cubic-bezier(0.25, 1, 0.5, 1)',
                            transform: `rotate(${rotation}deg)`,
                            filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.3))'
                        }}
                    >
                         <RouletteWheel prizes={displayPrizes} />
                    </div>
                </div>
             </div>

            {!prize ? (
                <div className="flex flex-col items-center w-full">
                    <button
                        onClick={handleSpin}
                        disabled={isSpinning}
                        className="w-full font-heading bg-yellow-500 text-gray-900 text-2xl px-12 py-3 rounded-full hover:bg-yellow-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/30 disabled:bg-gray-500 disabled:cursor-not-allowed active:scale-95"
                    >
                        {isSpinning ? 'GIRANDO...' : 'GIRAR ROLETA'}
                    </button>
                    <button onClick={onNavigateToMenu} className="mt-4 text-gray-300 hover:text-white transition-colors">
                        Ir para o cardápio
                    </button>
                </div>
            ) : (
                <div className="flex flex-col items-center w-full">
                    {!isLoser ? (
                        <button
                            onClick={handleClaimPrize}
                            className="w-full font-heading bg-yellow-500 text-gray-900 text-2xl px-12 py-3 rounded-full hover:bg-yellow-400 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/30 active:scale-95 flex items-center justify-center"
                        >
                            <WhatsAppIcon />
                            <span className="ml-3">RESGATAR PRÊMIO</span>
                        </button>
                    ) : (
                         <button
                            disabled
                            className="w-full font-heading bg-gray-600 text-gray-400 text-2xl px-12 py-3 rounded-full cursor-not-allowed"
                        >
                           Não desanime!
                        </button>
                    )}
                    <button onClick={onNavigateToMenu} className="mt-4 text-gray-300 hover:text-white transition-colors">
                        Ir para o cardápio
                    </button>
                </div>
            )}
          </div>
        </div>
    </section>
  );
};

export default VipHome;
