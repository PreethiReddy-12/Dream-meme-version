
import React from 'react';

interface MemeRendererProps {
  imageUrl: string;
  topText: string;
  bottomText: string;
}

const MemeRenderer: React.FC<MemeRendererProps> = ({ imageUrl, topText, bottomText }) => {
  return (
    <div className="relative w-full max-w-md mx-auto aspect-square rounded-xl overflow-hidden shadow-2xl border-4 border-white/10 group">
      <img 
        src={imageUrl} 
        alt="Meme Base" 
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
      />
      
      {/* Top Text */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-center">
        <h3 className="text-white text-3xl font-black uppercase text-center drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] tracking-tighter"
            style={{ WebkitTextStroke: '1px black' }}>
          {topText}
        </h3>
      </div>

      {/* Bottom Text */}
      <div className="absolute bottom-0 left-0 w-full p-4 flex justify-center">
        <h3 className="text-white text-3xl font-black uppercase text-center drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] tracking-tighter"
            style={{ WebkitTextStroke: '1px black' }}>
          {bottomText}
        </h3>
      </div>
    </div>
  );
};

export default MemeRenderer;
