import React, { useState } from 'react';
import './ChatroomItem.css';

const ChatroomItem = ({ chatroom, onClick, onDelete }) => {
  const [showDeleteBtn, setShowDeleteBtn] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <div 
      className="chatroom-item"
      onClick={onClick}
      onMouseEnter={() => setShowDeleteBtn(true)}
      onMouseLeave={() => setShowDeleteBtn(false)}
    >
      <div className="chatroom-item-icon">
        <span>💬</span>
      </div>
      
      <div className="chatroom-item-content">
        <div className="chatroom-item-header">
          <h3 className="chatroom-item-title">{chatroom.title}</h3>
          <span className="chatroom-item-time">{formatDate(chatroom.createdAt)}</span>
        </div>
        
        {chatroom.description && (
          <p className="chatroom-item-description">{chatroom.description}</p>
        )}
        
        <div className="chatroom-item-footer">
          <span className="chatroom-item-messages">
            {chatroom.messageCount || 0} message{chatroom.messageCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {showDeleteBtn && (
        <button 
          className="chatroom-item-delete"
          onClick={handleDelete}
          aria-label="Delete chatroom"
        >
          🗑️
        </button>
      )}
    </div>
  );
};

export default ChatroomItem;
