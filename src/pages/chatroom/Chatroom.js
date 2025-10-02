import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setMessages, addMessage, prependMessages, setTypingIndicator, setPagination } from '../../store/slices/messageSlice';
import { getMessages, sendMessage, generateAIResponse } from '../../services/messageService';
import { showToast } from '../../components/common/ToastNotification';
import StorageWarning from '../../components/common/StorageWarning';
import ChatHeader from './components/ChatHeader';
import MessageList from './components/MessageList';
import MessageInput from './components/MessageInput';
import './Chatroom.css';

const Chatroom = () => {
  const { chatroomId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { chatrooms } = useSelector(state => state.chatroom);
  const { messages, typingIndicators, pagination } = useSelector(state => state.message);
  
  const [chatroom, setChatroom] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(false);
  const messagesEndRef = useRef(null);
  const messageListRef = useRef(null);

  const currentMessages = messages[chatroomId] || [];
  const isTyping = typingIndicators[chatroomId] || false;
  const paginationInfo = pagination[chatroomId] || { page: 1, hasMore: true };

  const loadMessages = async () => {
    try {
      setIsLoading(true);
      
      // Start loading messages and minimum delay simultaneously
      const [{ messages: loadedMessages, hasMore }] = await Promise.all([
        getMessages(chatroomId, 1),
        new Promise(resolve => setTimeout(resolve, 1800)) // Minimum 1800ms loading duration for skeleton visibility
      ]);
      
      dispatch(setMessages({ chatroomId, messages: loadedMessages }));
      dispatch(setPagination({ chatroomId, page: 1, hasMore }));
      
      // Scroll to bottom immediately after messages are loaded
      // Only scroll to bottom if loading the first page
      if (paginationInfo.page === 1) {
        setShouldScrollToBottom(true);
      }
    } catch (error) {
      showToast.error('Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMoreMessages = async () => {
    if (!paginationInfo.hasMore) {
      return Promise.resolve();
    }

    try {
      const nextPage = paginationInfo.page + 1;
      const { messages: olderMessages, hasMore } = await getMessages(chatroomId, nextPage);
      dispatch(prependMessages({ chatroomId, messages: olderMessages }));
      dispatch(setPagination({ chatroomId, page: nextPage, hasMore }));
    } catch (error) {
      throw error; // Re-throw to ensure the finally block in MessageList works
    }
  };

  const scrollToBottom = (behavior = 'auto') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };



  const handleSendMessage = async (messageData) => {
    if (isSending) return;

    setIsSending(true);
    try {
      // Send user message
      const userMessage = await sendMessage(chatroomId, {
        ...messageData,
        type: 'user',
      });

      dispatch(addMessage({ chatroomId, message: userMessage }));
      setShouldScrollToBottom(true);

      // Show typing indicator
      dispatch(setTypingIndicator({ chatroomId, isTyping: true }));

      // Generate AI response using Bacon Ipsum API
      const aiMessage = await generateAIResponse(chatroomId, messageData.content);

      dispatch(addMessage({ chatroomId, message: aiMessage }));
      setShouldScrollToBottom(true);
      dispatch(setTypingIndicator({ chatroomId, isTyping: false }));
      
      // Update pagination state after adding messages
      // Get the current message count from localStorage to ensure accuracy
      setTimeout(() => {
        const allMessagesData = JSON.parse(localStorage.getItem('messages') || '{}');
        const currentMessageCount = allMessagesData[chatroomId]?.length || 0;
        const hasMore = currentMessageCount > 20; // MESSAGES_PER_PAGE = 20
        dispatch(setPagination({ chatroomId, page: 1, hasMore }));
      }, 100);
    } catch (error) {
      showToast.error(error.message || 'Failed to send message');
      dispatch(setTypingIndicator({ chatroomId, isTyping: false }));
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    // Find chatroom from Redux store
    const foundChatroom = chatrooms.find(room => room.id === chatroomId);
    if (!foundChatroom) {
      showToast.error('Chatroom not found');
      navigate('/dashboard');
      return;
    }
    setChatroom(foundChatroom);
    
    
    // Reset pagination to page 1 when entering chatroom
    dispatch(setPagination({ chatroomId, page: 1, hasMore: true }));
    
    loadMessages();
    
    // Cleanup function to reset pagination when leaving chatroom
    return () => {
      dispatch(setPagination({ chatroomId, page: 1, hasMore: true }));
    };
  }, [chatroomId]);

  useEffect(() => {
    // Auto-scroll to bottom only when shouldScrollToBottom is true
    if (shouldScrollToBottom && currentMessages.length > 0 && !isLoading) {
      // Scroll functionality handled by MessageList component
      setShouldScrollToBottom(false); // Reset the flag
    }
  }, [shouldScrollToBottom, currentMessages.length, isLoading]);

  if (!chatroom) {
    return <div className="chatroom-loading">Loading chatroom...</div>;
  }

  return (
    <div className="chatroom">
      <ChatHeader 
        chatroom={chatroom}
        onBack={() => navigate('/dashboard')}
      />
      
      <MessageList
        messages={currentMessages}
        isLoading={isLoading}
        isTyping={isTyping}
        hasMore={paginationInfo.hasMore}
        onLoadMore={loadMoreMessages}
        messagesEndRef={messagesEndRef}
        messageListRef={messageListRef}
      />

      <MessageInput
        onSend={handleSendMessage}
        disabled={isSending}
      />
      
      <StorageWarning />
    </div>
  );
};

export default Chatroom;
