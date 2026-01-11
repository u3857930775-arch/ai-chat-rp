
import React, { useState, useRef, useEffect } from 'react';
import { Message, Role } from '../types';
import MoreOptionsIcon from './MoreOptionsIcon';

interface ChatBubbleProps {
  message: Message;
  index: number;
  isLastMessage: boolean;
  onRewind: (index: number) => void;
  onDelete: (index: number) => void;
  onRegenerate: (index: number) => void;
  onEdit: (index: number, newText: string) => void;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message, index, isLastMessage, onRewind, onDelete, onRegenerate, onEdit }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text);
  const [displayedText, setDisplayedText] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const isUser = message.role === Role.USER;

  useEffect(() => {
    // Only animate the last message if it's from the AI and not an image card
    const shouldAnimate = isLastMessage && message.role === Role.MODEL && !message.imageUrl;

    if (shouldAnimate) {
        let i = 0;
        setDisplayedText(''); // Start fresh
        const intervalId = setInterval(() => {
            setDisplayedText(message.text.substring(0, i + 1));
            i++;
            if (i > message.text.length) {
                clearInterval(intervalId);
            }
        }, 25); // Typing speed in ms

        return () => clearInterval(intervalId); // Cleanup on unmount or re-render
    } else {
        // For all other messages, display instantly
        setDisplayedText(message.text);
    }
  }, [message.text, isLastMessage, message.role, message.imageUrl]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuRef]);
  
  const handleSaveEdit = () => {
    if (editText.trim() && editText !== message.text) {
      onEdit(index, editText);
    }
    setIsEditing(false);
  };

  const renderMessageContent = (text: string) => {
    const parts = text.split(/(\*.*?\*)/g);

    return parts.map((part, i) => {
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={i} className="text-cyan-400 italic">
            {part.substring(1, part.length - 1)}
          </em>
        );
      }
      return part;
    });
  };

  if (message.imageUrl) {
    return (
      <div className="flex justify-start my-2">
          <div className="max-w-xs md:max-w-md lg:max-w-2xl p-2 rounded-2xl shadow-lg bg-gray-900/50 backdrop-blur-sm border border-purple-500/30">
              <img src={message.imageUrl} alt="AI generated scene" className="rounded-xl w-full h-auto" />
              {message.text && <p className="whitespace-pre-wrap p-2 text-gray-300 italic text-sm">{renderMessageContent(displayedText)}</p>}
          </div>
      </div>
    );
  }

  if (message.role === Role.GM) {
      return (
          <div className="flex justify-center my-2">
              <div className="max-w-xs md:max-w-md lg:max-w-2xl text-center p-3 rounded-xl shadow-lg bg-yellow-900/50 backdrop-blur-sm border border-yellow-500/50 text-yellow-200">
                  <p className="text-sm font-bold uppercase tracking-wider mb-1 text-yellow-400">{message.author || 'Game Master'}</p>
                  <p className="whitespace-pre-wrap italic">{message.text}</p>
              </div>
          </div>
      )
  }

  if (isEditing) {
    return (
      <div className={`flex w-full items-end ${isUser ? 'justify-end' : 'justify-start'}`}>
        <div className="w-full max-w-xs md:max-w-md lg:max-w-2xl p-2 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-lg">
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full p-2 bg-gray-800/50 text-white rounded-md border border-gray-600 focus:ring-2 focus:ring-purple-500 focus:outline-none resize-y"
            rows={Math.max(3, editText.split('\n').length)}
            autoFocus
          />
          <div className="flex justify-end space-x-2 mt-2">
            <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">Cancel</button>
            <button onClick={handleSaveEdit} className="px-3 py-1 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">Save & Resend</button>
          </div>
        </div>
      </div>
    );
  }

  const bubbleClasses = isUser
    ? 'bg-purple-700/80 text-white rounded-br-none'
    : 'bg-gray-800/80 text-gray-200 rounded-bl-none';

  const containerClasses = isUser ? 'justify-end' : 'justify-start';
  const bubbleOrder = isUser ? 'order-2' : 'order-1';
  const iconOrder = isUser ? 'order-1 mr-1' : 'order-2 ml-1';
  
  const menuButtonClass = "block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-purple-600/50 rounded-lg transition-colors";

  return (
    <div className={`flex flex-col group ${isUser ? 'items-end' : 'items-start'}`}>
      {message.author && (
          <span className={`text-xs px-4 pb-1 font-bold ${isUser ? 'text-red-400' : ''}`}>{message.author}</span>
      )}
      <div className={`flex items-start w-full ${containerClasses}`}>
        {index > 0 && (
          <div ref={menuRef} className={`relative pt-2 ${iconOrder}`}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1 rounded-full text-gray-400 hover:bg-gray-700/50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
              aria-label="Message options"
            >
              <MoreOptionsIcon className="w-5 h-5" />
            </button>
            {isMenuOpen && (
              <div className={`absolute z-20 mt-1 w-48 bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-lg shadow-xl p-1 ${isUser ? 'right-0' : 'left-0'}`}>
                {isUser ? (
                  <>
                    <button onClick={() => { setIsEditing(true); setIsMenuOpen(false); }} className={menuButtonClass}>Edit and Resend</button>
                    <button onClick={() => { onDelete(index); setIsMenuOpen(false); }} className={menuButtonClass}>Delete turn</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => { onRegenerate(index); setIsMenuOpen(false); }} className={menuButtonClass}>Rework AI answer</button>
                    <button onClick={() => { onDelete(index); setIsMenuOpen(false); }} className={menuButtonClass}>Delete message</button>
                  </>
                )}
                <div className="my-1 border-t border-gray-700"></div>
                <button onClick={() => { onRewind(index); setIsMenuOpen(false); }} className={menuButtonClass}>Go back to here</button>
              </div>
            )}
          </div>
        )}
        <div className={`max-w-xs md:max-w-md lg:max-w-2xl p-4 rounded-2xl shadow-lg backdrop-blur-sm ${bubbleClasses} ${bubbleOrder}`}>
          <p className="whitespace-pre-wrap">
            {renderMessageContent(displayedText)}
            {isLastMessage && message.role === Role.MODEL && !message.imageUrl && displayedText.length < message.text.length && (
              <span className="inline-block w-2 h-4 bg-gray-300 animate-pulse ml-1" />
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
