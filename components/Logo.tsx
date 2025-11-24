
import React from 'react';

interface LogoProps {
    src: string;
}

export const Logo: React.FC<LogoProps> = ({ src }) => (
    <img 
        src={src} 
        alt="Dony Burguers Logo" 
        className="w-full h-full object-contain"
    />
);
