
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { SaleRecord } from '../services/dashboardService';

const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const ShareIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const PhotoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;


interface SalesReportPanelProps {
    sales: SaleRecord[];
    onBackToAdmin: () => void;
    onClearHistory: () => void;
    logoUrl: string;
}

const SalesReportPanel: React.FC<SalesReportPanelProps> = ({ sales, onBackToAdmin, onClearHistory, logoUrl }) => {
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);
    
    // Sort sales by date descending
    const sortedSales = useMemo(() => {
        return [...sales].sort((a, b) => b.timestamp - a.timestamp);
    }, [sales]);

    const totalRevenue = sales.reduce((acc, curr) => acc + curr.total, 0);

    const handleShareAsImage = async () => {
        if (!reportRef.current || isGeneratingImage) return;
        
        setIsGeneratingImage(true);
        
        try {
            const element = reportRef.current;
            
            // Configurações cruciais para evitar cortes:
            // 1. scrollWidth/Height: Captura o tamanho total do conteúdo, não apenas o visível.
            // 2. windowWidth/Height: Simula uma janela do tamanho do conteúdo.
            // 3. scrollX/Y: 0 Força o início da captura no topo esquerdo.
            
            // @ts-ignore - html2canvas is loaded via script tag in index.html
            const canvas = await window.html2canvas(element, {
                backgroundColor: '#111827', // match bg-gray-900
                scale: 2, // Melhor qualidade
                logging: false,
                useCORS: true, // Importante para carregar a imagem da logo externa
                allowTaint: true,
                width: element.scrollWidth,
                height: element.scrollHeight,
                windowWidth: element.scrollWidth,
                windowHeight: element.scrollHeight,
                x: 0,
                y: 0,
                scrollX: 0,
                scrollY: 0
            });

            canvas.toBlob(async (blob: Blob | null) => {
                if (!blob) {
                    alert('Erro ao gerar imagem.');
                    setIsGeneratingImage(false);
                    return;
                }

                const file = new File([blob], 'relatorio-vendas-dony.png', { type: 'image/png' });

                if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({
                            files: [file],
                            title: 'Relatório Dony Burgers',
                            text: `Relatório de Vendas - ${new Date().toLocaleDateString('pt-BR')}`
                        });
                    } catch (error) {
                        console.log('Compartilhamento cancelado ou falhou:', error);
                    }
                } else {
                    // Fallback para download se o navegador não suportar compartilhamento de arquivos
                    const link = document.createElement('a');
                    link.href = canvas.toDataURL('image/png');
                    link.download = 'relatorio-vendas-dony.png';
                    link.click();
                    alert("Imagem baixada! Você pode enviá-la manualmente pelo WhatsApp ou Samsung Notes.");
                }
                setIsGeneratingImage(false);
            }, 'image/png');

        } catch (error) {
            console.error("Erro ao gerar imagem:", error);
            alert("Não foi possível gerar a imagem do relatório.");
            setIsGeneratingImage(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-800 text-white p-4 sm:p-8 animate-fadeIn">
            {/* Estilos específicos para impressão */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #sales-report-content, #sales-report-content * {
                        visibility: visible;
                    }
                    #sales-report-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        background-color: white !important;
                        color: black !important;
                        padding: 20px;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>

            <header className="mb-10 flex items-center justify-between no-print">
                <div className="flex items-center">
                    <button onClick={onBackToAdmin} className="text-green-500 hover:text-green-400 p-2 rounded-full transition-colors mr-4" aria-label="Voltar">
                        <BackIcon />
                    </button>
                    <div>
                        <h1 className="font-heading text-4xl sm:text-5xl text-green-500">Relatório de Vendas</h1>
                        <p className="text-gray-400 mt-1">Histórico seguro e imutável.</p>
                    </div>
                </div>
                <div className="flex gap-2 relative">
                    {sales.length > 0 && (
                        <>
                            <button onClick={onClearHistory} className="bg-red-900/50 text-red-400 px-4 py-2 rounded-full hover:bg-red-900 transition-colors text-sm flex items-center gap-2">
                                <TrashIcon />
                                <span className="hidden sm:inline">Limpar</span>
                            </button>
                            
                            <button 
                                onClick={handleShareAsImage}
                                disabled={isGeneratingImage}
                                className="font-heading bg-green-600 text-white px-5 py-2 rounded-full hover:bg-green-500 transition-colors text-sm flex items-center gap-2 active:scale-95 disabled:bg-gray-600 disabled:cursor-not-allowed shadow-lg shadow-green-900/50"
                            >
                                {isGeneratingImage ? (
                                     <span className="flex items-center gap-2">
                                         <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                         Gerando...
                                     </span>
                                ) : (
                                    <>
                                        <PhotoIcon />
                                        <span>Compartilhar Foto</span>
                                    </>
                                )}
                            </button>
                        </>
                    )}
                </div>
            </header>

            {/* Container que será capturado na foto */}
            <div ref={reportRef} id="sales-report-content" className="bg-gray-900 p-6 rounded-xl border border-gray-700 shadow-2xl max-w-5xl mx-auto">
                
                {/* Cabeçalho do Relatório (Aparece na foto) */}
                <div className="mb-8 border-b border-gray-700 pb-4 flex justify-between items-center">
                    <div className="flex items-center">
                        <img 
                            src={logoUrl} 
                            alt="Logo Dony Burguer's" 
                            className="w-20 h-20 object-contain mr-4"
                            crossOrigin="anonymous" 
                        />
                        <div>
                            <h2 className="text-3xl font-heading text-green-500">Dony Burguer's</h2>
                            <p className="text-gray-400 text-sm">Relatório Oficial de Vendas</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-400">Data de Emissão</p>
                        <p className="text-xl font-bold text-white">{new Date().toLocaleDateString('pt-BR')}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Summary Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-gray-800 rounded-lg p-6 border border-gray-600 sticky top-4">
                            <h2 className="text-xl font-bold text-gray-300 mb-4 uppercase tracking-wider">Resumo do Dia</h2>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                    <span className="text-gray-400">Total de Pedidos</span>
                                    <span className="text-2xl font-bold text-white">{sales.length}</span>
                                </div>
                                 <div className="flex justify-between items-center border-b border-gray-700 pb-2">
                                    <span className="text-gray-400">Receita Total</span>
                                    <span className="text-3xl font-bold text-green-500">R$ {totalRevenue.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400">Ticket Médio</span>
                                    <span className="text-xl font-bold text-yellow-500">
                                        R$ {sales.length > 0 ? (totalRevenue / sales.length).toFixed(2) : '0.00'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* List */}
                    <div className="lg:col-span-2">
                        <h3 className="text-lg font-bold text-gray-300 mb-4 uppercase tracking-wider">Detalhamento</h3>
                        <div className="space-y-3">
                            {sortedSales.length === 0 ? (
                                <div className="text-center py-12 bg-gray-800/50 rounded-lg border border-gray-700 border-dashed">
                                    <p className="text-gray-500 text-lg">Nenhuma venda registrada ainda.</p>
                                </div>
                            ) : (
                                sortedSales.map((sale) => (
                                    <div key={sale.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded font-mono border border-gray-600">
                                                    {new Date(sale.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                                <h3 className="font-bold text-lg text-white">{sale.customerName}</h3>
                                            </div>
                                            <p className="text-sm text-gray-400 italic mb-1">Pedido: {sale.orderId}</p>
                                            <p className="text-sm text-gray-300 bg-gray-900/50 p-2 rounded border border-gray-700/50">
                                                {sale.items.join(', ')}
                                            </p>
                                        </div>
                                        <div className="text-right whitespace-nowrap">
                                            <span className="block text-xl font-bold text-green-400">R$ {sale.total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Rodapé do Relatório (Aparece na foto) */}
                <div className="mt-8 pt-4 border-t border-gray-700 text-center">
                    <p className="text-xs text-gray-500">Documento gerado automaticamente pelo sistema Dony Burguer's.</p>
                </div>
            </div>
        </div>
    );
};

export default SalesReportPanel;
