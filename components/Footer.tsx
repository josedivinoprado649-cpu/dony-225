/**
 * Author: José Divino Prado
 */

import React from 'react';
import { Logo } from './Logo';

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
  </svg>
);

const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.269.655 4.388 1.919 6.223l-1.288 4.725 4.885-1.284z"></path>
  </svg>
);

const CheckBadgeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

interface FooterProps {
  onAdminAccessClick: () => void;
  onHistoryClick: () => void;
  logoUrl: string;
}

const Footer: React.FC<FooterProps> = ({ onAdminAccessClick, onHistoryClick, logoUrl }) => {
  return (
    <footer className="bg-black py-10 border-t border-gray-800">
      <div className="container mx-auto px-6 text-center text-gray-400">
        <div className="flex justify-center mb-6">
            <div className="w-24 h-24">
                <Logo src={logoUrl} />
            </div>
        </div>
        <div className="flex justify-center space-x-6 mb-8">
          <a href="#" className="text-gray-400 hover:text-yellow-500 transition-colors duration-300">
            <InstagramIcon />
          </a>
          <a href="#" className="text-gray-400 hover:text-yellow-500 transition-colors duration-300">
            <WhatsAppIcon />
          </a>
        </div>
        <p className="flex items-center justify-center gap-2">
            &copy; {new Date().getFullYear()} Dony Burguers.
            <span className="flex items-center text-xs bg-gray-900 border border-gray-700 rounded-full px-2 py-0.5 text-gray-500">
                <CheckBadgeIcon />
                <span className="ml-1">v1.0 Online</span>
            </span>
        </p>
        <div className="mt-6 flex flex-col sm:flex-row justify-center items-center space-y-3 sm:space-y-0 sm:space-x-6">
          <button onClick={onHistoryClick} className="text-sm text-gray-400 hover:text-yellow-500 transition-colors">
            Nossa História
          </button>
          <span className="hidden sm:inline text-gray-600">|</span>
          <button onClick={onAdminAccessClick} className="text-xs text-gray-600 hover:text-yellow-500 transition-colors">
            Acesso Restrito
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;