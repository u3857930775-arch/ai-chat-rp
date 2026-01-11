
import React from 'react';

interface LoadingIndicatorProps {
  text?: string;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ text }) => {
  return (
    <div className="flex justify-start">
      <div className="max-w-xs md:max-w-md lg:max-w-2xl p-4 rounded-2xl shadow-lg backdrop-blur-sm bg-gray-800/80 text-gray-200 rounded-bl-none">
        {text ? (
          <p className="text-sm italic text-gray-300">{text}</p>
        ) : (
          <div className="flex items-center space-x-2">
            <div className="w-2.5 h-2.5 bg-gray-400 rounded-full animate-pulse"></div>
            <div className="w-2.5 h-2.5 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2.5 h-2.5 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingIndicator;
