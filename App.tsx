import React, { useState } from 'react';
import BottomNav from './components/BottomNav';
import WeatherCard from './components/WeatherCard';
import RecentScans from './components/RecentScans';
import CameraView from './components/CameraView';
import ResultView from './components/ResultView';
import LiveAssistant from './components/LiveAssistant';
import { Screen, AnalysisResult } from './types';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult, imageSrc: string) => {
    setAnalysisResult(result);
    setCapturedImage(imageSrc);
    setCurrentScreen('result');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <div className="min-h-screen bg-[#EFEBE4] px-6 pb-24 pt-8">
            {/* Header */}
            <div className="flex justify-center mb-6">
              <div className="bg-[#3E5C43] w-24 h-24 flex items-center justify-center shadow-lg rounded-sm">
                 <div className="text-center">
                    <div className="w-8 h-8 border-2 border-white rounded-lg mx-auto mb-1 flex items-center justify-center">
                        <span className="text-white text-[10px]">🌿</span>
                    </div>
                    <p className="text-white text-[8px] tracking-widest leading-tight">GREENVISION</p>
                    <p className="text-white/50 text-[6px] tracking-widest">CAMEROON</p>
                 </div>
              </div>
            </div>

            <h1 className="text-[#1A3C23] text-2xl font-bold">Recent Scans</h1>
            <RecentScans />
            
            <h1 className="text-[#1A3C23] text-2xl font-bold mt-8">Local Weather</h1>
            <WeatherCard />
          </div>
        );
      
      case 'camera':
        return (
          <CameraView 
            onClose={() => setCurrentScreen('home')} 
            onAnalysisComplete={handleAnalysisComplete}
          />
        );

      case 'result':
        if (analysisResult && capturedImage) {
            return (
                <ResultView 
                    result={analysisResult} 
                    imageSrc={capturedImage}
                    onBack={() => {
                        setAnalysisResult(null);
                        setCapturedImage(null);
                        setCurrentScreen('home');
                    }}
                />
            );
        }
        return <div>Loading...</div>;

      case 'library':
        return (
            <div className="min-h-screen bg-[#EFEBE4] flex items-center justify-center p-6 text-center">
                <div>
                    <h2 className="text-2xl font-bold text-[#3E5C43]">Library</h2>
                    <p className="text-gray-500 mt-2">Saved protocols and research papers will appear here.</p>
                </div>
            </div>
        );

        case 'assistant':
            return (
                <LiveAssistant onClose={() => setCurrentScreen('home')} />
            );

        case 'profile':
            return (
                <div className="min-h-screen bg-[#EFEBE4] flex items-center justify-center p-6 text-center">
                    <div>
                        <h2 className="text-2xl font-bold text-[#3E5C43]">Profile</h2>
                        <p className="text-gray-500 mt-2">Farmer settings and history.</p>
                    </div>
                </div>
            );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-md mx-auto bg-[#EFEBE4] min-h-screen shadow-2xl overflow-hidden relative font-['Inter']">
      {renderScreen()}
      
      {currentScreen !== 'camera' && currentScreen !== 'result' && currentScreen !== 'assistant' && (
        <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} />
      )}
    </div>
  );
};

export default App;