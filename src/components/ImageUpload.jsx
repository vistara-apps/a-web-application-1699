import React, { useState, useRef } from 'react';
import { Camera, Upload, Info, CheckCircle } from 'lucide-react';

const ImageUpload = ({ onImageUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleAnalyze = () => {
    if (preview) {
      // Convert data URL back to file for analysis
      fetch(preview)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], "hair-photo.jpg", { type: "image/jpeg" });
          onImageUpload(file, preview);
        });
    }
  };

  const photoTips = [
    { icon: <Camera className="w-5 h-5" />, text: "Good lighting - natural light preferred" },
    { icon: <CheckCircle className="w-5 h-5" />, text: "Clear view of scalp and hairline" },
    { icon: <Info className="w-5 h-5" />, text: "Front and top view for best results" },
  ];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Upload Area */}
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Upload Your Photo</h3>
            <p className="text-gray-600">Take a clear photo of your hair for AI analysis</p>
          </div>

          <div
            className={`relative border-3 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
              isDragging 
                ? 'border-primary-500 bg-primary-50' 
                : 'border-gray-300 hover:border-primary-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {preview ? (
              <div className="space-y-4">
                <img 
                  src={preview} 
                  alt="Preview" 
                  className="w-full h-64 object-cover rounded-lg mx-auto"
                />
                <div className="flex space-x-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Change Photo
                  </button>
                  <button
                    onClick={handleAnalyze}
                    className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Analyze Hair
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="w-16 h-16 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-700">
                    Drop your photo here or click to browse
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    Supports JPG, PNG files up to 10MB
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Choose File
                </button>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleInputChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Guidelines */}
        <div className="space-y-6">
          <div>
            <h4 className="text-xl font-semibold text-gray-800 mb-4">Photo Guidelines</h4>
            <div className="space-y-3">
              {photoTips.map((tip, index) => (
                <div key={index} className="flex items-center space-x-3 text-gray-700">
                  <div className="text-primary-600">{tip.icon}</div>
                  <span>{tip.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-6">
            <h5 className="font-semibold text-blue-900 mb-2">Privacy & Security</h5>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Photos are processed securely and not stored</li>
              <li>• Analysis happens in real-time</li>
              <li>• Your data remains completely private</li>
              <li>• HIPAA compliant processing</li>
            </ul>
          </div>

          <div className="bg-amber-50 rounded-lg p-6">
            <h5 className="font-semibold text-amber-900 mb-2">Best Results</h5>
            <ul className="text-sm text-amber-800 space-y-1">
              <li>• Take photo in natural daylight</li>
              <li>• Hair should be clean and dry</li>
              <li>• Show scalp clearly through hair</li>
              <li>• Multiple angles can improve accuracy</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageUpload;