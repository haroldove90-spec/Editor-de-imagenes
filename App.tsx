
import React from 'react';
import ImageEditor from './components/ImageEditor';
import { SparklesIcon } from './components/Icons';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <header className="py-4 px-6 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <SparklesIcon className="w-8 h-8 text-indigo-400" />
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 text-transparent bg-clip-text">
              Gemini Image Editor
            </h1>
          </div>
          <p className="text-sm text-gray-400 hidden sm:block">Edit images with the power of AI</p>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 md:p-8">
        <ImageEditor />
      </main>
      <footer className="text-center p-4 text-xs text-gray-600">
        <p>Powered by Gemini 2.5 Flash Image</p>
      </footer>
    </div>
  );
};

export default App;
