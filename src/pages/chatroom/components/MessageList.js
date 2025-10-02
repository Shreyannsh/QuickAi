import React, { useEffect, useRef, useState } from 'react';
import MessageItem from './MessageItem';
import TypingIndicator from './TypingIndicator';
import Skeleton, { SkeletonTheme } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import './MessageList.css';

// Helper function to get theme colors
const getThemeColors = () => {
  const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    baseColor: isDarkTheme ? '#2d3748' : '#f7fafc',
    highlightColor: isDarkTheme ? '#4a5568' : '#e2e8f0'
  };
};

// Custom MessageSkeleton using react-loading-skeleton
const MessageSkeleton = () => (
  <div className="message-skeleton">
    <div className="message-skeleton__avatar">
      <Skeleton circle height={40} width={40} />
    </div>
    <div className="message-skeleton__content">
      <div className="message-skeleton__header">
        <Skeleton height={14} width="70%" />
        <Skeleton height={12} width="25%" />
      </div>
      <div className="message-skeleton__body">
        <Skeleton height={16} width="95%" />
        <Skeleton height={16} width="85%" />
        <Skeleton height={16} width="70%" />
      </div>
    </div>
  </div>
);

const MessageList = ({ 
  messages, 
  isLoading, 
  isTyping,
  hasMore, 
  onLoadMore, 
  messagesEndRef, 
  messageListRef 
}) => {
  const [isNearTop, setIsNearTop] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [userScrolledUp, setUserScrolledUp] = useState(false);
  const [themeColors, setThemeColors] = useState(getThemeColors);
  const messageListRefInternal = useRef(null);
  const previousMessagesLength = useRef(messages.length);
  const scrollPositionRef = useRef(0);
  const isAutoScrolling = useRef(false);

  // Get the actual ref to use
  const actualMessageListRef = messageListRef || messageListRefInternal;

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

  // Handle scroll events for infinite scroll
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    const threshold = 50; // Load more when 50px from top (reduced threshold)
    const bottomThreshold = 100; // Consider user near bottom if within 100px
    
    // Store current scroll position
    scrollPositionRef.current = scrollTop;
    
    // Check if user is near bottom (within 100px of bottom)
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    const isNearBottom = distanceFromBottom <= bottomThreshold;
    
    // Update user scroll state - user has scrolled up if they're not near bottom
    // Only update if content is scrollable, user has manually scrolled, and we're not auto-scrolling
    if (scrollHeight > clientHeight && !isAutoScrolling.current) {
      // Only consider it "scrolled up" if user is significantly away from bottom
      setUserScrolledUp(distanceFromBottom > bottomThreshold);
    }
    
    // Load more messages only when scrolling UP near the top (not when auto-scrolling down)
    if (scrollTop <= threshold && hasMore && !isLoadingMore && userScrolledUp) {
      setIsLoadingMore(true);
      
      // Store scroll position before loading
      const previousScrollHeight = scrollHeight;
      
      onLoadMore().finally(() => {
        setIsLoadingMore(false);
        
        // After loading, adjust scroll position to maintain view
        setTimeout(() => {
          if (actualMessageListRef.current) {
            const newScrollHeight = actualMessageListRef.current.scrollHeight;
            const heightDifference = newScrollHeight - previousScrollHeight;
            actualMessageListRef.current.scrollTop = scrollTop + heightDifference;
          }
        }, 0);
      });
    }
    
    setIsNearTop(scrollTop < 50);
  };

  // Maintain scroll position when new messages are loaded at the top
  useEffect(() => {
    if (messages.length > previousMessagesLength.current && actualMessageListRef.current) {
      const messagesAdded = messages.length - previousMessagesLength.current;
      
      // Only adjust scroll position if messages were loaded via infinite scroll (at the top)
      if (messagesAdded > 0 && isLoadingMore && userScrolledUp) {
        const currentScrollHeight = actualMessageListRef.current.scrollHeight;
        const previousScrollTop = scrollPositionRef.current;
        
        // Small delay to ensure DOM is updated
        setTimeout(() => {
          if (actualMessageListRef.current) {
            const newScrollHeight = actualMessageListRef.current.scrollHeight;
            const heightDifference = newScrollHeight - currentScrollHeight;
            
            // Maintain position relative to existing messages
            if (heightDifference > 0) {
              actualMessageListRef.current.scrollTop = previousScrollTop + heightDifference;
            }
          }
        }, 10);
      }
    }
  }, [messages.length, isLoadingMore, userScrolledUp]);

  // Handle auto-scroll and update previous length
  useEffect(() => {
    const prevLength = previousMessagesLength.current;
    const currentLength = messages.length;
    
    if (messagesEndRef.current && currentLength > 0) {
      const isInitialLoad = prevLength === 0;
      const isNewMessage = currentLength > prevLength && !isLoadingMore;
      
      
      // Scroll to bottom if:
      // 1. Initial load (entering chatroom)
      // 2. New message added and user hasn't scrolled up
      if (isInitialLoad || (isNewMessage && !userScrolledUp)) {
        isAutoScrolling.current = true;
        
        // Use setTimeout to ensure DOM is ready
        setTimeout(() => {
          if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ 
              behavior: isInitialLoad ? 'auto' : 'smooth' 
            });
          }
        }, 10);
        
        // Reset auto-scrolling flag after scroll completes
        setTimeout(() => {
          isAutoScrolling.current = false;
        }, isInitialLoad ? 200 : 600);
      }
    }
    
    // Update previous length at the end
    previousMessagesLength.current = currentLength;
  }, [messages.length, userScrolledUp, isLoadingMore]);

  // Force initial scroll on component mount
  useEffect(() => {
    if (messages.length > 0 && messagesEndRef.current) {
      setTimeout(() => {
        if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior: 'auto' });
        }
      }, 100);
    }
  }, []);

  // Reset scroll state when entering chatroom
  useEffect(() => {
    if (messages.length > 0) {
      setUserScrolledUp(false);
    }
  }, [messages.length]);

  // Scroll to bottom after loading completes
  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      // Use a longer timeout to ensure DOM is fully rendered after skeleton removal
      setTimeout(() => {
        if (messagesEndRef.current) {
          messagesEndRef.current.scrollIntoView({ behavior: 'auto' });
        }
      }, 200);
    }
  }, [isLoading, messages.length]);


  return (
    <div 
      className="message-list" 
      ref={actualMessageListRef}
      onScroll={handleScroll}
    >
      {isLoading ? (
        <div className="message-list-loading">
          <SkeletonTheme 
            baseColor={themeColors.baseColor}
            highlightColor={themeColors.highlightColor}
          >
            {Array.from({ length: 5 }).map((_, index) => (
              <MessageSkeleton key={index} />
            ))}
          </SkeletonTheme>
        </div>
      ) : (
        <>
          {hasMore && (
            <div className="load-more-indicator">
              {isLoadingMore ? (
                <div className="loading-spinner small"></div>
              ) : (
                <button 
                  className="load-more-button"
                  onClick={() => {
                    if (actualMessageListRef.current) {
                      const previousScrollHeight = actualMessageListRef.current.scrollHeight;
                      const currentScrollTop = actualMessageListRef.current.scrollTop;
                      
                      setIsLoadingMore(true);
                      onLoadMore().finally(() => {
                        setIsLoadingMore(false);
                        
                        // Maintain scroll position after manual load
                        setTimeout(() => {
                          if (actualMessageListRef.current) {
                            const newScrollHeight = actualMessageListRef.current.scrollHeight;
                            const heightDifference = newScrollHeight - previousScrollHeight;
                            actualMessageListRef.current.scrollTop = currentScrollTop + heightDifference;
                          }
                        }, 10);
                      });
                    }
                  }}
                >
                  Load older messages
                </button>
              )}
            </div>
          )}
          
          {messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))}
          
          {isTyping && <TypingIndicator />}
          
          <div ref={messagesEndRef} />
        </>
      )}
      
    </div>
  );
};

export default MessageList;
