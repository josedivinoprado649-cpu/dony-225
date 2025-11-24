import React from 'react';

const Hero: React.FC = () => {
  return (
    <section id="hero" className="h-screen w-full relative flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-black opacity-60 z-10"></div>
      <video 
        src="https://assets.mixkit.co/videos/preview/mixkit-chef-slicing-a-big-burger-4357-large.mp4" 
        autoPlay 
        loop 
        muted 
        playsInline
        className="absolute z-0 w-auto min-w-full min-h-full max-w-none object-cover"
      ></video>
      <div className="relative z-20 text-center flex flex-col items-center px-4">
        <img 
            src="https://i.ibb.co/x1bCDLp/dony-burgers-logo.png" 
            alt="Dony Burgers Logo" 
            className="w-full max-w-sm mb-10"
            style={{ filter: 'drop-shadow(0 5px 15px rgba(0,0,0,0.7))' }}
        />
        <a 
          href="#menu"
          className="font-heading bg-yellow-500 text-gray-900 text-2xl px-12 py-3 rounded-full hover:bg-yellow-400 transition-colors duration-300 transform hover:scale-105"
        >
          VER CARDÁPIO
        </a>
      </div>
    </section>
  );
};

export default Hero;