
import React from 'react';

interface ApiKeyWallProps {
  onSuccess: () => void;
}

const ApiKeyWall: React.FC<ApiKeyWallProps> = ({ onSuccess }) => {
  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      onSuccess();
    } catch (error) {
      console.error("Failed to select key", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center dream-blur rounded-2xl max-w-lg mx-auto mt-20">
      <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-6">
        <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      </div>
      <h2 className="text-2xl font-bold mb-4">Unlock Video Generation</h2>
      <p className="text-gray-400 mb-8 leading-relaxed">
        To visualize your dreams in high-definition video, we use the powerful Veo model. 
        This requires you to select an API key from a paid Google Cloud project.
      </p>
      <button
        onClick={handleSelectKey}
        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-full font-semibold transition-all shadow-lg hover:shadow-blue-500/25 w-full sm:w-auto"
      >
        Select API Key
      </button>
      <a 
        href="https://ai.google.dev/gemini-api/docs/billing" 
        target="_blank" 
        rel="noopener noreferrer"
        className="mt-6 text-sm text-gray-500 hover:text-gray-300 underline"
      >
        Learn more about billing
      </a>
    </div>
  );
};

export default ApiKeyWall;
