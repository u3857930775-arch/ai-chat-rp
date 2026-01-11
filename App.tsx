
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Chat, Content } from '@google/genai';
import { Message, Role, ChatSession } from './types';
import { createChatSession, generateImageFromPrompt } from './services/geminiService';
import Background from './components/Background';
import ChatBubble from './components/ChatBubble';
import LoadingIndicator from './components/LoadingIndicator';
import ChatSidebar from './components/ChatSidebar';
import ChatSetup from './components/ChatSetup';
import StarfieldRacer from './components/StarfieldRacer';
import AdminPanel, { BackgroundConfig } from './components/AdminPanel';
import NameSetup from './components/NameSetup';
import { Send, Joystick, Menu, Volume2, VolumeX, Music, Shield, X, Image } from './components/Icons';
import * as AudioEngine from './components/AudioEngine';

const DEFAULT_BACKGROUND_CONFIG: BackgroundConfig = {
  starCount: 200,
  nebula1Color1: '#6c3da1',
  nebula1Color2: '#3a388a',
  nebula2Color1: '#3498db',
  supernovaFrequency: 25,
};

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [isGameOpen, setIsGameOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [isMusicMenuOpen, setIsMusicMenuOpen] = useState(false);
  const [musicIdInput, setMusicIdInput] = useState('');
  const [currentMusicId, setCurrentMusicId] = useState('default');
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isCodePromptOpen, setIsCodePromptOpen] = useState(false);
  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [backgroundConfig, setBackgroundConfig] = useState<BackgroundConfig>(DEFAULT_BACKGROUND_CONFIG);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const musicMenuRef = useRef<HTMLDivElement>(null);
  
  // Load sessions and admin config from localStorage on initial render
  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem('ai-roleplay-chats');
      if (savedSessions) {
        const parsedSessions = JSON.parse(savedSessions);
        if (parsedSessions.length > 0) {
          setSessions(parsedSessions);
          setActiveSessionId(parsedSessions[0].id);
        }
      }
      const savedConfig = localStorage.getItem('ai-roleplay-admin-config');
      if (savedConfig) {
          setBackgroundConfig(JSON.parse(savedConfig));
      }
    } catch (error) {
        console.error("Failed to load data from localStorage:", error);
    }
  }, []);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    if (sessions.length > 0 || localStorage.getItem('ai-roleplay-chats')) {
        localStorage.setItem('ai-roleplay-chats', JSON.stringify(sessions));
        if (sessions.length > 0) setSaveStatus('saved');
    }
  }, [sessions]);
  
  // Save background config whenever it changes
  useEffect(() => {
    localStorage.setItem('ai-roleplay-admin-config', JSON.stringify(backgroundConfig));
  }, [backgroundConfig]);
  
  // Timer to reset save status for UI feedback
  useEffect(() => {
    if (saveStatus === 'saved') {
      const timer = setTimeout(() => {
        setSaveStatus('idle');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  // Re-initialize chat object when active session changes
  useEffect(() => {
    const activeSession = sessions.find(s => s.id === activeSessionId);
    if (activeSession) {
      const history: Content[] = activeSession.messages
        .filter(msg => msg.role !== Role.GM) // GMs don't have history turns
        .map(msg => ({
          role: msg.role,
          parts: [{ text: msg.text }]
        }));
      try {
        const chatSession = createChatSession(history);
        setChat(chatSession);
      } catch (error) {
        console.error("Failed to create chat session:", error);
      }
    }
  }, [activeSessionId, sessions]);
  
  // Handle closing music menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (musicMenuRef.current && !musicMenuRef.current.contains(event.target as Node)) {
        setIsMusicMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [musicMenuRef]);
  
  const handleNameSet = (name: string) => {
    setUsername(name);
    AudioEngine.initAudio();
    setAudioReady(true);
    if (!isMuted) {
      AudioEngine.playMusicById(currentMusicId);
    }
    if (sessions.length === 0) {
        handleNewChat();
    }
  };
  
  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    AudioEngine.toggleMute(newMutedState);
    if (newMutedState) {
        AudioEngine.stopMusic();
    } else {
        AudioEngine.playMusicById(currentMusicId);
    }
  };
  
  const handleOpenGame = () => {
    setIsGameOpen(true);
    AudioEngine.stopMusic();
  };

  const handleCloseGame = () => {
    setIsGameOpen(false);
    if (!isMuted) {
      AudioEngine.playMusicById(currentMusicId);
    }
  };


  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [sessions, activeSessionId]);

  const updateActiveSession = (updateFn: (session: ChatSession) => ChatSession) => {
    setSessions(prevSessions =>
      prevSessions.map(session =>
        session.id === activeSessionId ? updateFn(session) : session
      )
    );
  };

  const handleNewChat = () => {
    const newSession: ChatSession = {
      id: Date.now().toString(),
      title: 'New Adventure',
      messages: [],
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setIsSidebarOpen(false);
  };
  
  const handleDeleteChat = (sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    if (activeSessionId === sessionId) {
        const remainingSessions = sessions.filter(s => s.id !== sessionId);
        if (remainingSessions.length > 0) {
            setActiveSessionId(remainingSessions[0].id);
        } else {
            handleNewChat();
        }
    }
  };

  const handleClearAllData = () => {
    setSessions([]);
    setActiveSessionId(null);
    localStorage.removeItem('ai-roleplay-chats');
    handleNewChat();
  };
  
  const handleSelectChat = (sessionId: string) => {
    setActiveSessionId(sessionId);
    setIsSidebarOpen(false);
  };
  
  const handleRenameChat = (sessionId: string, newTitle: string) => {
    if (!newTitle.trim()) return;
    setSessions(prevSessions =>
        prevSessions.map(session =>
            session.id === sessionId ? { ...session, title: newTitle.trim() } : session
        )
    );
  };
  
  const handleChangeMusic = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = musicIdInput.trim() || 'default';
    setCurrentMusicId(newId);
    if (!isMuted) {
        AudioEngine.playMusicById(newId);
    }
    setMusicIdInput('');
    setIsMusicMenuOpen(false);
  };

  const handleSendMessage = async (prompt: string, isSetup: boolean = false) => {
    const isContinuation = !prompt.trim() && !isSetup;
    const effectivePrompt = isContinuation ? "Continue the story. What happens next?" : prompt.trim();

    if (!effectivePrompt || isLoading || isGeneratingImage || !chat) return;

    if (!isContinuation) {
      const userMessage: Message = { role: Role.USER, text: effectivePrompt, author: username || 'User' };
      if (isSetup) {
        const newTitle = effectivePrompt.length > 40 ? effectivePrompt.substring(0, 37) + '...' : effectivePrompt;
        updateActiveSession(session => ({ ...session, title: newTitle, messages: [userMessage] }));
      } else {
        updateActiveSession(session => ({ ...session, messages: [...session.messages, userMessage] }));
      }
    }

    setInput('');
    setIsLoading(true);

    try {
      const response = await chat.sendMessage({ message: effectivePrompt });
      const modelMessage: Message = { role: Role.MODEL, text: response.text };
      updateActiveSession(session => ({ ...session, messages: [...session.messages, modelMessage] }));
    } catch (error) {
      console.error('Error sending message to Gemini:', error);
      const errorMessage: Message = {
        role: Role.MODEL,
        text: "An unexpected ripple in the cosmos has disrupted our connection. Please try your message again.",
      };
      updateActiveSession(session => ({ ...session, messages: [...session.messages, errorMessage] }));
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleVisualizeScene = async () => {
    const activeSession = sessions.find(s => s.id === activeSessionId);
    if (!activeSession || isLoading || isGeneratingImage) return;

    const lastModelMessage = [...activeSession.messages].reverse().find(m => m.role === Role.MODEL && m.text.trim() !== '' && !m.imageUrl);

    if (!lastModelMessage) return;

    setIsGeneratingImage(true);
    const imageUrl = await generateImageFromPrompt(lastModelMessage.text);
    setIsGeneratingImage(false);

    if (imageUrl) {
        const imageMessage: Message = {
            role: Role.MODEL,
            text: '',
            imageUrl: imageUrl,
        };
        updateActiveSession(session => ({ ...session, messages: [...session.messages, imageMessage] }));
    } else {
        const errorMessage: Message = {
            role: Role.GM,
            text: "The ether was too turbulent to conjure a vision. Please try again later.",
            author: "owner",
        };
        updateActiveSession(session => ({ ...session, messages: [...session.messages, errorMessage] }));
    }
  };

  const handleInjectMessage = (messageText: string) => {
    const gmMessage: Message = { role: Role.GM, text: messageText, author: 'owner' };
    updateActiveSession(session => ({...session, messages: [...session.messages, gmMessage]}));
  };
  
  const activeSession = sessions.find(s => s.id === activeSessionId);

  const handleRewind = (index: number) => {
    if (!activeSession || index < 0) return;
    const newMessages = activeSession.messages.slice(0, index + 1);
    updateActiveSession(session => ({...session, messages: newMessages}));
  };
  
  const handleEdit = (index: number, newText: string) => {
      const messagesBefore = activeSession?.messages.slice(0, index) || [];
      const editedUserMessage: Message = { role: Role.USER, text: newText, author: username || 'User' };
      const newMessages = [...messagesBefore, editedUserMessage];
      
      updateActiveSession(session => ({ ...session, messages: newMessages }));
      
      const chatHistory = newMessages.map(m => ({role: m.role, parts: [{text: m.text}]}));
      const tempChat = createChatSession(chatHistory);

      setIsLoading(true);
      tempChat.sendMessage({ message: newText }).then(response => {
        const modelMessage: Message = { role: Role.MODEL, text: response.text };
        updateActiveSession(session => ({...session, messages: [...session.messages, modelMessage]}));
      }).catch(error => {
        console.error("Error resending after edit:", error);
      }).finally(() => setIsLoading(false));
  };
  
  const handleRegenerate = (index: number) => {
      if (!activeSession) return;
      const messagesBefore = activeSession.messages.slice(0, index);
      const userPrompt = activeSession.messages[index - 1].text;
      
      updateActiveSession(session => ({...session, messages: messagesBefore}));
      
      const chatHistory = messagesBefore.map(m => ({role: m.role, parts: [{text: m.text}]}));
      const tempChat = createChatSession(chatHistory);

      setIsLoading(true);
      tempChat.sendMessage({ message: userPrompt }).then(response => {
        const modelMessage: Message = { role: Role.MODEL, text: response.text };
        updateActiveSession(session => ({...session, messages: [...session.messages, modelMessage]}));
      }).catch(error => {
        console.error("Error regenerating:", error);
      }).finally(() => setIsLoading(false));
  };

  const handleDelete = (index: number) => {
    if (!activeSession) return;
    const messageToDelete = activeSession.messages[index];
    let newMessages;
    if (messageToDelete.role === Role.USER && activeSession.messages[index + 1]?.role === Role.MODEL) {
      newMessages = activeSession.messages.filter((_, i) => i !== index && i !== index + 1);
    } else {
      newMessages = activeSession.messages.filter((_, i) => i !== index);
    }
    updateActiveSession(session => ({...session, messages: newMessages}));
  };
  
    const handleCodePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminCodeInput === '1409') {
      setIsAdminPanelOpen(true);
      setIsCodePromptOpen(false);
      setAdminCodeInput('');
      setCodeError('');
    } else {
      setCodeError('Incorrect Code. Access Denied.');
      setAdminCodeInput('');
      const modal = document.getElementById('admin-code-modal');
      if (modal) {
          modal.classList.add('animate-shake');
          setTimeout(() => {
              modal.classList.remove('animate-shake');
          }, 820);
      }
      setTimeout(() => {
          setCodeError('');
      }, 5000);
    }
  };

  const handleCloseCodePrompt = () => {
      setIsCodePromptOpen(false);
      setAdminCodeInput('');
      setCodeError('');
  }

  if (!username) {
    return (
      <div className="relative w-screen h-screen overflow-hidden flex font-sans bg-black text-white items-center justify-center">
        <Background config={backgroundConfig} />
        <NameSetup onNameSet={handleNameSet} />
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden flex font-sans bg-black text-white">
      <Background config={backgroundConfig} />
      {isGameOpen && <StarfieldRacer onClose={handleCloseGame} />}

      {isCodePromptOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center backdrop-blur-sm">
            <div id="admin-code-modal" className="bg-gray-900 border border-red-500/50 rounded-lg shadow-2xl p-6 relative w-full max-w-sm">
                 <button onClick={handleCloseCodePrompt} className="absolute top-4 right-4 p-1 text-gray-400 hover:text-white">
                    <X className="w-6 h-6" />
                </button>
                <h2 className="text-lg font-bold text-red-300 mb-4 text-center">Admin Access Required</h2>
                <form onSubmit={handleCodePromptSubmit}>
                    <input 
                        type="password"
                        value={adminCodeInput}
                        onChange={(e) => {
                            setAdminCodeInput(e.target.value);
                            if (codeError) setCodeError('');
                        }}
                        placeholder="Enter access code"
                        className="w-full p-3 bg-gray-800/50 text-white text-center rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                        autoFocus
                    />
                    {codeError && <p className="text-red-400 text-sm text-center mt-2 animate-fade-out-long">{codeError}</p>}
                    <button type="submit" className="mt-4 w-full px-4 py-2 bg-red-700 text-white rounded-md hover:bg-red-800 transition-colors">Authenticate</button>
                </form>
            </div>
        </div>
      )}

      <AdminPanel 
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        config={backgroundConfig}
        onConfigChange={setBackgroundConfig}
        onInjectMessage={handleInjectMessage}
        onClearAllData={handleClearAllData}
      />
      
      <ChatSidebar 
        sessions={sessions}
        activeSessionId={activeSessionId}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
        onSelectChat={handleSelectChat}
        onRenameChat={handleRenameChat}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      
      <div className="relative z-10 flex flex-col h-full flex-1">
        <header className="p-4 text-center text-white shadow-lg bg-black/30 backdrop-blur-sm flex items-center justify-between relative">
          <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 absolute left-2 top-1/2 -translate-y-1/2">
            <Menu className="w-6 h-6"/>
          </button>
          <div className="flex items-center gap-2 absolute left-4 md:left-2 top-1/2 -translate-y-1/2">
            <button onClick={toggleMute} className="p-2 hover:text-purple-400 transition-colors" aria-label="Toggle sound">
                {isMuted ? <VolumeX className="w-6 h-6"/> : <Volume2 className="w-6 h-6"/>}
            </button>
            <div ref={musicMenuRef} className="relative">
                <button onClick={() => setIsMusicMenuOpen(prev => !prev)} className="p-2 hover:text-purple-400 transition-colors" aria-label="Change music">
                    <Music className={`w-6 h-6 ${currentMusicId !== 'default' && currentMusicId !== 'off' ? 'text-purple-400' : ''}`} />
                </button>
                {isMusicMenuOpen && (
                    <div className="absolute top-full mt-2 w-72 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-lg shadow-xl p-3">
                        <p className="text-sm text-gray-300 mb-2 font-semibold">Change Ambiance</p>
                        <form onSubmit={handleChangeMusic}>
                            <input
                                type="text"
                                value={musicIdInput}
                                onChange={(e) => setMusicIdInput(e.target.value)}
                                placeholder="Enter Audio URL or ID"
                                className="w-full p-2 bg-gray-800/50 text-white rounded-md text-sm border border-gray-600 focus:outline-none focus:ring-1 focus:ring-purple-500"
                                autoFocus
                            />
                        </form>
                        <p className="text-xs text-gray-400 mt-2">
                            IDs: default, deep_space, pulsar_drone, forsaken_run, off. Or enter a direct audio URL.
                        </p>
                    </div>
                )}
            </div>
            <div className="h-6 flex items-center">
              {saveStatus === 'saved' && <span className="text-xs text-green-400 animate-fade-out-long">Saved ✓</span>}
            </div>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-wider font-serif mx-auto">Aetherium Chronicles</h1>
          <div className="flex items-center gap-2 absolute right-4 top-1/2 -translate-y-1/2">
            <button onClick={() => setIsCodePromptOpen(true)} className="p-2 hover:text-purple-400 transition-colors" aria-label="Open Admin Panel">
                <Shield className="w-6 h-6"/>
            </button>
            <button onClick={handleOpenGame} className="p-2 hover:text-purple-400 transition-colors" aria-label="Open mini-game">
               <Joystick className="w-6 h-6"/>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeSession && activeSession.messages.length > 0 ? (
            activeSession.messages.map((msg, index) => (
              <ChatBubble 
                key={`${activeSession.id}-${index}`}
                message={msg} 
                index={index}
                isLastMessage={index === activeSession.messages.length - 1}
                onRewind={handleRewind}
                onDelete={handleDelete}
                onRegenerate={handleRegenerate}
                onEdit={handleEdit}
              />
            ))
          ) : (
             <ChatSetup onStart={prompt => handleSendMessage(prompt, true)} isLoading={isLoading} />
          )}
          {isLoading && <LoadingIndicator />}
          {isGeneratingImage && <LoadingIndicator text="Conjuring a vision from the ether..." />}
          <div ref={chatEndRef} />
        </main>

        {activeSession && activeSession.messages.length > 0 && (
            <footer className="p-4 bg-black/30 backdrop-blur-sm sticky bottom-0">
                <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }} className="max-w-4xl mx-auto flex items-center space-x-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="What do you do next?"
                      className="flex-1 p-3 bg-gray-800/50 text-white rounded-lg border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none placeholder-gray-400 transition duration-300"
                      disabled={isLoading || isGeneratingImage}
                    />
                    <button
                      type="button"
                      onClick={handleVisualizeScene}
                      disabled={isLoading || isGeneratingImage || !activeSession.messages.some(m => m.role === Role.MODEL)}
                      className="p-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition duration-300 flex items-center justify-center"
                      aria-label="Visualize the scene"
                    >
                      <Image size={24} />
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || isGeneratingImage}
                      className="p-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition duration-300 flex items-center justify-center"
                    >
                      <Send size={24} />
                    </button>
                </form>
            </footer>
        )}
      </div>
    </div>
  );
};

export default App;
