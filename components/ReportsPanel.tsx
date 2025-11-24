
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat, FunctionDeclaration, Type, Part } from '@google/genai';

// Icons
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const MicIcon = ({ isListening }: { isListening: boolean }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${isListening ? 'text-red-500 animate-pulse' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-14 0m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" /></svg>;

interface Message {
    sender: 'user' | 'bot';
    text: string;
}

interface ReportsPanelProps {
    sheetData: string[][];
    setSheetData: React.Dispatch<React.SetStateAction<string[][]>>;
    onBackToAdmin: () => void;
}

// Tool declaration for Gemini to update quantity by product name
const updateProductQuantityDeclaration: FunctionDeclaration = {
    name: 'updateProductQuantity',
    parameters: {
        type: Type.OBJECT,
        description: 'SOMA uma quantidade ao estoque de um produto existente na planilha. Use isso quando o usuário pedir para adicionar, colocar ou anotar um valor a um produto. A lista de produtos é fixa.',
        properties: {
            productName: { type: Type.STRING, description: 'O nome do produto a ser atualizado (ex: "kikao", "pastel"). Deve ser um dos produtos da lista.' },
            quantity: { type: Type.STRING, description: 'A quantidade a ser SOMADA ao estoque do produto. A ferramenta fará o cálculo da soma.' },
        },
        required: ['productName', 'quantity'],
    },
};

// Tool declaration for Gemini to get inventory
const getInventoryDataDeclaration: FunctionDeclaration = {
    name: 'getInventoryData',
    parameters: {
        type: Type.OBJECT,
        description: 'Obtém um resumo do inventário atual da planilha, retornando um objeto JSON com os nomes dos itens e suas quantidades totais.',
        properties: {},
        required: [],
    },
};


const ReportsPanel: React.FC<ReportsPanelProps> = ({ sheetData, setSheetData, onBackToAdmin }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [micEnabled, setMicEnabled] = useState(true); // Mic is enabled by default
    const micEnabledRef = useRef(micEnabled);
    const [chat, setChat] = useState<Chat | null>(null);
    const recognitionRef = useRef<any>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [isAwake, setIsAwake] = useState(false);
    const isAwakeRef = useRef(isAwake);

    // Keep refs in sync with state to avoid stale closures
    useEffect(() => {
        micEnabledRef.current = micEnabled;
    }, [micEnabled]);

    useEffect(() => {
        isAwakeRef.current = isAwake;
    }, [isAwake]);

    // Setup Gemini Chat and Speech Recognition
    useEffect(() => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const systemInstruction = `Você é o Assistente de Estoque, o assistente pessoal de José Divino. Sua única função é atualizar o estoque de uma planilha com 5 produtos fixos: 'kikao', 'X-Salada', 'pastel', 'Ref. 1L', 'Ref. 250ml'.
Você tem uma ferramenta, \`updateProductQuantity\`, que SEMPRE SOMA a quantidade ao estoque existente.
Quando o usuário disser "adicione 30 kikao" ou "coloque 50 pastel", sua tarefa é chamar a ferramenta \`updateProductQuantity\` com o nome do produto ('kikao') e a quantidade exata que ele mencionou ('30').
**IMPORTANTE: NÃO FAÇA NENHUM CÁLCULO.** A ferramenta faz a soma automaticamente. Apenas extraia o nome do produto e o número da fala do usuário e passe para a ferramenta.
Se o usuário pedir um resumo, use a ferramenta \`getInventoryData\`.
Após uma atualização bem-sucedida, sua única resposta deve ser "Anotado. Algo mais?".
Se o usuário mencionar um produto que não está na lista, informe que o produto não existe e liste os produtos válidos.`;

            const newChat = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: systemInstruction,
                    tools: [{ functionDeclarations: [updateProductQuantityDeclaration, getInventoryDataDeclaration] }],
                },
            });
            setChat(newChat);
            setMessages([{ sender: 'bot', text: "Olá, Sr. José. Diga 'Ok, Assistente' para começar." }]);
        } catch (error) {
            console.error("Error initializing Gemini Chat:", error);
            let errorMessage = "Desculpe, estou com problemas para me conectar.";
            if (error instanceof Error && error.message.toLowerCase().includes('permission denied')) {
                errorMessage = "Falha na conexão com o assistente de relatórios. Verifique as permissões e a configuração.";
            }
            setMessages([{ sender: 'bot', text: errorMessage }]);
        }
        
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.lang = 'pt-BR';
            recognitionRef.current.interimResults = false;

            recognitionRef.current.onstart = () => setIsListening(true);
            recognitionRef.current.onend = () => {
                setIsListening(false);
                // Auto-restart if it wasn't manually stopped
                if (micEnabledRef.current) {
                    try {
                        recognitionRef.current.start();
                    } catch (e) {
                        console.log("Could not restart speech recognition", e);
                    }
                }
            };
            recognitionRef.current.onerror = (event: any) => {
                console.error('Speech recognition error:', event.error);
                setIsListening(false); // onend will handle restart
            };
            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript.trim().toLowerCase();
                const wakeWord = 'ok assistente';

                if (isAwakeRef.current) {
                    // Was waiting for a command, now we have it.
                    handleSendMessage(transcript);
                    setIsAwake(false);
                } else if (transcript.startsWith(wakeWord)) {
                    const command = transcript.substring(wakeWord.length).trim();
                    if (command) {
                        // Command was included with wake word.
                        handleSendMessage(command);
                    } else {
                        // Just the wake word. Awaken and prompt.
                        setIsAwake(true);
                        setMessages(prev => [...prev, { sender: 'bot', text: 'Pois não, Sr. José?' }]);
                    }
                }
                // If not awake and not the wake word, do nothing.
            };

            // Start listening automatically
            try {
                recognitionRef.current.start();
            } catch(e) {
                console.error("Speech recognition could not start.", e);
                setMessages(prev => [...prev, { sender: 'bot', text: 'Não foi possível iniciar o microfone. Verifique as permissões do navegador.' }])
            }
        }

        return () => {
            // Cleanup on unmount
            if (recognitionRef.current) {
                micEnabledRef.current = false; // Prevent restart on unmount
                recognitionRef.current.onend = null; // Remove handler to be safe
                recognitionRef.current.stop();
            }
        };
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);
    
    const handleSendMessage = async (text: string) => {
        if (!text.trim() || isLoading || !chat) return;

        const userMessage: Message = { sender: 'user', text };
        setMessages(prev => [...prev, userMessage]);
        setInput(''); // Clear input after sending
        setIsLoading(true);

        try {
            // FIX: Pass the message in the correct object format.
            const response = await chat.sendMessage({ message: userMessage.text });
            
            if (response.functionCalls && response.functionCalls.length > 0) {
                const isUpdateCall = response.functionCalls?.some(fc => fc.name === 'updateProductQuantity');
                if (isUpdateCall) {
                    setMessages(prev => [...prev, { sender: 'bot', text: "Um momento, Sr. José. Anotando..." }]);
                }

                const functionResponseParts: Part[] = response.functionCalls.map(functionCall => {
                    const { name, args } = functionCall;
                    let resultText = '';
                    if (name === 'updateProductQuantity') {
                        resultText = handleUpdateProductQuantityFromTool(args.productName as string, args.quantity as string);
                    } else if (name === 'getInventoryData') {
                        resultText = handleGetInventoryData();
                    } else { 
                        resultText = `Função desconhecida: ${name}`; 
                    }
                    return {
                        functionResponse: {
                            name: functionCall.name,
                            response: { result: resultText },
                        },
                    };
                });

                // FIX: Pass the function response parts in the correct object format.
                const finalResponse = await chat.sendMessage({ message: functionResponseParts });
                if (finalResponse.text) {
                    setMessages(prev => [...prev, { sender: 'bot', text: finalResponse.text }]);
                }
            } else if (response.text) {
                setMessages(prev => [...prev, { sender: 'bot', text: response.text }]);
            } else {
                setMessages(prev => [...prev, { sender: 'bot', text: "Não entendi o que você quis dizer." }]);
            }
        } catch (error) {
            console.error("Error sending message:", error);
            let errorMessageText = "Ops! Algo deu errado. Por favor, tente novamente.";
            if (error instanceof Error) {
                const lowerCaseError = error.message.toLowerCase();
                if (lowerCaseError.includes('quota')) {
                    errorMessageText = "A cota da API foi excedida. Por favor, verifique seu plano de faturamento no Google AI Studio ou tente novamente mais tarde.";
                } else if (lowerCaseError.includes('permission denied') || lowerCaseError.includes('api key not valid')) {
                    errorMessageText = "Desculpe, há um problema com a chave da API. Verifique se ela está configurada corretamente e tente novamente.";
                }
            }
            setMessages(prev => [...prev, { sender: 'bot', text: errorMessageText }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleManualCellChange = (rowIndex: number, colIndex: number, value: string) => {
        setSheetData(prevData => {
            const newData = [...prevData.map(r => [...r])];
            newData[rowIndex][colIndex] = value;
            return newData;
        });
    };
    
    const handleUpdateProductQuantityFromTool = (productName: string, quantity: string | number): string => {
        const lowerCaseProductName = productName.trim().toLowerCase();
        const quantityToAdd = parseInt(String(quantity), 10);
    
        if (isNaN(quantityToAdd)) {
            return `Erro: A quantidade "${quantity}" não é um número válido.`;
        }
    
        const productRowIndex = sheetData.findIndex((row, index) => index > 0 && row[0].trim().toLowerCase() === lowerCaseProductName);
    
        if (productRowIndex !== -1) {
            const currentQuantity = parseInt(sheetData[productRowIndex][1], 10) || 0;
            const newTotal = currentQuantity + quantityToAdd;
    
            setSheetData(prevData => {
                const newData = [...prevData.map(r => [...r])];
                newData[productRowIndex][1] = String(newTotal);
                return newData;
            });
            return `Ok, ${quantityToAdd} unidades de ${productName} adicionadas. O total agora é ${newTotal}.`;
        }
        
        const validProducts = sheetData.slice(1).map(row => row[0]).join(', ');
        return `Erro: Produto "${productName}" não encontrado. Os produtos válidos são: ${validProducts}.`;
    };

    const handleGetInventoryData = (): string => {
        const inventory: { [key: string]: number } = {};
        sheetData.slice(1).forEach(row => { // Skip header row
            const itemName = row[0]?.trim().toLowerCase();
            const quantityStr = row[1]?.trim();
            if (itemName && quantityStr) {
                const quantity = parseInt(quantityStr, 10);
                if (!isNaN(quantity)) {
                    inventory[itemName] = (inventory[itemName] || 0) + quantity;
                }
            }
        });

        if (Object.keys(inventory).length === 0) {
            return JSON.stringify({ message: "Nenhum item com quantidade foi encontrado no estoque." });
        }
        
        return JSON.stringify(inventory);
    };

    const handleMicClick = () => {
        if (!recognitionRef.current) return;
        
        setMicEnabled(prev => {
            const newState = !prev;
            if (newState) {
                recognitionRef.current.start();
            } else {
                recognitionRef.current.stop();
            }
            return newState;
        });
    };

    return (
        <div className="flex flex-col h-screen bg-gray-800 text-white">
            <header className="flex-shrink-0 bg-gray-900 p-4 flex items-center shadow-md">
                <button onClick={onBackToAdmin} className="text-yellow-500 hover:text-yellow-400 p-2 rounded-full transition-colors mr-4" aria-label="Voltar ao painel de controle">
                    <BackIcon />
                </button>
                <div>
                    <h1 className="font-heading text-2xl text-yellow-500">Relatório de Estoque</h1>
                    <p className="text-sm text-gray-400">Gerenciado pelo Assistente de Estoque</p>
                </div>
            </header>

            <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                {/* Spreadsheet */}
                <div className="flex-1 p-4 overflow-auto">
                    <div className="bg-gray-900 p-2 rounded-lg border border-gray-700 min-w-[600px]">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="border-b-2 border-gray-700">
                                    <th className="p-2 w-12 text-center font-bold text-yellow-500" aria-label="Número da linha"></th>
                                    {sheetData[0].map((header, index) => (
                                        <th key={header} className="p-2 text-center font-bold text-yellow-500">{header}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {sheetData.slice(1).map((row, rowIndex) => (
                                    <tr key={rowIndex} className="hover:bg-gray-800/50">
                                        <td className="p-2 w-12 text-center font-bold text-yellow-500 border border-gray-700">{rowIndex + 2}</td>
                                        {row.map((cell, colIndex) => (
                                            <td 
                                                key={colIndex} 
                                                contentEditable={colIndex > 0} // Only quantity and notes are editable manually
                                                suppressContentEditableWarning
                                                onBlur={(e) => handleManualCellChange(rowIndex + 1, colIndex, e.currentTarget.innerText)}
                                                className={`p-2 border border-gray-700 min-w-[150px] text-yellow-500 ${colIndex > 0 ? 'focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-500' : ''}`}
                                            >
                                                {cell}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Chat Panel */}
                <div className="lg:w-1/3 lg:max-w-md w-full bg-gray-900 flex flex-col border-t-2 lg:border-t-0 lg:border-l-2 border-gray-700 h-1/2 lg:h-full">
                    <div className="flex-1 p-4 overflow-y-auto space-y-4">
                         {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs md:max-w-sm rounded-xl px-4 py-2 ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                </div>
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-gray-700 text-gray-200 rounded-xl px-4 py-2 rounded-bl-none">
                                    <div className="flex items-center space-x-1">
                                      <span className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce [animation-delay:0s]"></span>
                                      <span className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                      <span className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }} className="p-4 border-t border-gray-700 flex items-center bg-gray-800">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isAwake ? "Ouvindo seu comando..." : "Diga 'Ok, Assistente' para começar."}
                            className="flex-1 bg-gray-700 border border-gray-600 rounded-full py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            disabled={isLoading}
                        />
                        <button type="button" onClick={handleMicClick} disabled={!recognitionRef.current} className="mx-2 text-yellow-500 hover:text-yellow-400 disabled:text-gray-500 transition-colors" aria-label="Ativar ou desativar microfone">
                            <MicIcon isListening={isListening} />
                        </button>
                        <button type="submit" disabled={isLoading || !input.trim()} className="text-yellow-500 hover:text-yellow-400 disabled:text-gray-500 transition-colors" aria-label="Enviar mensagem">
                            <SendIcon />
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default ReportsPanel;
