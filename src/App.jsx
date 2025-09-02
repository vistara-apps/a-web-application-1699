import React, { useState } from 'react';
import Header from './components/Header';
import ImageUpload from './components/ImageUpload';
import AnalysisResults from './components/AnalysisResults';
import TreatmentPlan from './components/TreatmentPlan';
import ProgressTracker from './components/ProgressTracker';
import { analyzeHairLoss } from './services/aiAnalysis';

function App() {
  const [currentStep, setCurrentStep] = useState('upload');
  const [analysisData, setAnalysisData] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleImageUpload = async (imageFile, imageUrl) => {
    setUploadedImage(imageUrl);
    setIsAnalyzing(true);
    setCurrentStep('analyzing');

    try {
      const analysis = await analyzeHairLoss(imageFile);
      setAnalysisData(analysis);
      setCurrentStep('results');
    } catch (error) {
      console.error('Analysis failed:', error);
      // For demo purposes, use mock data
      const mockAnalysis = {
        stage: 'III',
        severity: 'Moderate',
        confidence: 85,
        description: 'Noticeable hair thinning at the crown and temples with mild recession.',
        affected_areas: ['Crown', 'Temples'],
        recommendations: [
          'Consider FDA-approved treatments like Minoxidil',
          'Consult with a dermatologist for personalized treatment',
          'Maintain a healthy diet rich in proteins and vitamins',
          'Reduce stress through regular exercise and meditation'
        ]
      };
      setAnalysisData(mockAnalysis);
      setCurrentStep('results');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewTreatment = () => {
    setCurrentStep('treatment');
  };

  const handleStartTracking = () => {
    setCurrentStep('tracking');
  };

  const handleReset = () => {
    setCurrentStep('upload');
    setAnalysisData(null);
    setUploadedImage(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {currentStep === 'upload' && (
          <ImageUpload onImageUpload={handleImageUpload} />
        )}
        
        {currentStep === 'analyzing' && (
          <div className="flex flex-col items-center justify-center min-h-96 animate-fade-in">
            <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">Analyzing Your Hair...</h2>
            <p className="text-gray-500 text-center max-w-md">
              Our AI is carefully examining your photo to provide accurate hair loss assessment and personalized recommendations.
            </p>
          </div>
        )}
        
        {currentStep === 'results' && analysisData && (
          <AnalysisResults 
            data={analysisData}
            image={uploadedImage}
            onViewTreatment={handleViewTreatment}
            onReset={handleReset}
          />
        )}
        
        {currentStep === 'treatment' && analysisData && (
          <TreatmentPlan 
            data={analysisData}
            onStartTracking={handleStartTracking}
            onBack={() => setCurrentStep('results')}
          />
        )}
        
        {currentStep === 'tracking' && (
          <ProgressTracker 
            onBack={() => setCurrentStep('treatment')}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}

export default App;