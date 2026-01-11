
import React, { useState } from 'react';

interface ChatSetupProps {
    onStart: (prompt: string) => void;
    isLoading: boolean;
}

const ChatSetup: React.FC<ChatSetupProps> = ({ onStart, isLoading }) => {
    const [prompt, setPrompt] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim()) {
            onStart(prompt);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <div className="w-full max-w-2xl bg-gray-900/50 backdrop-blur-md rounded-xl p-8 shadow-2xl border border-gray-700/50">
                <h2 className="text-2xl font-bold font-serif mb-4 text-purple-300">Forge Your Saga</h2>
                <p className="text-gray-300 mb-6">
                    Describe your character and the world they inhabit. What grand quest awaits, or what quiet mystery will you unravel? The more detail you provide, the richer your adventure will be.
                </p>
                <form onSubmit={handleSubmit} className="w-full flex flex-col items-center">
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., I am Elara, a rogue shadow-mage in the cyberpunk city of Neo-Aethel, searching for a stolen data-crystal that holds my past..."
                        className="w-full p-3 h-40 bg-gray-800/50 text-white rounded-lg border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none placeholder-gray-500 transition duration-300 resize-y"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !prompt.trim()}
                        className="mt-6 px-8 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition duration-300 flex items-center justify-center shadow-lg"
                    >
                        {isLoading ? 'Weaving the threads of fate...' : 'Start Adventure'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatSetup;
