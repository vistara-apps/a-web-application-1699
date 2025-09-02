import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Camera } from 'lucide-react';

const PhotoComparison = ({ photos, initialIndex = 0 }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [nextIndex, setNextIndex] = useState(initialIndex + 1);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    // Set next index when current index changes
    setNextIndex((currentIndex + 1) % photos.length);
  }, [currentIndex, photos.length]);

  const handlePrevious = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % photos.length);
  };

  const handleZoomIn = () => {
    setZoomLevel((prevZoom) => Math.min(prevZoom + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel((prevZoom) => Math.max(prevZoom - 0.25, 1));
  };

  const toggleOverlay = () => {
    setShowOverlay(!showOverlay);
  };

  // If no photos are provided, show placeholder
  if (!photos || photos.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <Camera className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-700 mb-1">No photos available</h3>
        <p className="text-sm text-gray-500">
          Upload photos to track your progress over time
        </p>
      </div>
    );
  }

  // If only one photo is provided, show single photo view
  if (photos.length === 1) {
    return (
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="relative">
          <img
            src={photos[0].url}
            alt={`Photo from ${photos[0].date}`}
            className="w-full h-64 object-cover"
            style={{ transform: `scale(${zoomLevel})` }}
          />
          <div className="absolute bottom-4 right-4 flex space-x-2">
            <button
              onClick={handleZoomIn}
              className="p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
            >
              <ZoomIn className="w-5 h-5 text-gray-700" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
              disabled={zoomLevel <= 1}
            >
              <ZoomOut className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        </div>
        <div className="p-4">
          <div className="text-sm font-medium text-gray-700">
            {new Date(photos[0].date).toLocaleDateString()}
          </div>
          {photos[0].note && (
            <div className="text-sm text-gray-500 mt-1">{photos[0].note}</div>
          )}
        </div>
      </div>
    );
  }

  // Multiple photos - show comparison view
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800">Photo Comparison</h3>
        <p className="text-sm text-gray-600">
          Compare your progress over time
        </p>
      </div>

      <div className="relative">
        <div className="flex">
          {/* Before image */}
          <div className="w-1/2 relative">
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 text-white font-medium z-10">
              Before
            </div>
            <img
              src={photos[currentIndex].url}
              alt={`Before: ${new Date(photos[currentIndex].date).toLocaleDateString()}`}
              className="w-full h-64 object-cover"
              style={{ transform: `scale(${zoomLevel})` }}
            />
          </div>

          {/* After image */}
          <div className="w-1/2 relative">
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 text-white font-medium z-10">
              After
            </div>
            <img
              src={photos[nextIndex].url}
              alt={`After: ${new Date(photos[nextIndex].date).toLocaleDateString()}`}
              className="w-full h-64 object-cover"
              style={{ transform: `scale(${zoomLevel})` }}
            />
          </div>
        </div>

        {/* Overlay toggle button */}
        <button
          onClick={toggleOverlay}
          className="absolute top-4 right-4 p-2 bg-white/80 rounded-lg hover:bg-white transition-colors text-xs font-medium"
        >
          {showOverlay ? 'Hide Overlay' : 'Show Overlay'}
        </button>

        {/* Overlay for direct comparison */}
        {showOverlay && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="relative w-3/4 h-3/4">
              <img
                src={photos[currentIndex].url}
                alt="Before overlay"
                className="absolute inset-0 w-full h-full object-contain opacity-70"
              />
              <img
                src={photos[nextIndex].url}
                alt="After overlay"
                className="absolute inset-0 w-full h-full object-contain opacity-70 mix-blend-difference"
              />
            </div>
          </div>
        )}

        {/* Navigation controls */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-4">
          <button
            onClick={handlePrevious}
            className="p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          <button
            onClick={handleNext}
            className="p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-4 right-4 flex space-x-2">
          <button
            onClick={handleZoomIn}
            className="p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
          >
            <ZoomIn className="w-5 h-5 text-gray-700" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
            disabled={zoomLevel <= 1}
          >
            <ZoomOut className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </div>

      <div className="p-4 flex justify-between items-center">
        <div>
          <div className="text-sm font-medium text-gray-700">
            {new Date(photos[currentIndex].date).toLocaleDateString()}
          </div>
          {photos[currentIndex].note && (
            <div className="text-xs text-gray-500">{photos[currentIndex].note}</div>
          )}
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-gray-700">
            {new Date(photos[nextIndex].date).toLocaleDateString()}
          </div>
          {photos[nextIndex].note && (
            <div className="text-xs text-gray-500">{photos[nextIndex].note}</div>
          )}
        </div>
      </div>

      {/* Time difference */}
      <div className="p-4 pt-0 text-center">
        <div className="text-xs text-gray-500">
          {calculateTimeDifference(photos[currentIndex].date, photos[nextIndex].date)}
        </div>
      </div>
    </div>
  );
};

// Helper function to calculate time difference between two dates
function calculateTimeDifference(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  
  const diffTime = Math.abs(d2 - d1);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 30) {
    return `${diffDays} days between photos`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} ${months === 1 ? 'month' : 'months'} between photos`;
  } else {
    const years = Math.floor(diffDays / 365);
    const remainingMonths = Math.floor((diffDays % 365) / 30);
    
    if (remainingMonths === 0) {
      return `${years} ${years === 1 ? 'year' : 'years'} between photos`;
    } else {
      return `${years} ${years === 1 ? 'year' : 'years'} and ${remainingMonths} ${
        remainingMonths === 1 ? 'month' : 'months'
      } between photos`;
    }
  }
}

export default PhotoComparison;

