import React from 'react';
import type { TranscriptEntry } from '../types';
import { BotIcon } from './icons';

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);
const ToolIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

interface TranscriptItemProps {
    item: TranscriptEntry;
}

export const TranscriptItem: React.FC<TranscriptItemProps> = ({ item }) => {
    const isUser = item.role === 'user';
    const isModel = item.role === 'model';
    const isTool = item.role === 'tool';

    const alignment = isUser ? 'justify-end' : 'justify-start';
    const colors = isUser ? 'bg-yellow-500 text-gray-900' : isModel ? 'bg-gray-700 text-gray-200' : 'bg-blue-800 text-blue-200';
    const icon = isUser ? <UserIcon /> : isModel ? <BotIcon className="w-6 h-6" /> : <ToolIcon />;

    return (
        <div className={`flex items-start gap-3 ${alignment}`}>
            {!isUser && <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isModel ? 'bg-gray-600' : 'bg-blue-900'}`}>{icon}</div>}
            <div className={`max-w-md md:max-w-lg rounded-xl px-4 py-2 ${colors}`}>
                <p className="text-sm whitespace-pre-wrap">{item.text}</p>
            </div>
        </div>
    );
};
