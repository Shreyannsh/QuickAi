/**
 * Chatroom Service
 * Simulates API calls for chatroom CRUD operations
 * In production, replace with actual API calls using axios
 */

import { safeSetItem, safeGetItem } from '../utils/storageUtils';

/**
 * Get all chatrooms for the authenticated user
 * @returns {Promise<Array>} Array of chatroom objects
 */
export const getChatrooms = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Get from localStorage or return empty array
      const chatrooms = safeGetItem('chatrooms') || [];
      resolve(chatrooms);
    }, 500);
  });
};

/**
 * Create a new chatroom
 * @param {Object} chatroomData - Chatroom data (title, description)
 * @returns {Promise<Object>} Created chatroom object
 */
export const createChatroom = async (chatroomData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newChatroom = {
        id: Date.now().toString(),
        title: chatroomData.title,
        description: chatroomData.description || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messageCount: 0,
        lastMessage: null,
      };

      // Save to localStorage with safe storage
      const chatrooms = safeGetItem('chatrooms') || [];
      chatrooms.unshift(newChatroom);
      safeSetItem('chatrooms', chatrooms);

      resolve(newChatroom);
    }, 800);
  });
};

/**
 * Update an existing chatroom
 * @param {string} chatroomId - Chatroom ID
 * @param {Object} updates - Fields to update
 * @returns {Promise<Object>} Updated chatroom object
 */
export const updateChatroom = async (chatroomId, updates) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const chatrooms = safeGetItem('chatrooms') || [];
      
      const index = chatrooms.findIndex(room => room.id === chatroomId);
      
      if (index === -1) {
        reject(new Error('Chatroom not found'));
        return;
      }

      chatrooms[index] = {
        ...chatrooms[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      safeSetItem('chatrooms', chatrooms);
      resolve(chatrooms[index]);
    }, 500);
  });
};

/**
 * Delete a chatroom
 * @param {string} chatroomId - Chatroom ID to delete
 * @returns {Promise<void>}
 */
export const deleteChatroom = async (chatroomId) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const chatrooms = safeGetItem('chatrooms') || [];
      
      const filtered = chatrooms.filter(room => room.id !== chatroomId);
      
      if (filtered.length === chatrooms.length) {
        reject(new Error('Chatroom not found'));
        return;
      }

      safeSetItem('chatrooms', filtered);
      
      // Delete messages for this chatroom from consolidated storage
      const messagesData = safeGetItem('messages') || {};
      delete messagesData[chatroomId];
      safeSetItem('messages', messagesData);
      
      // Also clean up any old individual message keys (for migration compatibility)
      localStorage.removeItem(`messages_${chatroomId}`);
      
      resolve();
    }, 500);
  });
};

