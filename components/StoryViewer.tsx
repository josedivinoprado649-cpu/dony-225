import React, { useState, useEffect, useRef } from 'react';
import { SiteStory } from '../services/siteContentService';

// Icons
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);
const ChevronLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
);
const ChevronRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
);


interface StoryViewerProps {
  stories: SiteStory[];
  startIndex: number;
  onClose: () => void;
}

const STORY_DURATION = 5000; // 5 seconds

const StoryViewer: React.FC<StoryViewerProps> = ({ stories, startIndex, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<number | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const goToNext = () => {
    if (currentIndex < stories.length - 1) {
        setCurrentIndex(prev => prev + 1);
    } else {
        onClose();
    }
  };

  const goToPrev = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : 0));
  };
  
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (progressRef.current) {
        // Reset and restart animation by triggering a reflow
        const el = progressRef.current;
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
    }

    if (isPaused) {
        if (progressRef.current) progressRef.current.style.animationPlayState = 'paused';
        if (videoRef.current) videoRef.current.pause();
    } else {
        if (progressRef.current) progressRef.current.style.animationPlayState = 'running';
        if (videoRef.current) videoRef.current.play().catch(console.error);
        timerRef.current = window.setTimeout(goToNext, STORY_DURATION);
    }
    
    return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
    }
  }, [currentIndex, isPaused]);

  // Effect to handle video state when story changes
  useEffect(() => {
    if (videoRef.current) {
        videoRef.current.currentTime = 0;
    }
  }, [currentIndex]);
  
  const currentStory = stories[currentIndex];

  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 animate-fadeIn" onContextMenu={(e) => e.preventDefault()}>
        <style>
            {`
            @keyframes progress-bar-animation {
                from { width: 0%; }
                to { width: 100%; }
            }
            .progress-bar-animate {
                animation: progress-bar-animation ${STORY_DURATION / 1000}s linear;
                animation-play-state: running;
            }
            `}
        </style>
        
        {/* Main Content */}
        <div 
            className="relative w-full max-w-[400px] aspect-[9/16] bg-gray-800 rounded-lg overflow-hidden shadow-2xl select-none"
            onMouseDown={() => setIsPaused(true)}
            onMouseUp={() => setIsPaused(false)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
        >
            {/* Progress Bars */}
            <div className="absolute top-2 left-2 right-2 flex items-center space-x-1 z-20">
                {stories.map((_, index) => (
                    <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                       <div 
                         ref={index === currentIndex ? progressRef : null}
                         className={`h-full bg-white ${index < currentIndex ? 'w-full' : (index === currentIndex ? 'w-0 progress-bar-animate' : 'w-0')}`}
                       ></div>
                    </div>
                ))}
            </div>
            
            {/* Header Info */}
            <div className="absolute top-5 left-4 flex items-center space-x-3 z-20 pointer-events-none">
                <img src={currentStory.userImage} alt={currentStory.name} className="w-10 h-10 rounded-full border-2 border-white/80" />
                <div className="flex flex-col">
                    <p className="text-white font-bold text-sm" style={{textShadow: '0 1px 3px rgba(0,0,0,0.5)'}}>{currentStory.name}</p>
                </div>
            </div>
            
            {/* Story Media */}
            {currentStory.storyType === 'video' && currentStory.storyImage ? (
                <video
                    ref={videoRef}
                    key={currentStory.storyImage}
                    src={currentStory.storyImage}
                    className="w-full h-full object-cover"
                    autoPlay
                    muted
                    playsInline
                    onCanPlay={() => { if (!isPaused) videoRef.current?.play(); }}
                />
            ) : (
                <img src={currentStory.storyImage} alt={`Story by ${currentStory.name}`} className="w-full h-full object-cover" />
            )}

            {/* Navigation Areas */}
            <div className="absolute inset-y-0 left-0 w-1/3 z-30" onClick={(e) => { e.stopPropagation(); goToPrev(); }} />
            <div className="absolute inset-y-0 right-0 w-1/3 z-30" onClick={(e) => { e.stopPropagation(); goToNext(); }} />
        </div>
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 z-50 p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors" aria-label="Close stories">
            <CloseIcon />
        </button>

        {/* Prev/Next Buttons for Desktop */}
        <button onClick={goToPrev} disabled={currentIndex === 0} className="hidden md:block absolute left-4 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed" aria-label="Previous story">
            <ChevronLeftIcon />
        </button>
        <button onClick={goToNext} className="hidden md:block absolute right-4 top-1/2 -translate-y-1/2 z-50 p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors" aria-label="Next story">
            <ChevronRightIcon />
        </button>
    </div>
  );
};

export default StoryViewer;