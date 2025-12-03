import React from 'react';
import { Home, Sprout, Scan, Mic, User } from 'lucide-react';
import { Screen } from '../types';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const getIconColor = (screen: Screen) => 
    currentScreen === screen ? "text-[#3E5C43]" : "text-gray-400";

  return (
    <div className="fixed bottom-0 left-0 right-0 mx-auto w-full max-w-md bg-white/90 backdrop-blur-md border-t border-gray-200 h-20 pb-2 z-50 rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center h-full px-2">
        
        <button onClick={() => onNavigate('home')} className="flex flex-col items-center gap-1 w-12">
          <Home size={22} className={getIconColor('home')} />
          <span className={`text-[10px] ${currentScreen === 'home' ? 'font-semibold text-[#3E5C43]' : 'text-gray-400'}`}>Home</span>
        </button>

        <button onClick={() => onNavigate('library')} className="flex flex-col items-center gap-1 w-12">
          <Sprout size={22} className={getIconColor('library')} />
          <span className={`text-[10px] ${currentScreen === 'library' ? 'font-semibold text-[#3E5C43]' : 'text-gray-400'}`}>My Garden</span>
        </button>

        {/* Floating Scan Button */}
        <div className="relative -top-6">
          <button 
            onClick={() => onNavigate('camera')}
            className="bg-[#E2D6C6] p-1 rounded-full shadow-lg"
          >
            <div className="bg-transparent border-2 border-black rounded-full p-4 flex items-center justify-center">
               <Scan size={28} className="text-black" />
            </div>
          </button>
        </div>

        <button onClick={() => onNavigate('assistant')} className="flex flex-col items-center gap-1 w-12">
          <Mic size={22} className={getIconColor('assistant')} />
          <span className={`text-[10px] ${currentScreen === 'assistant' ? 'font-semibold text-[#3E5C43]' : 'text-gray-400'}`}>Assistant</span>
        </button>

        <button onClick={() => onNavigate('profile')} className="flex flex-col items-center gap-1 w-12">
          <User size={22} className={getIconColor('profile')} />
          <span className={`text-[10px] ${currentScreen === 'profile' ? 'font-semibold text-[#3E5C43]' : 'text-gray-400'}`}>Profile</span>
        </button>

      </div>
    </div>
  );
};

export default BottomNav;