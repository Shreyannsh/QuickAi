/**
 * Message Service
 * Handles CRUD operations for messages in chatrooms
 */

import { generateGeminiResponse } from './geminiService';
import { safeSetItem, safeGetItem } from '../utils/storageUtils';

const MESSAGES_PER_PAGE = 20;

/**
 * Get messages for a chatroom with pagination
 * @param {string} chatroomId 
 * @param {number} page 
 * @returns {Promise<Object>} { messages, hasMore }
 */
export const getMessages = async (chatroomId, page = 1) => {
  try {
    // For now, use localStorage as fallback since we don't have a backend
    // In a real app, this would be: const response = await api.get(`/chatrooms/${chatroomId}/messages?page=${page}&limit=${MESSAGES_PER_PAGE}`);
    
    return new Promise((resolve) => {
      setTimeout(() => {
        // Get all messages from consolidated storage
        const allMessagesData = safeGetItem('messages') || {};
        const allMessages = allMessagesData[chatroomId] || [];
        
        // Sort by timestamp (newest first, oldest last)
        const sortedMessages = allMessages.sort((a, b) => 
          new Date(b.timestamp) - new Date(a.timestamp)
        );    
        
        const totalMessages = sortedMessages.length;
        
        if (page === 1) {
          // First page: get the first 20 messages (latest 20)
          const messages = sortedMessages.slice(0, MESSAGES_PER_PAGE).reverse();
          const hasMore = totalMessages > MESSAGES_PER_PAGE;
          resolve({ messages, hasMore });
        } else {
          // Subsequent pages: get next 20 older messages
          const startIndex = (page - 1) * MESSAGES_PER_PAGE;
          const endIndex = startIndex + MESSAGES_PER_PAGE;
          const messages = sortedMessages.slice(startIndex, endIndex).reverse();
          const hasMore = endIndex < totalMessages;
          resolve({ messages, hasMore });
        }
      }, 500);
    });
  } catch (error) {
    throw new Error('Failed to fetch messages');
  }
};

/**
 * Send a message to a chatroom
 * @param {string} chatroomId 
 * @param {Object} messageData - { content, image, type }
 * @returns {Promise<Object>} Created message
 */
export const sendMessage = async (chatroomId, messageData) => {
  try {
    // For now, use localStorage as fallback since we don't have a backend
    // In a real app, this would be: const response = await api.post(`/chatrooms/${chatroomId}/messages`, messageData);
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const newMessage = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          chatroomId,
          type: messageData.type || 'user',
          content: messageData.content,
          image: messageData.image || null,
          timestamp: new Date().toISOString(),
        };

        // Save to consolidated localStorage with quota management
        const allMessagesData = safeGetItem('messages') || {};
        if (!allMessagesData[chatroomId]) {
          allMessagesData[chatroomId] = [];
        }
        allMessagesData[chatroomId].push(newMessage);
        
        // Message saved successfully
        
        // Use safe storage to prevent quota exceeded errors
        const success = safeSetItem('messages', allMessagesData);
        if (!success) {
          throw new Error('Failed to save message due to storage quota');
        }
        
        // Verify the message was actually saved
        const verifyData = safeGetItem('messages');
        const verifyCount = verifyData[chatroomId]?.length || 0;
        // Update chatroom's message count and last message
        updateChatroomMetadata(chatroomId, newMessage);

        resolve(newMessage);
      }, 300);
    });
  } catch (error) {
    throw new Error('Failed to send message');
  }
};

/**
 * Generate AI response using Bacon Ipsum API
 * @param {string} chatroomId 
 * @param {string} userMessage 
 * @returns {Promise<Object>} AI message object
 */
export const generateAIResponse = async (chatroomId, userMessage) => {
  try {
    // Get AI response from Bacon Ipsum API
    const aiContent = await generateGeminiResponse(userMessage);
    
    // Create AI message object
    const aiMessage = {
      id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      chatroomId,
      type: 'ai',
      content: aiContent,
      image: null,
      timestamp: new Date().toISOString(),
    };

    // Save AI message to consolidated localStorage with quota management
    const allMessagesData = safeGetItem('messages') || {};
    if (!allMessagesData[chatroomId]) {
      allMessagesData[chatroomId] = [];
    }
    allMessagesData[chatroomId].push(aiMessage);
    
    // AI message saved successfully
    
    // Use safe storage to prevent quota exceeded errors
    const success = safeSetItem('messages', allMessagesData);
    if (!success) {
      throw new Error('Failed to save AI message due to storage quota');
    }
    
    // Verify the AI message was actually saved
    const verifyData = safeGetItem('messages');
    const verifyCount = verifyData[chatroomId]?.length || 0;

    // Update chatroom metadata
    updateChatroomMetadata(chatroomId, aiMessage);

    return aiMessage;
  } catch (error) {
    throw new Error('Failed to generate AI response');
  }
};

/**
 * Update chatroom metadata (message count, last message)
 */
const updateChatroomMetadata = (chatroomId, lastMessage) => {
  const chatrooms = safeGetItem('chatrooms') || [];
  
  const index = chatrooms.findIndex(room => room.id === chatroomId);
  if (index !== -1) {
    chatrooms[index].messageCount = (chatrooms[index].messageCount || 0) + 1;
    chatrooms[index].lastMessage = lastMessage.content.substring(0, 50);
    chatrooms[index].updatedAt = new Date().toISOString();
    safeSetItem('chatrooms', chatrooms);
  }
};
