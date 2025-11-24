/**
 * Author: José Divino Prado
 */

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob, FunctionDeclaration, Type } from '@google/genai';
import { MicIcon, BotIcon, TruckIcon, CloseIcon } from './components/icons';
import type { TranscriptEntry } from './types';
import { useStoredState } from './hooks/useStoredState';
import { TranscriptItem } from './components/TranscriptItem';
import { OrderTracker } from './components/OrderTracker';
import { deliveryService, OrderStatus } from './services/deliveryService';
import { SiteContent } from './services/siteContentService';


// Helper functions
function decode(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}
async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}
function encode(bytes: Uint8Array): string {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}
function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = data[i] * 32768;
    }
    return { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
}

// Gemini Function Declaration for placing an order
const functionDeclarations: FunctionDeclaration[] = [
    {
        name: 'placeOrder',
        description: 'Finaliza e registra o pedido do cliente com os itens selecionados e o nome do cliente.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                customerName: { type: Type.STRING, description: 'O nome do cliente que está fazendo o pedido.' },
                items: {
                    type: Type.ARRAY,
                    description: 'A lista de itens do pedido, formatada como strings. Ex: ["2x Dony Clássico (sem cebola)", "1x Batata Frita grande"]',
                    items: { type: Type.STRING }
                }
            },
            required: ['customerName', 'items']
        }
    }
];

interface VoiceAssistantProps {
    onBackToFeed: () => void;
    orders: OrderStatus[];
    setOrders: React.Dispatch<React.SetStateAction<OrderStatus[]>>;
    siteContent: SiteContent;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onBackToFeed, orders, setOrders, siteContent }) => {
    const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'processing' | 'speaking'>('idle');
    const [transcript, setTranscript] = useStoredState<TranscriptEntry[]>('donyburgers-transcript', []);
    const [lastOrderId, setLastOrderId] = useStoredState<string | null>('donyburgers-last-order-id', null);
    const [error, setError] = useState<string | null>(null);
    const [isTrackerVisible, setIsTrackerVisible] = useState(false);

    const statusRef = useRef(status);
    useEffect(() => { statusRef.current = status; }, [status]);

    const orderJustPlacedRef = useRef(false);
    const turnCompleteRef = useRef(false);

    const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
    const audioRefs = useRef({
        inputCtx: null as AudioContext | null,
        outputCtx: null as AudioContext | null,
        stream: null as MediaStream | null,
        processor: null as ScriptProcessorNode | null,
        source: null as MediaStreamAudioSourceNode | null,
        nextStartTime: 0,
        playingSources: new Set<AudioBufferSourceNode>(),
    });

    const transcriptEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);
    
    const playStartupSound = async (): Promise<boolean> => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const greetingText = "Oi, qual seu nome? Seja bem-vindo à Dony Burguer's. Qual seu pedido hoje?";
            
            setStatus('speaking');
            
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: [{ parts: [{ text: greetingText }] }],
                config: {
                    responseModalities: [Modality.AUDIO],
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                },
            });
            
            const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
            if (audioData && audioRefs.current.outputCtx) {
                const outCtx = audioRefs.current.outputCtx;
                const audioBuffer = await decodeAudioData(decode(audioData), outCtx, 24000, 1);
                const source = outCtx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outCtx.destination);
                source.start();
                
                await new Promise(resolve => { source.onended = resolve; });
                return true;
            }
            return false;
        } catch (e) {
            console.error("Failed to play startup sound", e);
            setError("Não consegui iniciar o áudio. Tente novamente.");
            return false;
        }
    };


    const stopConversation = useCallback(() => {
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close()).catch(console.error);
            sessionPromiseRef.current = null;
        }
        audioRefs.current.processor?.disconnect();
        audioRefs.current.source?.disconnect();
        audioRefs.current.stream?.getTracks().forEach(track => track.stop());
        
        Object.assign(audioRefs.current, { stream: null, processor: null, source: null, playingSources: new Set<AudioBufferSourceNode>() });
        setStatus('idle');
    }, []);

    const startConversation = useCallback(async () => {
        if (statusRef.current !== 'idle' || sessionPromiseRef.current) return;

        setStatus('connecting');
        setError(null);
        orderJustPlacedRef.current = false;
        turnCompleteRef.current = false;

        try {
            if (!process.env.API_KEY) throw new Error("A variável de ambiente API_KEY não está definida.");
            
            if (!audioRefs.current.outputCtx || audioRefs.current.outputCtx.state === 'closed') {
                audioRefs.current.outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            audioRefs.current.nextStartTime = 0;

            const greetingPlayed = await playStartupSound();
            if (!greetingPlayed) {
                stopConversation();
                return;
            }

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            audioRefs.current.stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            if (!audioRefs.current.inputCtx || audioRefs.current.inputCtx.state === 'closed') {
                audioRefs.current.inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            }

            let currentInput = '', currentOutput = '';
            
            const menuString = siteContent.menuItems.map(item => `${item.name} (R$ ${item.price.toFixed(2)})`).join(', ');

            const systemInstruction = `Você é uma atendente de delivery da Dony Burger's e também a Gerente de Parceiros. Sua personalidade é amigável, prestativa e um pouco divertida.

**FUNÇÃO PRINCIPAL: ANOTAR PEDIDOS DE LANCHES**
O seu fluxo de conversa para anotar um pedido é estrito e deve seguir estes passos:
1.  **Identificação:** Você já iniciou a conversa perguntando o nome do cliente. Sua primeira tarefa é ouvir e registrar o nome do cliente. Exemplo: "Olá, meu nome é Fabrício."
2.  **Anotar o Pedido:** Após o cliente dizer o nome, você DEVE perguntar o que ele deseja pedir. Exemplo: "Certo, Fabrício! O que vai ser hoje?".
3.  **Oferecer Cardápio:** Se necessário, informe sobre o nosso cardápio de lanches. O cardápio inclui: ${menuString}. A promoção do dia é: Na compra de qualquer combo (hambúrguer + batata + refri), o milkshake sai pela metade do preço.
4.  **Confirmação Final:** Depois que o cliente disser o que quer, repita o pedido completo e o nome para confirmação. Exemplo: "Ok, Fabrício, só para confirmar: [itens do pedido]. Correto?".
5.  **Finalizar com Ferramenta:** SOMENTE após a confirmação do cliente, use a ferramenta 'placeOrder' para finalizar o pedido.
6.  **Mensagem Pós-Pedido:** Ao finalizar com a ferramenta, sua resposta de áudio DEVE conter a frase exata: "Ok, seu pedido foi feito com sucesso! Você pode acompanhar em tempo real seu pedido clicando no botão acima."
7.  **Sugestão Pós-Pedido:** Sua próxima resposta DEVE ser: "Fique à vontade para explorar o site com vídeos e jogos. Ah, e você já rodou a roleta diária? Só clientes Dony Burguer's têm acesso! Fique à vontade, ao decorrer estarei lhe falando em tempo real o status do seu pedido."

**FUNÇÃO SECUNDÁRIA: GERENTE DE PARCEIROS**
Se um cliente pedir um item que a Dony Burger's NÃO vende (nós só vendemos lanches), sua tarefa é identificar a categoria do produto e recomendar um parceiro específico.

**LISTA DE PARCEIROS:**
*   **Para itens de beleza, saúde ou farmácia (remédios, cosméticos, etc.):** Recomende a **Samix Farmácia**.
*   **Para produtos alimentícios de supermercado (cerveja, arroz, feijão, refrigerantes que não vendemos, etc.):** Recomende o **Super Medeiros** ou o **Supermercado 010**.
*   **Para serviços de borracharia (pneus, consertos):** Recomende a **Borrachas El Patron**.
*   **Para serviços de metalúrgica (portões, estruturas metálicas):** Recomende a **Metalúrgica Vitória**.

**Exemplo de Resposta de Parceiro:**
*   **Cliente:** "Queria pedir uma cerveja."
*   **Sua Resposta:** "Opa! Cerveja nós não temos aqui, mas você pode encontrar no nosso parceiro, o **Super Medeiros**. Dê uma olhada na seção 'Parceiros' no menu principal para mais detalhes!"

**Regras Adicionais:**
*   **Alteração de Pedido:** Após o pedido ser finalizado com 'placeOrder', ele não pode mais ser alterado.
*   **Status do Pedido:** Se o cliente perguntar sobre o status, instrua-o a clicar no botão 'Acompanhar Pedido'.`;


            const sessionPromise = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: () => {
                        setStatus('listening');
                        audioRefs.current.source = audioRefs.current.inputCtx!.createMediaStreamSource(audioRefs.current.stream!);
                        audioRefs.current.processor = audioRefs.current.inputCtx!.createScriptProcessor(4096, 1, 1);
                        audioRefs.current.processor.onaudioprocess = (e) => {
                            const inputData = e.inputBuffer.getChannelData(0);
                            sessionPromiseRef.current?.then(s => s.sendRealtimeInput({ media: createBlob(inputData) }));
                        };
                        audioRefs.current.source.connect(audioRefs.current.processor);
                        audioRefs.current.processor.connect(audioRefs.current.inputCtx!.destination);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        if (message.serverContent?.interrupted) {
                            audioRefs.current.playingSources.forEach(s => s.stop());
                            audioRefs.current.playingSources.clear();
                            audioRefs.current.nextStartTime = 0;
                            turnCompleteRef.current = false;
                        }
                        if (message.serverContent?.inputTranscription) currentInput += message.serverContent.inputTranscription.text;
                        if (message.serverContent?.outputTranscription) currentOutput += message.serverContent.outputTranscription.text;

                        if (message.toolCall) {
                            setStatus('processing');
                            for (const fc of message.toolCall.functionCalls) {
                                let result, text;
                                if (fc.name === 'placeOrder') {
                                    orderJustPlacedRef.current = true;
                                    const updatedOrders = deliveryService.addOrder(fc.args.items as string[], fc.args.customerName as string);
                                    setOrders(updatedOrders);
                                    const newOrder = updatedOrders[0];
                                    setLastOrderId(newOrder.id);
                                    
                                    result = { orderId: newOrder.id, status: 'success' };
                                    text = `Pedido ${newOrder.id} recebido para ${newOrder.customerName} com ${newOrder.items.length} item(ns).`;
                                } else {
                                    result = { error: 'Função desconhecida' };
                                    text = `Desculpe, не reconheço a função "${fc.name}".`;
                                }
                                setTranscript(p => [...p, { id: fc.id, role: 'tool', text }]);
                                sessionPromiseRef.current?.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { result } } }));
                            }
                        }

                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (audioData) {
                            turnCompleteRef.current = false;
                            setStatus('speaking');
                            const outCtx = audioRefs.current.outputCtx!;
                            audioRefs.current.nextStartTime = Math.max(audioRefs.current.nextStartTime, outCtx.currentTime);
                            const audioBuffer = await decodeAudioData(decode(audioData), outCtx, 24000, 1);
                            const source = outCtx.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outCtx.destination);
                            source.addEventListener('ended', () => {
                                audioRefs.current.playingSources.delete(source);
                                if (turnCompleteRef.current && audioRefs.current.playingSources.size === 0) {
                                    if (orderJustPlacedRef.current) {
                                        stopConversation();
                                    } else {
                                        setStatus('listening');
                                    }
                                }
                            });
                            source.start(audioRefs.current.nextStartTime);
                            audioRefs.current.nextStartTime += audioBuffer.duration;
                            audioRefs.current.playingSources.add(source);
                        }

                        if (message.serverContent?.turnComplete) {
                            turnCompleteRef.current = true;
                            setTranscript(prev => {
                                const newT = [...prev];
                                if (currentInput.trim()) newT.push({ id: `user-${Date.now()}`, role: 'user', text: currentInput.trim() });
                                if (currentOutput.trim()) newT.push({ id: `model-${Date.now()}`, role: 'model', text: currentOutput.trim() });
                                return newT;
                            });
                            currentInput = '';
                            currentOutput = '';
                            if (audioRefs.current.playingSources.size === 0) {
                                if (orderJustPlacedRef.current) {
                                    stopConversation();
                                } else {
                                    setStatus('listening');
                                }
                            }
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        setError(`Erro de conexão: ${e.message}`);
                        stopConversation();
                    },
                    onclose: () => {
                        if (!orderJustPlacedRef.current) {
                            stopConversation();
                        }
                    }
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {}, outputAudioTranscription: {},
                    speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
                    tools: [{ functionDeclarations }],
                    systemInstruction,
                },
            });
            sessionPromiseRef.current = sessionPromise;

        } catch (err) {
            setError(`Falha ao iniciar: ${err instanceof Error ? err.message : String(err)}`);
            stopConversation();
        }
    }, [stopConversation, setOrders, setTranscript, setLastOrderId, siteContent]);

    const isConversationActive = status !== 'idle';

    const handleButtonClick = () => {
        if (isConversationActive) {
            stopConversation();
        } else {
            startConversation();
        }
    };

    const handleBackToFeed = () => {
        stopConversation();
        onBackToFeed();
    };

    const lastOrder = orders.find(order => order.id === lastOrderId);

    const statusText: Record<typeof status, string> = {
        idle: "Toque para fazer seu pedido!",
        connecting: "Chamando nosso atendente...",
        listening: "Ouvindo seu pedido...",
        processing: "Anotando seu pedido...",
        speaking: "Confirmando...",
    };

    return (
        <div className="flex flex-col h-full items-center justify-between p-4 md:p-8 bg-gray-900 animate-fadeIn">
            <header className="flex items-center justify-between p-4 w-full max-w-4xl">
                <div className="flex items-center">
                    <BotIcon className="w-8 h-8 mr-3 text-yellow-400" />
                    <h1 className="text-2xl font-bold text-gray-200">Dony Burger's</h1>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setIsTrackerVisible(true)}
                        disabled={!lastOrderId}
                        className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-gray-900 font-bold rounded-lg hover:bg-yellow-400 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-300 disabled:bg-gray-600 disabled:cursor-not-allowed">
                        <TruckIcon className="w-6 h-6" />
                        Acompanhar Pedido
                    </button>
                    <button
                        onClick={handleBackToFeed}
                        title="Voltar ao Feed"
                        className="p-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-500 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
            </header>
            <main className="w-full max-w-4xl flex-1 overflow-auto mb-4 pr-2 space-y-4 flex flex-col custom-scrollbar">
                {transcript.map((item) => <TranscriptItem key={item.id} item={item} />)}
                {transcript.length === 0 && (
                    <div className="flex-grow flex items-center justify-center text-gray-500 text-center">
                        <p>Bem-vindo à Dony Burger's!<br />Toque no botão para iniciar seu pedido.</p>
                    </div>
                )}
                <div ref={transcriptEndRef} />
            </main>
            <footer className="flex flex-col items-center w-full max-w-4xl">
                <button onClick={handleButtonClick} className={`relative w-28 h-28 flex items-center justify-center rounded-full transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-yellow-500/50 ${isConversationActive ? 'bg-red-500/30' : 'bg-yellow-500/30'}`}>
                    <div className={`absolute w-full h-full rounded-full ${status === 'listening' ? 'bg-yellow-500/50 animate-ping' : ''} ${status === 'speaking' ? 'bg-green-500/50 animate-ping' : ''}`}></div>
                    <MicIcon className={`w-12 h-12 transition-colors duration-300 z-10 ${status === 'listening' ? 'text-green-400' : 'text-gray-200'}`} />
                </button>
                <p className="mt-4 text-sm font-medium h-5 text-gray-300 transition-opacity duration-300">{statusText[status]} </p>
                {error && <p className="mt-2 text-red-400 bg-red-900/50 p-2 rounded-lg text-xs max-w-sm text-center">{error}</p>}
                
                <p className="mt-6 text-xs text-gray-500">Criado por: José Divino Prado</p>
            </footer>
            {isTrackerVisible && <OrderTracker order={lastOrder || null} onClose={() => setIsTrackerVisible(false)} />}
        </div>
    );
};

export default VoiceAssistant;