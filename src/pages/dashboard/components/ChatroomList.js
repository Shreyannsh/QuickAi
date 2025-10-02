import React, { useState, useEffect } from 'react';
import ChatroomItem from './ChatroomItem';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import './ChatroomList.css';

// Helper function to get theme colors
const getThemeColors = () => {
  const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    baseColor: isDarkTheme ? '#2d3748' : '#f7fafc',
    highlightColor: isDarkTheme ? '#4a5568' : '#e2e8f0'
  };
};

// Custom ChatroomSkeleton using react-loading-skeleton
const ChatroomSkeleton = () => (
  <div className="chatroom-skeleton">
    <div className="chatroom-skeleton__icon">
      <Skeleton circle height={48} width={48} />
    </div>
    <div className="chatroom-skeleton__content">
      <div className="chatroom-skeleton__header">
        <Skeleton height={18} width="60%" />
        <Skeleton height={14} width="30%" />
      </div>
      <div className="chatroom-skeleton__description">
        <Skeleton height={14} width="90%" />
        <Skeleton height={14} width="65%" />
      </div>
    </div>
  </div>
);

const ChatroomList = ({ chatrooms, onChatroomClick, onDeleteChatroom, isLoading }) => {
  const [themeColors, setThemeColors] = useState(getThemeColors);

  // Listen for theme changes and update skeleton colors
  useEffect(() => {
    const updateThemeColors = () => {
      setThemeColors(getThemeColors());
    };

    // Update colors immediately
    updateThemeColors();

    // Listen for theme attribute changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
          updateThemeColors();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    return () => observer.disconnect();
  }, []);

  if (isLoading) {
    return (
      <div className="chatroom-list">
        <SkeletonTheme 
          baseColor={themeColors.baseColor}
          highlightColor={themeColors.highlightColor}
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <ChatroomSkeleton key={index} />
          ))}
        </SkeletonTheme>
      </div>
    );
  }

  if (chatrooms.length === 0) {
    return (
      <div className="chatroom-list-empty">
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>No Chatrooms Yet</h3>
          <p>Create your first chatroom to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chatroom-list">
      {chatrooms.map((chatroom) => (
        <ChatroomItem
          key={chatroom.id}
          chatroom={chatroom}
          onClick={() => onChatroomClick(chatroom)}
          onDelete={() => onDeleteChatroom(chatroom)}
        />
      ))}
    </div>
  );
};

export default ChatroomList;
