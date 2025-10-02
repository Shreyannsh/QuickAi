import React, { useState } from 'react';
import { showToast } from '../../../components/common/ToastNotification';
import './MessageItem.css';

const MessageItem = ({ message }) => {
  const [showCopyButton, setShowCopyButton] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const isUser = message.type === 'user';
  const timestamp = new Date(message.timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setIsCopied(true);
      showToast.success('Message copied to clipboard!');
      
      // Reset copied state after 2 seconds
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      showToast.error('Failed to copy message');
    }
  };

  const handleImageError = (e) => {
    e.target.style.display = 'none';
  };

  const handleImageLoad = (e) => {
    // Ensure image is properly displayed
    e.target.style.display = 'block';
  };

  return (
    <div 
      className={`message-item ${isUser ? 'user' : 'ai'}`}
      onMouseEnter={() => setShowCopyButton(true)}
      onMouseLeave={() => setShowCopyButton(false)}
    >
      <div className="message-content">
        {message.image && (
          <div className="message-image">
            <img 
              src={message.image} 
              alt="Uploaded content" 
              onError={handleImageError}
              onLoad={handleImageLoad}
              loading="lazy"
            />
          </div>
        )}
        
        {message.content && (
          <div className="message-text">
            {message.content}
          </div>
        )}
        
        <div className="message-timestamp">
          {timestamp}
        </div>
      </div>
      
      {showCopyButton && message.content && (
        <button 
          className={`copy-button ${isCopied ? 'copied' : ''}`}
          onClick={handleCopy}
          title={isCopied ? 'Copied!' : 'Copy message'}
        >
          {isCopied ? '✓' : '📋'}
        </button>
      )}
    </div>
  );
};

export default MessageItem;
