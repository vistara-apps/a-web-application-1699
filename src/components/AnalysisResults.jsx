import React from 'react';
import { AlertCircle, TrendingUp, Eye, RotateCcw } from 'lucide-react';

const AnalysisResults = ({ data, image, onViewTreatment, onReset }) => {
  const getSeverityColor = (severity) => {
    switch (severity.toLowerCase()) {
      case 'mild': return 'text-green-600 bg-green-100';
      case 'moderate': return 'text-yellow-600 bg-yellow-100';
      case 'severe': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStageDescription = (stage) => {
    const stages = {
      'I': 'Minimal hair loss with slight recession at temples',
      'II': 'Mild recession creating M-shaped hairline',
      'III': 'Deeper recession with some thinning at crown',
      'IV': 'Severe recession with crown thinning',
      'V': 'Crown and hairline connect with thin bridge',
      'VI': 'Crown and front areas merge',
      'VII': 'Severe hair loss with hair only on back and sides'
    };
    return stages[stage] || 'Stage assessment complete';
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Analysis Complete</h2>
        <p className="text-gray-600">Here's your personalized hair loss assessment</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Image and Basic Results */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Your Photo Analysis</h3>
            <img 
              src={image} 
              alt="Analyzed hair" 
              className="w-full h-64 object-cover rounded-lg mb-4"
            />
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-primary-600">{data.stage}</div>
                <div className="text-sm text-gray-600">Norwood Stage</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-primary-600">{data.confidence}%</div>
                <div className="text-sm text-gray-600">Confidence</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <AlertCircle className="w-5 h-5 text-primary-600" />
              <h3 className="text-xl font-semibold">Assessment Summary</h3>
            </div>
            
            <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-4 ${getSeverityColor(data.severity)}`}>
              {data.severity} Hair Loss
            </div>
            
            <p className="text-gray-700 mb-4">{data.description}</p>
            <p className="text-sm text-gray-600">{getStageDescription(data.stage)}</p>
          </div>
        </div>

        {/* Detailed Analysis */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Affected Areas</h3>
            <div className="grid grid-cols-2 gap-3">
              {data.affected_areas.map((area, index) => (
                <div key={index} className="flex items-center space-x-2 p-3 bg-red-50 rounded-lg">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-red-800 font-medium">{area}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Immediate Recommendations</h3>
            <div className="space-y-3">
              {data.recommendations.map((rec, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <span className="text-blue-900 text-sm">{rec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={onViewTreatment}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              <TrendingUp className="w-5 h-5" />
              <span>View Treatment Plan</span>
            </button>
            
            <button
              onClick={onReset}
              className="flex items-center justify-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              <span>New Analysis</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;