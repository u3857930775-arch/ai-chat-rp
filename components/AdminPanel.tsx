
import React, { useState } from 'react';
import { X } from './Icons';

export interface BackgroundConfig {
  starCount: number;
  nebula1Color1: string;
  nebula1Color2: string;
  nebula2Color1: string;
  supernovaFrequency: number;
}

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  config: BackgroundConfig;
  onConfigChange: (newConfig: BackgroundConfig) => void;
  onInjectMessage: (message: string) => void;
  onClearAllData: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, config, onConfigChange, onInjectMessage, onClearAllData }) => {
  const [localConfig, setLocalConfig] = useState<BackgroundConfig>(config);
  const [gmMessage, setGmMessage] = useState('');

  if (!isOpen) return null;

  const handleConfigFieldChange = (field: keyof BackgroundConfig, value: string | number) => {
    setLocalConfig(prev => ({ ...prev, [field]: value }));
  };
  
  const handleSave = () => {
      onConfigChange(localConfig);
      // Maybe add a small "saved" confirmation
  };

  const handleReset = () => {
      const defaultConfig: BackgroundConfig = {
        starCount: 200,
        nebula1Color1: '#6c3da1',
        nebula1Color2: '#3a388a',
        nebula2Color1: '#3498db',
        supernovaFrequency: 25,
      };
      setLocalConfig(defaultConfig);
      onConfigChange(defaultConfig);
  };
  
  const handleInject = () => {
    if (gmMessage.trim()) {
      onInjectMessage(gmMessage);
      setGmMessage('');
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to delete ALL chat sessions? This action cannot be undone.')) {
        onClearAllData();
    }
  }

  const renderInput = (label: string, id: keyof BackgroundConfig, type: string, props = {}) => (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <input
        type={type}
        id={id}
        value={localConfig[id]}
        onChange={(e) => handleConfigFieldChange(id, type === 'number' ? parseInt(e.target.value) : e.target.value)}
        className="w-full p-2 bg-gray-800/50 text-white rounded-md text-sm border border-gray-600 focus:outline-none focus:ring-1 focus:ring-purple-500"
        {...props}
      />
    </div>
  );

  return (
    <div className="fixed bottom-4 right-4 z-40 bg-gray-900/80 backdrop-blur-md border border-purple-500/50 rounded-lg shadow-2xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
      <button onClick={onClose} className="absolute top-4 right-4 p-1 text-gray-400 hover:text-white">
        <X className="w-6 h-6" />
      </button>
      <h2 className="text-xl font-bold text-purple-300 mb-4 font-serif">Admin Control Panel</h2>
      
      {/* Background Customization */}
      <div className="mb-6 p-4 border border-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-200 mb-3">Background Customization</h3>
          {renderInput('Star Count', 'starCount', 'number', { min: 0, max: 500 })}
          {renderInput('Nebula 1 Color 1', 'nebula1Color1', 'color')}
          {renderInput('Nebula 1 Color 2', 'nebula1Color2', 'color')}
          {renderInput('Nebula 2 Color 1', 'nebula2Color1', 'color')}
          {renderInput('Supernova Frequency (seconds)', 'supernovaFrequency', 'number', { min: 5, max: 120 })}
          <div className="flex space-x-2 mt-2">
              <button onClick={handleSave} className="flex-1 px-4 py-2 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">Save Changes</button>
              <button onClick={handleReset} className="flex-1 px-4 py-2 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">Reset to Defaults</button>
          </div>
      </div>

      {/* Owner Chat Tools */}
      <div className="mb-6 p-4 border border-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-200 mb-3">Owner Chat</h3>
          <textarea
              value={gmMessage}
              onChange={(e) => setGmMessage(e.target.value)}
              placeholder="Inject a message into the current chat..."
              className="w-full p-2 h-24 bg-gray-800/50 text-white rounded-md border border-gray-600 focus:ring-1 focus:ring-purple-500 focus:outline-none resize-y"
          />
          <button onClick={handleInject} className="mt-2 w-full px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors">Send Message as Owner</button>
      </div>
      
      {/* System Tools */}
      <div className="p-4 border border-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-200 mb-3">System Tools</h3>
           <button onClick={handleClearData} className="w-full px-4 py-2 bg-red-700 text-white rounded-md hover:bg-red-800 transition-colors">Clear All Chat Data</button>
      </div>

    </div>
  );
};

export default AdminPanel;
