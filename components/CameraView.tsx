import React, { useRef, useState, useEffect } from 'react';
import { X, Zap, Image as ImageIcon, RotateCw } from 'lucide-react';
import { analyzePlantImage } from '../services/geminiService';
import { AnalysisResult } from '../types';

interface CameraViewProps {
  onClose: () => void;
  onAnalysisComplete: (result: AnalysisResult, imageSrc: string) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onClose, onAnalysisComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasPermission(true);
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        setHasPermission(false);
      }
    };

    startCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsAnalyzing(true);
    
    const context = canvasRef.current.getContext('2d');
    const { videoWidth, videoHeight } = videoRef.current;
    
    canvasRef.current.width = videoWidth;
    canvasRef.current.height = videoHeight;
    
    if (context) {
      context.drawImage(videoRef.current, 0, 0, videoWidth, videoHeight);
      const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
      const base64Data = dataUrl.split(',')[1]; // Remove prefix
      
      const result = await analyzePlantImage(base64Data);
      onAnalysisComplete(result, dataUrl);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsAnalyzing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUrl = reader.result as string;
        const base64Data = dataUrl.split(',')[1];
        const result = await analyzePlantImage(base64Data);
        onAnalysisComplete(result, dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 w-full max-w-md mx-auto left-0 right-0 bg-black z-50 flex flex-col shadow-2xl">
      {/* Top Controls */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20">
        <div className="bg-[#3E5C43] px-3 py-1 rounded-full flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
            <span className="text-white font-bold text-xs tracking-wide">GREENVISION</span>
        </div>
        <div className="flex gap-4">
            <button className="bg-black/40 p-2 rounded-full text-white backdrop-blur-md">
                <Zap size={20} />
            </button>
            <button onClick={onClose} className="bg-black/40 p-2 rounded-full text-white backdrop-blur-md">
                <X size={20} />
            </button>
        </div>
      </div>

      {/* Camera Feed */}
      <div className="flex-1 relative overflow-hidden bg-gray-900">
        {hasPermission === false ? (
          <div className="absolute inset-0 flex items-center justify-center text-white/70 flex-col p-8 text-center">
            <p className="mb-4">Camera access denied.</p>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-[#3E5C43] px-6 py-3 rounded-xl text-white font-medium"
            >
              Upload Photo Instead
            </button>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        
        {/* Scanning Frame Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[75%] aspect-[3/4] border-2 border-green-400/50 rounded-3xl relative">
            {/* Corners */}
            <div className="absolute -top-[2px] -left-[2px] w-8 h-8 border-t-4 border-l-4 border-lime-400 rounded-tl-xl"></div>
            <div className="absolute -top-[2px] -right-[2px] w-8 h-8 border-t-4 border-r-4 border-lime-400 rounded-tr-xl"></div>
            <div className="absolute -bottom-[2px] -left-[2px] w-8 h-8 border-b-4 border-l-4 border-lime-400 rounded-bl-xl"></div>
            <div className="absolute -bottom-[2px] -right-[2px] w-8 h-8 border-b-4 border-r-4 border-lime-400 rounded-br-xl"></div>
            
            {/* Scan Line Animation */}
            {isAnalyzing && (
               <div className="absolute top-0 left-0 right-0 h-1 bg-lime-400 shadow-[0_0_15px_rgba(163,230,53,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
            )}
          </div>
        </div>

        {/* Instructions */}
        {!isAnalyzing && (
            <div className="absolute bottom-32 left-0 right-0 text-center">
                <p className="text-white/80 text-sm font-medium px-8 drop-shadow-md">
                    Place leaf inside the frame and tap to scan
                </p>
            </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="h-32 bg-white/10 backdrop-blur-md absolute bottom-0 w-full flex items-center justify-around pb-4">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-3 bg-white/10 rounded-full text-white/80 hover:bg-white/20 transition-colors"
        >
          <ImageIcon size={24} />
        </button>
        
        {/* Capture Button */}
        <button 
          onClick={handleCapture}
          disabled={isAnalyzing}
          className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-transform active:scale-95 ${isAnalyzing ? 'opacity-50' : 'opacity-100'}`}
        >
          <div className="w-16 h-16 bg-[#E2D6C6] rounded-full flex items-center justify-center">
             {isAnalyzing ? (
                 <RotateCw className="animate-spin text-black" />
             ) : (
                <div className="w-14 h-14 rounded-full border-2 border-black/10"></div>
             )}
          </div>
        </button>

        <button className="p-3 bg-white/10 rounded-full text-white/80 hover:bg-white/20 transition-colors">
          <RotateCw size={24} />
        </button>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        accept="image/*" 
        className="hidden" 
        onChange={handleFileUpload} 
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Inline styles for custom scan animation */}
      <style>{`
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default CameraView;