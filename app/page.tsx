'use client';

import { useState } from 'react';
import ImageUpload from './components/ImageUpload';
import ChatInterface from './components/ChatInterface';

interface DetectionResult {
  objects: Array<{
    class: string;
    confidence: number;
    bbox: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>;
  mainObject: string;
  suggestedPersonality: string;
}

export default function Home() {
  const [detectionResult, setDetectionResult] = useState<DetectionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleImageUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setDetectionResult(null);
    setUploadedImage(null);

    try {
      // Create preview URL
      const imageUrl = URL.createObjectURL(file);
      setUploadedImage(imageUrl);

      // Prepare form data
      const formData = new FormData();
      formData.append('image', file);

      // Send to detection API
      const response = await fetch('/api/detect-object', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to detect objects');
      }

      const result: DetectionResult = await response.json();
      setDetectionResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const resetApp = () => {
    setDetectionResult(null);
    setError(null);
    setUploadedImage(null);
    if (uploadedImage) {
      URL.revokeObjectURL(uploadedImage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            AI Personality Chatbot
          </h1>
          <p className="text-lg text-gray-600">
            Upload an image and chat with an AI that takes on the personality of the detected object
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Image Upload and Detection */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Upload Image
              </h2>
              
              <ImageUpload 
                onImageUpload={handleImageUpload}
                isLoading={isLoading}
              />

              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-600">{error}</p>
                </div>
              )}

              {uploadedImage && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Uploaded Image
                  </h3>
                  <img
                    src={uploadedImage}
                    alt="Uploaded"
                    className="w-full max-w-md mx-auto rounded-lg shadow-md"
                  />
                </div>
              )}
            </div>

            {/* Detection Results */}
            {detectionResult && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Detection Results
                </h2>
                
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h3 className="font-semibold text-blue-900">
                      Main Object: {detectionResult.mainObject}
                    </h3>
                    <p className="text-blue-700">
                      Personality: {detectionResult.suggestedPersonality}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">All Detected Objects:</h4>
                    <div className="space-y-2">
                      {detectionResult.objects.map((obj, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-md">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium text-gray-900">{obj.class}</p>
                              <p className="text-sm text-gray-600">
                                Position: ({obj.bbox.x.toFixed(1)}, {obj.bbox.y.toFixed(1)}) 
                                Size: {obj.bbox.width.toFixed(1)}×{obj.bbox.height.toFixed(1)}
                              </p>
                            </div>
                            <span className="text-sm text-gray-500">
                              {(obj.confidence * 100).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={resetApp}
                    className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                  >
                    Upload New Image
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Chat Interface */}
          <div className="space-y-6">
            {detectionResult ? (
              <ChatInterface
                objectName={detectionResult.mainObject}
                personality={detectionResult.suggestedPersonality}
                isActive={true}
              />
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Chat Interface
                  </h3>
                  <p className="text-gray-500">
                    Upload an image to start chatting with an AI personality
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
