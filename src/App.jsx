import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import ImageUpload from './components/ImageUpload';
import AnalysisResults from './components/AnalysisResults';
import TreatmentPlan from './components/TreatmentPlan';
import ProgressTracker from './components/ProgressTracker';
import UserProfile from './components/Auth/UserProfile';
import AuthWrapper from './components/Auth/AuthWrapper';
import PrivacySettings from './components/PrivacySettings';
import ReminderSettings from './components/ReminderSettings';
import PhotoComparison from './components/PhotoComparison';
import ProgressCharts from './components/ProgressCharts';
import NotificationCenter from './components/NotificationCenter';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingIndicator from './components/common/LoadingIndicator';
import { analyzeHairLoss, analyzeMultipleImages } from './services/aiAnalysis';
import { saveAnalysisResult, uploadImage, getUserAnalyses } from './services/database';
import { handleError } from './utils/errorHandling';
import { generateProgressMetrics } from './services/progressAnalytics';

// Protected route component
const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  
  if (loading) {
    return <LoadingIndicator.FullScreen text="Loading..." />;
  }
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Main application component
function AppContent() {
  const { currentUser } = useAuth();
  const [currentStep, setCurrentStep] = useState('upload');
  const [analysisData, setAnalysisData] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [progressData, setProgressData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load user analyses when authenticated
  useEffect(() => {
    if (currentUser) {
      loadUserData();
    }
  }, [currentUser]);

  // Load user data including analyses and progress metrics
  const loadUserData = async () => {
    setIsLoading(true);
    try {
      // Get user analyses
      const userAnalyses = await getUserAnalyses();
      setAnalyses(userAnalyses);
      
      // Generate progress metrics if analyses exist
      if (userAnalyses.length > 0) {
        const metrics = generateProgressMetrics(userAnalyses);
        setProgressData(metrics);
      }
    } catch (err) {
      const errorMessage = handleError(err, { context: 'loadUserData' });
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle image upload and analysis
  const handleImageUpload = async (imageFile, imageUrl) => {
    setUploadedImage(imageUrl);
    setIsAnalyzing(true);
    setCurrentStep('analyzing');
    setError(null);

    try {
      // Analyze the image
      const analysis = await analyzeHairLoss(imageFile, {
        gender: 'male', // In a real app, this would come from user profile
        detailedAnalysis: true
      });
      
      // Save analysis result if user is authenticated
      if (currentUser) {
        // Upload image to storage
        const storedImageUrl = await uploadImage(imageFile);
        
        // Save analysis to database
        await saveAnalysisResult(analysis, storedImageUrl);
        
        // Reload user data to include the new analysis
        await loadUserData();
      }
      
      setAnalysisData(analysis);
      setCurrentStep('results');
    } catch (error) {
      console.error('Analysis failed:', error);
      const errorMessage = handleError(error, { context: 'imageAnalysis' });
      setError(errorMessage);
      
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
        ],
        prognosis: 'With consistent treatment, moderate improvement may be possible over 6-12 months.'
      };
      setAnalysisData(mockAnalysis);
      setCurrentStep('results');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle multiple image analysis for comparison
  const handleMultipleImageAnalysis = async (imageFiles) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const comparisonResults = await analyzeMultipleImages(imageFiles);
      // In a real app, you would save these results and update the UI
      console.log('Comparison results:', comparisonResults);
      return comparisonResults;
    } catch (error) {
      const errorMessage = handleError(error, { context: 'multipleImageAnalysis' });
      setError(errorMessage);
      return null;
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
    setError(null);
  };

  // Main content for the home page
  const renderMainContent = () => (
    <main className="container mx-auto px-4 py-8">
      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg">
          <p className="font-medium">{error}</p>
        </div>
      )}
      
      {currentStep === 'upload' && (
        <ImageUpload onImageUpload={handleImageUpload} />
      )}
      
      {currentStep === 'analyzing' && (
        <div className="flex flex-col items-center justify-center min-h-96 animate-fade-in">
          <LoadingIndicator size="xlarge" text="Analyzing Your Hair..." />
          <p className="text-gray-500 text-center max-w-md mt-4">
            Our AI is carefully examining your photo to provide accurate hair loss assessment and personalized recommendations.
          </p>
        </div>
      )}
      
      {currentStep === 'results' && analysisData && (
        <ErrorBoundary componentName="AnalysisResults">
          <AnalysisResults 
            data={analysisData}
            image={uploadedImage}
            onViewTreatment={handleViewTreatment}
            onReset={handleReset}
          />
        </ErrorBoundary>
      )}
      
      {currentStep === 'treatment' && analysisData && (
        <ErrorBoundary componentName="TreatmentPlan">
          <TreatmentPlan 
            data={analysisData}
            onStartTracking={handleStartTracking}
            onBack={() => setCurrentStep('results')}
          />
        </ErrorBoundary>
      )}
      
      {currentStep === 'tracking' && (
        <ErrorBoundary componentName="ProgressTracker">
          <ProgressTracker 
            analyses={analyses}
            progressData={progressData}
            onBack={() => setCurrentStep('treatment')}
            onReset={handleReset}
          />
        </ErrorBoundary>
      )}
    </main>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <ErrorBoundary componentName="Header">
        <Header />
      </ErrorBoundary>
      
      <Routes>
        <Route path="/" element={renderMainContent()} />
        
        <Route path="/login" element={
          currentUser ? <Navigate to="/profile" replace /> : <AuthWrapper />
        } />
        
        <Route path="/profile" element={
          <ProtectedRoute>
            <ErrorBoundary componentName="UserProfile">
              <UserProfile />
            </ErrorBoundary>
          </ProtectedRoute>
        } />
        
        <Route path="/privacy" element={
          <ProtectedRoute>
            <ErrorBoundary componentName="PrivacySettings">
              <PrivacySettings />
            </ErrorBoundary>
          </ProtectedRoute>
        } />
        
        <Route path="/reminders" element={
          <ProtectedRoute>
            <ErrorBoundary componentName="ReminderSettings">
              <ReminderSettings />
            </ErrorBoundary>
          </ProtectedRoute>
        } />
        
        <Route path="/progress" element={
          <ProtectedRoute>
            <ErrorBoundary componentName="ProgressTracker">
              <ProgressTracker 
                analyses={analyses}
                progressData={progressData}
                onReset={handleReset}
              />
            </ErrorBoundary>
          </ProtectedRoute>
        } />
        
        <Route path="*" element={
          <div className="container mx-auto px-4 py-16 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Page Not Found</h2>
            <p className="text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
            <a href="/" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
              Go to Home
            </a>
          </div>
        } />
      </Routes>
    </div>
  );
}

// Root App component with providers
function App() {
  return (
    <ErrorBoundary 
      componentName="App" 
      title="Application Error"
      message="We encountered an unexpected error. Please refresh the page or try again later."
      showErrorDetails={false}
    >
      <Router>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
