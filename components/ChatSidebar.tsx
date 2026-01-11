
import React, { useState, useRef, useEffect } from 'react';
import { ChatSession } from '../types';
import { Plus, Trash2, X } from './Icons';

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onNewChat: () => void;
  onDeleteChat: (sessionId: string) => void;
  onSelectChat: (sessionId: string) => void;
  onRenameChat: (sessionId: string, newTitle: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ sessions, activeSessionId, onNewChat, onDeleteChat, onSelectChat, onRenameChat, isOpen, setIsOpen }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
        inputRef.current.focus();
        inputRef.current.select();
    }
  }, [editingId]);

  const handleStartEditing = (session: ChatSession) => {
    setEditingId(session.id);
    setEditText(session.title);
  };

  const handleFinishEditing = () => {
    if (editingId && editText.trim()) {
        onRenameChat(editingId, editText);
    }
    setEditingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
        handleFinishEditing();
    } else if (e.key === 'Escape') {
        setEditingId(null);
    }
  };

  return (
    <>
      <div className={`fixed inset-0 z-20 bg-black/50 md:hidden ${isOpen ? 'block' : 'hidden'}`} onClick={() => setIsOpen(false)}></div>
      <aside className={`absolute md:relative z-30 flex flex-col h-full w-64 bg-gray-900/70 backdrop-blur-lg border-r border-gray-700/50 transition-transform transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-700/50">
          <h2 className="text-lg font-semibold">My Adventures</h2>
          <button onClick={() => onNewChat()} className="p-1 hover:text-purple-400 transition-colors">
            <Plus className="w-6 h-6" />
          </button>
          <button onClick={() => setIsOpen(false)} className="md:hidden p-1">
             <X className="w-6 h-6" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          <ul>
            {sessions.map(session => (
              <li key={session.id} className="my-1">
                {editingId === session.id ? (
                  <input
                    ref={inputRef}
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={handleFinishEditing}
                    onKeyDown={handleKeyDown}
                    className="w-full p-2 bg-gray-700 text-white rounded-md text-sm border border-purple-500 focus:outline-none"
                  />
                ) : (
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); onSelectChat(session.id); }}
                    onDoubleClick={() => handleStartEditing(session)}
                    className={`flex items-center justify-between group p-2 rounded-md text-sm transition-colors ${activeSessionId === session.id ? 'bg-purple-800/50' : 'hover:bg-gray-700/50'}`}
                  >
                    <span className="truncate flex-1">{session.title}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); onDeleteChat(session.id); }} 
                      className="ml-2 p-1 text-gray-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Delete chat"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default ChatSidebar;
