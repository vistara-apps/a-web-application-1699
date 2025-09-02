import React from 'react';
import { Brain, Shield, Award } from 'lucide-react';

const Header = () => {
  return (
    <header className="gradient-bg text-white">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">HairAnalyze AI</h1>
              <p className="text-white/80 text-sm">Advanced Hair Loss Assessment</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span className="text-sm">HIPAA Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5" />
              <span className="text-sm">FDA Guidelines</span>
            </div>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-2">
            AI-Powered Hair Loss Analysis
          </h2>
          <p className="text-white/90 text-lg max-w-2xl mx-auto">
            Upload your photo for instant hair loss stage assessment and personalized treatment recommendations
          </p>
        </div>
      </div>
    </header>
  );
};

export default Header;