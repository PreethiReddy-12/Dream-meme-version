
import React, { useState, useEffect, useCallback } from 'react';
import { GenerationStatus, GenerationResult } from './types';
import { analyzeDream, generateMemeImage, generateDreamVideo } from './services/gemini';
import MemeRenderer from './components/MemeRenderer';
import ApiKeyWall from './components/ApiKeyWall';

const App: React.FC = () => {
  const [dreamText, setDreamText] = useState('');
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState<boolean | null>(null);

  useEffect(() => {
    const checkKey = async () => {
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasKey(selected);
    };
    checkKey();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamText.trim()) return;

    setError(null);
    setStatus(GenerationStatus.ANALYZING);

    try {
      // 1. Analyze Dream
      const analysis = await analyzeDream(dreamText);
      
      // 2. Generate Meme Image
      setStatus(GenerationStatus.GENERATING_MEME);
      const memeUrl = await generateMemeImage(analysis.memePrompt);

      // Set initial result with just meme
      setResult({
        memeUrl,
        videoUrl: null,
        analysis
      });

      // 3. Generate Video (Veo)
      setStatus(GenerationStatus.GENERATING_VIDEO);
      const videoUrl = await generateDreamVideo(analysis.videoPrompt);

      setResult(prev => prev ? { ...prev, videoUrl } : null);
      setStatus(GenerationStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
        setHasKey(false); // Reset key selection if it failed due to bad/expired key
      }
      setError(err.message || 'Something went wrong while processing your dream.');
      setStatus(GenerationStatus.ERROR);
    }
  };

  const getLoadingMessage = () => {
    switch (status) {
      case GenerationStatus.ANALYZING: return "Deciphering your subconscious...";
      case GenerationStatus.GENERATING_MEME: return "Brewing a funny meme...";
      case GenerationStatus.GENERATING_VIDEO: return "Manifesting the video visualization (this takes a few mins)...";
      default: return "";
    }
  };

  if (hasKey === false) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-black text-center mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          DreamMeme & Vision
        </h1>
        <ApiKeyWall onSuccess={() => setHasKey(true)} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 animate-gradient">
          DreamMeme & Vision
        </h1>
        <p className="text-gray-400 text-lg">Turn your wildest dreams into funny memes and cinematic reality.</p>
      </header>

      {/* Input Section */}
      {status === GenerationStatus.IDLE || status === GenerationStatus.ERROR ? (
        <form onSubmit={handleSubmit} className="dream-blur p-8 rounded-3xl shadow-xl animate-in fade-in zoom-in duration-500">
          <label className="block text-sm font-semibold text-gray-400 uppercase tracking-widest mb-3">
            What did you dream about?
          </label>
          <textarea
            value={dreamText}
            onChange={(e) => setDreamText(e.target.value)}
            className="w-full h-40 bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all resize-none mb-6"
            placeholder="I was flying through a city made of giant pancakes while a cat in a tuxedo played jazz on a saxophone..."
          />
          {error && <p className="text-red-400 mb-4 text-sm font-medium">⚠️ {error}</p>}
          <button
            type="submit"
            disabled={!dreamText.trim()}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-2xl font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-purple-500/20"
          >
            Dreamify Now
          </button>
        </form>
      ) : null}

      {/* Loading States */}
      {(status !== GenerationStatus.IDLE && status !== GenerationStatus.COMPLETED && status !== GenerationStatus.ERROR) && (
        <div className="flex flex-col items-center justify-center space-y-8 animate-pulse p-12">
          <div className="w-24 h-24 border-t-4 border-b-4 border-purple-500 rounded-full animate-spin"></div>
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2">{getLoadingMessage()}</h3>
            <p className="text-gray-500">Hold tight, the dream world is rendering...</p>
          </div>
        </div>
      )}

      {/* Results Section */}
      {result && (
        <div className="space-y-12 animate-in slide-in-from-bottom-10 duration-700">
          {/* Meme Output */}
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="p-2 bg-yellow-500/20 rounded-lg text-yellow-400">🤣</span>
              The Subconscious Meme
            </h2>
            <MemeRenderer 
              imageUrl={result.memeUrl} 
              topText={result.analysis.memeTopText} 
              bottomText={result.analysis.memeBottomText} 
            />
          </section>

          {/* Video Output */}
          <section>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="p-2 bg-blue-500/20 rounded-lg text-blue-400">🎬</span>
              The Visionary Clip
            </h2>
            {result.videoUrl ? (
              <div className="dream-blur rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
                <video 
                  src={result.videoUrl} 
                  controls 
                  autoPlay 
                  loop 
                  className="w-full aspect-video object-cover"
                />
              </div>
            ) : (
              <div className="p-12 text-center dream-blur rounded-3xl border-2 border-dashed border-white/5">
                <div className="inline-block animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full mb-4"></div>
                <p className="text-gray-400">Still processing your cinematic dream sequence...</p>
              </div>
            )}
          </section>

          {/* Reset Button */}
          {status === GenerationStatus.COMPLETED && (
            <div className="flex justify-center pt-8 pb-12">
              <button
                onClick={() => {
                  setStatus(GenerationStatus.IDLE);
                  setResult(null);
                  setDreamText('');
                }}
                className="px-10 py-4 border border-white/20 hover:bg-white/5 rounded-full font-bold transition-all"
              >
                Log Another Dream
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default App;
