
import React, { useState, useRef } from 'react';
import { transcribeAudio, generateSpeech } from '../services/gemini';
import { decodeAudioData } from '../utils/audioUtils';
import { VOICES } from '../constants';

const AudioTools: React.FC = () => {
  // TTS State
  const [ttsText, setTtsText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('Fenrir');
  const [ttsLoading, setTtsLoading] = useState(false);

  // Transcription State
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  // TTS Handler
  const handleTTS = async () => {
    if (!ttsText) return;
    setTtsLoading(true);
    try {
      const pcmData = await generateSpeech(ttsText, selectedVoice);
      const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
      const buffer = await decodeAudioData(pcmData, ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch (e) {
      console.error(e);
      alert('TTS Failed');
    } finally {
      setTtsLoading(false);
    }
  };

  // Recording Handler
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setTranscribing(true);
        try {
          const text = await transcribeAudio(blob);
          setTranscription(text);
        } catch (e) {
          console.error(e);
          setTranscription('Error: Transcription failed.');
        } finally {
          setTranscribing(false);
        }
        // Stop all tracks
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (e) {
      console.error(e);
      alert('Microphone access denied.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 space-y-8">
      
      {/* Transcription Section */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
        <h2 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
          <i className="fas fa-file-audio"></i> Audio Intelligence / Transcription
        </h2>
        
        <div className="flex flex-col items-center justify-center p-8 bg-slate-900 rounded-lg border border-dashed border-slate-700 mb-4">
           {!isRecording ? (
             <button 
                onClick={startRecording}
                disabled={transcribing}
                className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center text-2xl shadow-lg transition-transform hover:scale-110"
              >
                <i className="fas fa-microphone"></i>
              </button>
           ) : (
             <button 
                onClick={stopRecording}
                className="w-20 h-20 rounded-full bg-slate-700 hover:bg-slate-600 text-red-400 border-2 border-red-500 animate-pulse flex items-center justify-center text-2xl"
              >
                <i className="fas fa-stop"></i>
              </button>
           )}
           <p className="mt-4 text-sm text-gray-400">
             {isRecording ? 'Recording... Tap stop to analyze.' : 'Tap to record audio for secure transcription.'}
           </p>
        </div>

        {transcribing && (
           <div className="text-center text-cyan-400 animate-pulse mb-4 font-mono text-sm">PROCESSING AUDIO DATA...</div>
        )}

        {transcription && (
          <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
            <h3 className="text-xs text-gray-500 uppercase font-bold mb-2">Transcript Output</h3>
            <p className="text-slate-200 whitespace-pre-wrap font-mono text-sm">{transcription}</p>
          </div>
        )}
      </div>

      {/* TTS Section */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 backdrop-blur-sm">
        <h2 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
          <i className="fas fa-bullhorn"></i> Voice Synthesis / TTS
        </h2>
        
        <div className="flex flex-col gap-4">
          <textarea
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            placeholder="Enter text to synthesize..."
            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 h-24 focus:outline-none focus:border-cyan-500 resize-none"
          />
          
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-400">Voice Profile:</label>
              <select 
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="bg-slate-900 border border-slate-600 text-white text-sm rounded-lg focus:ring-cyan-500 focus:border-cyan-500 block p-2.5"
              >
                {VOICES.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleTTS}
              disabled={ttsLoading || !ttsText}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-bold shadow-md disabled:opacity-50 transition-colors"
            >
              {ttsLoading ? <i className="fas fa-spinner fa-spin"></i> : <><i className="fas fa-play mr-2"></i> SYNTHESIZE</>}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default AudioTools;
