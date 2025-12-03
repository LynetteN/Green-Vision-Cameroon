import React from 'react';
import { AnalysisResult } from '../types';
import { ArrowLeft, AlertCircle, CheckCircle, ArrowRight, FileText } from 'lucide-react';

interface ResultViewProps {
  result: AnalysisResult;
  imageSrc: string;
  onBack: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ result, imageSrc, onBack }) => {
  const isHealthy = result.diagnosis.severity === 'Healthy' || result.status === 'healthy';
  const severityColor = isHealthy ? 'bg-green-100 text-green-800' : 'bg-red-50 text-red-700';
  const borderColor = isHealthy ? 'border-green-200' : 'border-red-100';

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-24">
      {/* Header */}
      <div className="sticky top-0 bg-[#F7F5F0]/80 backdrop-blur-md z-10 p-4 flex justify-between items-center">
        <button onClick={onBack} className="p-2 hover:bg-black/5 rounded-full">
          <ArrowLeft size={24} className="text-gray-800" />
        </button>
        <div className="flex items-center gap-2">
           <span className="text-[#3E5C43] font-bold text-sm tracking-widest">GREENVISION</span>
        </div>
        <button className="p-2">
            <span className="text-2xl">⋮</span>
        </button>
      </div>

      <div className="px-4 space-y-6">
        {/* Alert Card */}
        <div className={`p-6 rounded-2xl border ${borderColor} ${severityColor} flex flex-col items-center text-center shadow-sm`}>
            {isHealthy ? (
                <CheckCircle size={40} className="text-green-600 mb-3" />
            ) : (
                <AlertCircle size={40} className="text-red-500 mb-3" />
            )}
            
            <h2 className={`text-2xl font-bold mb-1 ${isHealthy ? 'text-green-800' : 'text-red-600'}`}>
                {result.diagnosis.disease_name || "Unknown Condition"}
            </h2>
            <p className="text-sm opacity-80 font-medium">
                Confidence level ({Math.round(result.scan_meta.confidence_score * 100)}%)
            </p>
        </div>

        {/* Image Preview */}
        <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-md">
            <img src={imageSrc} alt="Analyzed Leaf" className="w-full h-full object-cover" />
        </div>

        {/* Analysis Section */}
        <div>
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-bold text-gray-900">AI Analysis</h3>
                <FileText size={20} className="text-gray-400" />
            </div>
            
            <div className="prose prose-sm text-gray-600 leading-relaxed">
                <p>
                    <span className="font-semibold text-gray-800">{result.scan_meta.crop_identified}</span> detected. 
                    Symptoms include: {result.diagnosis.symptoms_detected.join(", ")}. 
                    Assessment severity is <span className="font-bold">{result.diagnosis.severity}</span>.
                </p>
                
                <div className="mt-4 pl-4 border-l-4 border-gray-300 italic text-gray-500">
                    "{result.ui_hints.alert_message || 'No immediate alert.'}"
                </div>
            </div>
        </div>

        {/* Protocol Section */}
        {!isHealthy && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4">Recommended Protocol</h3>
                
                <div className="space-y-4">
                    <div>
                        <h4 className="text-xs uppercase tracking-wider text-red-500 font-bold mb-1">Immediate Action</h4>
                        <p className="text-sm text-gray-700">{result.protocol.immediate_action}</p>
                    </div>
                    
                    <div>
                        <h4 className="text-xs uppercase tracking-wider text-green-600 font-bold mb-1">Organic Treatment</h4>
                        <p className="text-sm text-gray-700">{result.protocol.organic_treatment}</p>
                    </div>

                    <div>
                        <h4 className="text-xs uppercase tracking-wider text-blue-600 font-bold mb-1">Long Term</h4>
                        <p className="text-sm text-gray-700">{result.protocol.long_term_treatment}</p>
                    </div>

                    <div className="pt-2 mt-2 border-t border-gray-100">
                        <p className="text-[10px] text-gray-400">Source: {result.protocol.source_paper}</p>
                    </div>
                </div>
            </div>
        )}

        {/* Action Button */}
        <button className="w-full bg-[#1A3C23] text-white py-4 rounded-xl font-bold shadow-lg shadow-green-900/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
            View Detailed Treatment Plan
            <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default ResultView;