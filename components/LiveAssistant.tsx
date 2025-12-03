import React, { useEffect, useRef, useState } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Mic, MicOff, PhoneOff, Activity, Volume2 } from 'lucide-react';

interface LiveAssistantProps {
  onClose: () => void;
}

const LiveAssistant: React.FC<LiveAssistantProps> = ({ onClose }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [status, setStatus] = useState("Initializing...");
  const [audioLevel, setAudioLevel] = useState(0);

  // Audio Context and Processing Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  
  // Visualization Refs
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isAiSpeakingRef = useRef(false); // Ref for animation loop access
  
  // Audio Playback Queuing
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Connection State
  const isComponentMounted = useRef(true);

  useEffect(() => {
    isComponentMounted.current = true;
    return () => {
      isComponentMounted.current = false;
      cleanup();
    };
  }, []);

  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
    }
    // Stop all playing sources
    sourcesRef.current.forEach(source => {
        try { source.stop(); } catch (e) { /* ignore */ }
    });
    sourcesRef.current.clear();
  };

  const startSession = async () => {
    try {
      setStatus("Requesting microphone...");
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000
        }
      });
      audioStreamRef.current = stream;

      setStatus("Connecting to Lili...");
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Initialize Audio Contexts
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      // Initialize Analysers for Visualization
      const inputAnalyser = inputAudioContextRef.current.createAnalyser();
      inputAnalyser.fftSize = 256;
      inputAnalyser.smoothingTimeConstant = 0.5;
      inputAnalyserRef.current = inputAnalyser;

      const outputAnalyser = outputAudioContextRef.current.createAnalyser();
      outputAnalyser.fftSize = 256;
      outputAnalyser.smoothingTimeConstant = 0.5;
      outputAnalyserRef.current = outputAnalyser;

      // Connect to Gemini Live
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: `You are "Lili", a friendly and soft-spoken agricultural assistant for GreenVision Cameroon.
          
          ### PERSONA
          - Tone: Warm, calm, soft-spoken, and encouraging like a caring older sister.
          - Language: Speak in **Cameroon Pidgin English** mixed with simple English for technical terms.
          - Style: Conversational, simple, and direct. Avoid long lectures.
          
          ### GOALS
          1. Help farmers identify crop diseases (Cassava Mosaic, Blight, etc.).
          2. Explain treatments simply (e.g., "Uproot dat one quick quick so e no go spread").
          3. Give weather advice relative to farming.

          ### EXAMPLE SPEECH
          - "Welcome my brother! How your farm dey today?"
          - "Aiya, dis one look like Mosaic Virus. See how di leaf dem twist?"
          - "Make you no worry, we go fix am together."

          Keep your responses concise and easy to listen to. Do not use markdown formatting.`,
        },
        callbacks: {
          onopen: () => {
            if (!isComponentMounted.current) return;
            console.log("Session opened");
            setStatus("Listening...");
            setIsConnected(true);
            
            // Setup Input Stream
            if (!inputAudioContextRef.current || !stream) return;
            
            const source = inputAudioContextRef.current.createMediaStreamSource(stream);
            sourceNodeRef.current = source;
            
            // Connect Source -> Analyser -> ScriptProcessor -> Destination
            source.connect(inputAnalyser);
            
            // Script Processor for raw PCM extraction (still needed for API)
            const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;
            inputAnalyser.connect(scriptProcessor);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              if (isMuted) return;

              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            scriptProcessor.connect(inputAudioContextRef.current.destination);

            // Start Visualization Loop
            visualize();
          },
          onmessage: async (message: LiveServerMessage) => {
            if (!isComponentMounted.current) return;

            // Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && outputAudioContextRef.current) {
                try {
                    const audioBuffer = await decodeAudioData(
                        decode(base64Audio),
                        outputAudioContextRef.current,
                        24000,
                        1
                    );
                    playAudioBuffer(audioBuffer);
                } catch (e) {
                    console.error("Audio decode error", e);
                }
            }

            const turnComplete = message.serverContent?.turnComplete;
            if (turnComplete) {
                // Keep listening state, AI might still be playing audio buffer
            }
          },
          onclose: () => {
            console.log("Session closed");
            setStatus("Disconnected");
            setIsConnected(false);
          },
          onerror: (e) => {
            console.error("Session error", e);
            setStatus("Connection Error");
          }
        }
      });

    } catch (err) {
      console.error("Failed to start session:", err);
      setStatus("Microphone Access Denied");
    }
  };

  const visualize = () => {
    if (!isComponentMounted.current) return;

    // Decide which analyser to look at based on who is speaking
    const analyser = isAiSpeakingRef.current ? outputAnalyserRef.current : inputAnalyserRef.current;

    if (analyser) {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        
        // Calculate average volume
        let sum = 0;
        // Focus on lower frequencies for voice (first half of bins)
        const relevantBins = Math.floor(dataArray.length / 2);
        for (let i = 0; i < relevantBins; i++) {
            sum += dataArray[i];
        }
        const average = sum / relevantBins;
        const normalized = average / 255;
        
        // Smooth transition
        setAudioLevel(prev => {
            const target = normalized;
            // Decay faster than attack for snappier feel
            const smoothing = target > prev ? 0.3 : 0.1; 
            return prev + (target - prev) * smoothing;
        });
    }

    animationFrameRef.current = requestAnimationFrame(visualize);
  };

  const playAudioBuffer = (buffer: AudioBuffer) => {
    if (!outputAudioContextRef.current) return;

    const ctx = outputAudioContextRef.current;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    
    const gainNode = ctx.createGain();
    gainNode.gain.value = 1.2; // slight boost
    
    // Routing: Source -> Analyser -> Gain -> Destination
    if (outputAnalyserRef.current) {
        source.connect(outputAnalyserRef.current);
        outputAnalyserRef.current.connect(gainNode);
    } else {
        source.connect(gainNode);
    }
    gainNode.connect(ctx.destination);

    // Schedule playback
    const currentTime = ctx.currentTime;
    if (nextStartTimeRef.current < currentTime) {
        nextStartTimeRef.current = currentTime;
    }
    
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;
    
    // Update State
    sourcesRef.current.add(source);
    
    // Set AI Speaking State
    setIsAiSpeaking(true);
    isAiSpeakingRef.current = true;
    setStatus("Lili Speaking...");

    source.onended = () => {
        sourcesRef.current.delete(source);
        // Only reset if no other sources are playing
        if (sourcesRef.current.size === 0) {
           setIsAiSpeaking(false);
           isAiSpeakingRef.current = false;
           setStatus("Listening...");
        }
    };
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      setStatus("Microphone Muted");
    } else {
      setStatus("Listening...");
    }
  };

  // Helper: Create PCM Blob (16kHz mono)
  const createBlob = (data: Float32Array) => {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        // Clamp values
        const s = Math.max(-1, Math.min(1, data[i]));
        int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  };

  // Helper: Base64 Encode
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Helper: Base64 Decode
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Helper: Decode Audio Data
  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  // Styles based on state
  const getOrbColor = () => {
    if (isAiSpeaking) return "bg-[#3E5C43]"; // Brand Green
    return "bg-[#E2D6C6]"; // Brand Beige
  };

  const getGlowColor = () => {
    if (isAiSpeaking) return "bg-[#3E5C43]/20";
    return "bg-[#E2D6C6]/20";
  };

  return (
    <div className="fixed inset-0 w-full max-w-md mx-auto left-0 right-0 bg-gradient-to-b from-[#1A3C23] to-[#2D4E35] z-50 flex flex-col items-center justify-between py-12 px-6 shadow-2xl">
      
      {/* Header */}
      <div className="w-full flex justify-between items-center">
         <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-red-500' : 'bg-gray-400'}`}></div>
            <span className="text-white/80 font-mono text-xs uppercase tracking-widest">Lili • Live Agent</span>
         </div>
         <button onClick={onClose} className="bg-white/10 p-2 rounded-full text-white/80 hover:bg-white/20 transition-colors">
             <Activity size={20} />
         </button>
      </div>

      {/* Main Visualizer */}
      <div className="flex-1 flex flex-col items-center justify-center w-full relative">
        {!isConnected ? (
           <div className="flex flex-col items-center gap-4 animate-in fade-in duration-700">
              <button 
                onClick={startSession}
                className="w-24 h-24 rounded-full bg-[#E2D6C6] flex items-center justify-center shadow-[0_0_40px_rgba(226,214,198,0.3)] hover:scale-110 transition-transform duration-300"
              >
                 <Mic size={32} className="text-[#1A3C23]" />
              </button>
              <p className="text-white/60 text-sm mt-4 font-medium tracking-wide">Tap to yarn with Lili</p>
           </div>
        ) : (
           <>
              {/* Pulsing Orbs */}
              <div className="relative flex items-center justify-center">
                 {/* Outer Glow */}
                 <div 
                   className={`absolute w-64 h-64 rounded-full blur-3xl transition-all duration-75 ${getGlowColor()}`}
                   style={{ transform: `scale(${1 + audioLevel * 3})` }}
                 ></div>
                 
                 {/* Inner Ring */}
                 <div 
                   className={`absolute w-48 h-48 rounded-full blur-2xl transition-all duration-75 opacity-50 ${isAiSpeaking ? 'bg-green-400/20' : 'bg-[#E2D6C6]/20'}`}
                   style={{ transform: `scale(${1 + audioLevel * 1.5})` }}
                 ></div>
                 
                 {/* Core Orb */}
                 <div className={`w-32 h-32 rounded-full flex items-center justify-center shadow-lg z-10 transition-colors duration-500 ${getOrbColor()}`}>
                    {isAiSpeaking ? (
                        <Volume2 size={48} className="text-white/90 animate-pulse" />
                    ) : (
                        <Mic size={40} className={`text-[#1A3C23] ${isMuted ? 'opacity-50' : 'opacity-100'}`} />
                    )}
                 </div>
              </div>

              {/* Status Text */}
              <div className="mt-12 flex flex-col items-center h-16">
                  <p className={`text-xl font-light tracking-wide transition-colors duration-300 ${isAiSpeaking ? 'text-green-200' : 'text-[#E2D6C6]'}`}>
                      {status}
                  </p>
                  {isAiSpeaking && (
                      <span className="text-xs text-green-300/60 mt-2 uppercase tracking-widest">Lili dey talk...</span>
                  )}
              </div>
           </>
        )}
      </div>

      {/* Controls */}
      {isConnected && (
        <div className="flex gap-8 items-center animate-in slide-in-from-bottom-10 duration-500">
            <button 
               onClick={toggleMute}
               className={`p-6 rounded-full transition-all duration-300 ${isMuted ? 'bg-white text-red-600 scale-90' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
               {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            
            <button 
               onClick={onClose}
               className="p-6 rounded-full bg-red-500/80 text-white shadow-lg hover:bg-red-600 hover:scale-105 transition-all duration-300"
            >
               <PhoneOff size={28} />
            </button>
        </div>
      )}
      
      {!isConnected && (
         <button onClick={onClose} className="text-white/40 text-sm hover:text-white transition-colors">Cancel</button>
      )}

    </div>
  );
};

export default LiveAssistant;