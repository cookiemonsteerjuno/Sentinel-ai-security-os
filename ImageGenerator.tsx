import React, { useState } from 'react';
import { generateImage } from '../services/gemini';
import { AspectRatio } from '../types';

// Supported values per Gemini guidelines: '1:1', '3:4', '4:3', '9:16', and '16:9'
const ASPECT_RATIOS: AspectRatio[] = ['1:1', '3:4', '4:3', '9:16', '16:9'];

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Checks if an API key is selected.
   * Mandated for gemini-3-pro-image-preview.
   */
  const checkApiKey = async (): Promise<boolean> => {
    if (window.aistudio?.hasSelectedApiKey) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
        // Mandatory: Assume success after triggering selection to mitigate race condition
        return true; 
      }
      return hasKey;
    }
    return true; 
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setError(null);
    setLoading(true);

    try {
      await checkApiKey();
      const result = await generateImage(prompt, aspectRatio);
      setGeneratedImage(result);
    } catch (err: any) {
      console.error(err);
      // If request fails with entity not found, prompt for key selection again
      if (err.message?.includes("Requested entity was not found") && window.aistudio?.openSelectKey) {
        await window.aistudio.openSelectKey();
      }
      setError(err.message || "Image generation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 flex flex-col items-center">
      <div className="max-w-4xl w-full">
        <h1 className="text-3xl font-bold neon-text mb-6 text-center">Visual Reconstruction</h1>
        
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 mb-8 backdrop-blur-sm">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the visual asset to generate..."
            className="w-full bg-slate-900 border border-slate-600 rounded-xl p-4 mb-6 focus:outline-none focus:border-cyan-500 transition-colors h-32 resize-none"
          />

          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-400 mb-2 uppercase tracking-wider">Aspect Ratio</label>
            <div className="flex flex-wrap gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-mono border transition-all ${
                    aspectRatio === ratio
                      ? 'bg-cyan-600 border-cyan-400 text-white shadow-[0_0_10px_rgba(8,145,178,0.5)]'
                      : 'bg-slate-800 border-slate-600 text-gray-400 hover:border-gray-400'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <i className="fas fa-circle-notch fa-spin"></i> GENERATING ASSET...
              </>
            ) : (
              <>
                <i className="fas fa-wand-magic-sparkles"></i> GENERATE
              </>
            )}
          </button>
          
          {error && (
            <div className="mt-4 p-3 bg-red-900/30 border border-red-500/50 text-red-300 rounded-lg text-sm text-center">
              {error}
            </div>
          )}
        </div>

        {generatedImage && (
          <div className="flex justify-center animate-fade-in">
            <div className="relative group rounded-2xl overflow-hidden shadow-2xl border border-slate-600">
              <img src={generatedImage} alt="Generated" className="max-w-full h-auto max-h-[60vh] object-contain" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                <a 
                  href={generatedImage} 
                  download={`sentinel-gen-${Date.now()}.png`}
                  className="bg-white text-black w-12 h-12 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                >
                  <i className="fas fa-download"></i>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;