
import React, { useState } from 'react';

interface NameSetupProps {
    onNameSet: (name: string) => void;
}

const NameSetup: React.FC<NameSetupProps> = ({ onNameSet }) => {
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim().toLowerCase() === 'owner') {
            setError('"owner" is a reserved name. Please choose another.');
            setTimeout(() => setError(''), 5000);
            return;
        }

        if (name.trim()) {
            onNameSet(name.trim());
        }
    };

    return (
        <div className="relative z-10 text-center w-full max-w-md mx-auto">
             <div className="w-full bg-gray-900/50 backdrop-blur-md rounded-xl p-8 shadow-2xl border border-gray-700/50">
                <h2 className="text-2xl font-bold font-serif mb-4 text-purple-300">Who are you, adventurer?</h2>
                <p className="text-gray-300 mb-6">
                    Before your saga can begin, you must be known. Please, tell us your name.
                </p>
                <form onSubmit={handleSubmit} className="w-full flex flex-col items-center">
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
                            if (error) setError('');
                        }}
                        placeholder="Enter your name..."
                        className="w-full p-3 bg-gray-800/50 text-white text-center rounded-lg border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none placeholder-gray-500 transition duration-300"
                        autoFocus
                    />
                    {error && <p className="text-red-400 text-sm mt-2 animate-fade-out-long">{error}</p>}
                    <button
                        type="submit"
                        disabled={!name.trim()}
                        className="mt-6 px-8 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition duration-300 flex items-center justify-center shadow-lg"
                    >
                        Begin Adventure
                    </button>
                </form>
            </div>
        </div>
    );
};

export default NameSetup;
