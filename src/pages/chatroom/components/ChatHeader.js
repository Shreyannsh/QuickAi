import React from 'react';
import Button from '../../../components/common/Button';
import ThemeToggle from '../../../components/common/ThemeToggle';
import './ChatHeader.css';

const ChatHeader = ({ chatroom, onBack }) => {
  return (
    <div className="chat-header">
      <div className="chat-header-left">
        <Button variant="secondary" size="small" onClick={onBack}>
          ← Back
        </Button>
        <div className="chat-header-info">
          <h2>{chatroom.title}</h2>
          {chatroom.description && <p>{chatroom.description}</p>}
        </div>
      </div>
      <div className="chat-header-right">
        <ThemeToggle />
      </div>
    </div>
  );
};

export default ChatHeader;
