
import React, { useState } from 'react';
import { generateImage } from '../services/gemini';
import { AspectRatio } from '../types';

const ASPECT_RATIOS: AspectRatio[] = ['1:1', '3:4', '4:3', '9:16', '16:9'];

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setError(null);
    setLoading(true);
    try {
      if (window.aistudio?.hasSelectedApiKey && !(await window.aistudio.hasSelectedApiKey())) {
        await window.aistudio.openSelectKey();
      }
      const result = await generateImage(prompt, aspectRatio);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || "Failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 flex flex-col items-center bg-slate-950">
      <div className="max-w-4xl w-full">
        <h1 className="text-3xl font-black text-white mb-6 text-center uppercase tracking-tighter neon-text">Visual Synthesis</h1>
        <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800 mb-8 backdrop-blur-md">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the asset to generate..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 mb-6 focus:outline-none focus:border-cyan-500 text-white font-mono text-sm h-32 resize-none"
          />
          <div className="mb-6">
            <label className="block text-[10px] font-black text-slate-500 mb-3 uppercase tracking-widest">Aspect Ratio</label>
            <div className="flex flex-wrap gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    aspectRatio === ratio ? 'bg-cyan-600/20 border-cyan-500 text-cyan-400' : 'bg-slate-950 border-slate-800 text-slate-600'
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
            className="w-full bg-cyan-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-sm"
          >
            {loading ? "Synthesizing..." : "Construct Asset"}
          </button>
        </div>
        {generatedImage && (
          <div className="flex justify-center mb-10">
            <img src={generatedImage} className="max-w-full rounded-3xl border border-slate-800 shadow-2xl" alt="Synthesized" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;
