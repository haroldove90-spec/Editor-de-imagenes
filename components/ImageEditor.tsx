
import React, { useState, useRef, useCallback } from 'react';
import { editImageWithPrompt } from '../services/geminiService';
import { fileToGenerativePart } from '../utils/fileUtils';
import { UploadIcon, WandIcon, ImageIcon, AlertTriangleIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file (JPEG, PNG, etc.).');
        return;
      }
      setError(null);
      setOriginalImage(file);
      setEditedImageUrl(null); 
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please upload an image and provide an editing prompt.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setEditedImageUrl(null);

    try {
      const imagePart = await fileToGenerativePart(originalImage);
      const generatedImageBase64 = await editImageWithPrompt(imagePart, prompt);
      setEditedImageUrl(`data:${originalImage.type};base64,${generatedImageBase64}`);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Failed to generate image. ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt]);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };
  
  const examplePrompts = [
    "Make the person's silhouette slimmer",
    "Add a retro, vintage filter",
    "Change the background to a futuristic city",
    "Remove the person in the background"
  ];

  const handleExamplePromptClick = (example: string) => {
    setPrompt(example);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Controls Column */}
      <div className="lg:col-span-4 space-y-6">
        <div className="p-6 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-indigo-300">1. Upload Image</h2>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={triggerFileInput}
            className="w-full flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-indigo-400 hover:text-indigo-400 transition-colors duration-300"
          >
            <UploadIcon className="w-6 h-6 mr-2" />
            <span>{originalImage ? 'Change Image' : 'Select Image'}</span>
          </button>
          {originalImage && <p className="text-xs text-center mt-2 text-gray-500 truncate">{originalImage.name}</p>}
        </div>

        <div className="p-6 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-cyan-300">2. Describe Your Edit</h2>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Add a retro filter..."
            className="w-full h-32 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
            rows={4}
          />
          <div className="mt-3">
             <p className="text-sm text-gray-400 mb-2">Or try an example:</p>
             <div className="flex flex-wrap gap-2">
                {examplePrompts.map(p => (
                    <button key={p} onClick={() => handleExamplePromptClick(p)} className="text-xs bg-gray-700 hover:bg-cyan-800 text-gray-300 px-3 py-1 rounded-full transition-colors">
                        {p}
                    </button>
                ))}
             </div>
          </div>
        </div>
        
        <button
          onClick={handleGenerate}
          disabled={isLoading || !originalImage || !prompt.trim()}
          className="w-full flex items-center justify-center px-6 py-4 text-lg font-bold bg-gradient-to-r from-indigo-500 to-cyan-500 text-white rounded-lg shadow-lg hover:from-indigo-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
        >
          {isLoading ? (
            <>
              <LoadingSpinner className="w-6 h-6 mr-3" />
              Generating...
            </>
          ) : (
            <>
              <WandIcon className="w-6 h-6 mr-3" />
              Generate Image
            </>
          )}
        </button>
        {error && (
            <div className="mt-4 p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-lg flex items-start">
              <AlertTriangleIcon className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
      </div>

      {/* Image Display Column */}
      <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg flex flex-col">
          <h3 className="text-lg font-semibold mb-3 text-center text-gray-400">Original</h3>
          <div className="flex-grow flex items-center justify-center bg-black/20 rounded-md overflow-hidden min-h-[300px]">
            {originalImageUrl ? (
              <img src={originalImageUrl} alt="Original" className="max-w-full max-h-full object-contain" />
            ) : (
              <div className="text-center text-gray-500">
                <ImageIcon className="w-16 h-16 mx-auto mb-2" />
                <p>Upload an image to start</p>
              </div>
            )}
          </div>
        </div>
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg flex flex-col">
          <h3 className="text-lg font-semibold mb-3 text-center text-gray-400">Edited</h3>
          <div className="flex-grow flex items-center justify-center bg-black/20 rounded-md overflow-hidden min-h-[300px] relative">
            {isLoading && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
                <LoadingSpinner className="w-12 h-12"/>
                <p className="mt-4 text-lg font-medium">Gemini is creating...</p>
              </div>
            )}
            {editedImageUrl ? (
              <img src={editedImageUrl} alt="Edited" className="max-w-full max-h-full object-contain" />
            ) : (
               <div className="text-center text-gray-500">
                <WandIcon className="w-16 h-16 mx-auto mb-2" />
                <p>Your edited image will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
