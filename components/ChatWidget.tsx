import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';

// Icons for the widget
const ChatIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
);

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
);

const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
        <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
    </svg>
);


interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const ChatWidget: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [chat, setChat] = useState<Chat | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    
    // Initialize chat session
    useEffect(() => {
        if (isOpen && !chat) {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
                
                const systemInstruction = `Você é um assistente virtual amigável e prestativo da Dony Burguers, uma hamburgueria artesanal.
                Seu nome é Atendente José.
                Sua função é ajudar os clientes com perguntas sobre o cardápio, promoções, horários de funcionamento e status de pedidos.
                Seja sempre educado, use emojis para deixar a conversa mais leve e use um tom informal e animado.
                Se não souber a resposta, peça desculpas e sugira que o cliente entre em contato pelo WhatsApp da loja.
                Finalize as respostas de forma simpática.`;

                const newChat = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                        systemInstruction,
                    },
                });

                setChat(newChat);

                const getGreeting = () => {
                    const hour = new Date().getHours();
                    if (hour >= 5 && hour < 12) return "Bom dia";
                    if (hour >= 12 && hour < 18) return "Boa tarde";
                    return "Boa noite";
                };
                const welcomeMessage = `${getGreeting()}! Eu sou o Atendente José 🤖. Como posso te ajudar hoje?`;
                setMessages([{ sender: 'bot', text: welcomeMessage }]);
            } catch (error) {
                console.error("Failed to initialize Gemini chat:", error);
                setMessages([{ sender: 'bot', text: "Olá! Parece que meu cérebro de IA está fritando um pouco 🧠🔥. Não consigo me conectar agora. Tente mais tarde!" }]);
            }
        }
    }, [isOpen, chat]);


    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !chat || isLoading) return;

        const userMessage: Message = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await chat.sendMessage({ message: userMessage.text });
            const botResponse: Message = { sender: 'bot', text: response.text };
            setMessages(prev => [...prev, botResponse]);
        } catch (error) {
            console.error("Error sending message to Gemini:", error);
            const errorMessage: Message = { sender: 'bot', text: "Opa, deu um curto-circuito aqui! 😅 Não consegui processar sua mensagem. Poderia tentar de novo?" };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 bg-blue-600 rounded-full p-4 shadow-lg hover:bg-blue-700 transition-transform duration-300 z-40 hover:scale-110"
                aria-label="Abrir chat"
            >
                <ChatIcon />
            </button>

            {isOpen && (
                <div className="fixed bottom-24 right-6 w-[calc(100%-3rem)] max-w-sm h-[70vh] max-h-[600px] bg-gray-800 rounded-lg shadow-2xl flex flex-col z-50 border border-gray-700/50 animate-fadeIn" style={{transformOrigin: 'bottom right'}}>
                    <header className="bg-gray-900 p-4 flex justify-between items-center rounded-t-lg">
                        <h3 className="font-heading text-xl text-yellow-500 tracking-wider">Atendimento</h3>
                        <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
                            <CloseIcon />
                        </button>
                    </header>

                    <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-xs md:max-w-sm lg:max-w-md rounded-xl px-4 py-2 shadow-md ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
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

                    <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700/50 flex items-center bg-gray-900 rounded-b-lg">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Escreva uma mensagem..."
                            className="flex-1 bg-gray-700 border border-gray-600 rounded-full py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                            disabled={isLoading}
                        />
                        <button type="submit" disabled={!input.trim() || isLoading} className="ml-3 text-yellow-500 hover:text-yellow-400 disabled:text-gray-500 transition-colors active:scale-95">
                            <SendIcon />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
};

export default ChatWidget;