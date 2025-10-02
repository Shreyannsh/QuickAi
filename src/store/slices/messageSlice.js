import { createSlice } from '@reduxjs/toolkit';
import { loadMessages, storeMessages } from '../../utils/storageUtils';

const initialState = {
  // Messages organized by chatroomId
  messages: loadMessages(),
  // Typing indicator state per chatroom
  typingIndicators: {},
  // Pagination state
  pagination: {},
};

const messageSlice = createSlice({
  name: 'message',
  initialState,
  reducers: {
    setMessages: (state, action) => {
      const { chatroomId, messages } = action.payload;
      state.messages[chatroomId] = messages;
    },

    addMessage: (state, action) => {
      const { chatroomId, message } = action.payload;
      
      // Add message to current state only (localStorage is already handled by messageService)
      if (!state.messages[chatroomId]) {
        state.messages[chatroomId] = [];
      }
      
      // Check for duplicates before adding
      const existingMessage = state.messages[chatroomId].find(msg => msg.id === message.id);
      if (!existingMessage) {
        state.messages[chatroomId].push(message);
      }
    },

    prependMessages: (state, action) => {
      const { chatroomId, messages } = action.payload;
      if (!state.messages[chatroomId]) {
        state.messages[chatroomId] = messages;
      } else {
        // Filter out duplicates by checking message IDs
        const existingIds = new Set(state.messages[chatroomId].map(msg => msg.id));
        const newMessages = messages.filter(msg => !existingIds.has(msg.id));
        
        // Since messages are sorted newest first, prepend older messages to the beginning
        state.messages[chatroomId] = [...newMessages, ...state.messages[chatroomId]];
      }
    },

    setTypingIndicator: (state, action) => {
      const { chatroomId, isTyping } = action.payload;
      state.typingIndicators[chatroomId] = isTyping;
    },

    setPagination: (state, action) => {
      const { chatroomId, page, hasMore } = action.payload;
      state.pagination[chatroomId] = { page, hasMore };
    },

    clearChatroomMessages: (state, action) => {
      const chatroomId = action.payload;
      delete state.messages[chatroomId];
      delete state.typingIndicators[chatroomId];
      delete state.pagination[chatroomId];
      // Persist to localStorage with quota management
      storeMessages(state.messages);
    },
  },
});

export const {
  setMessages,
  addMessage,
  prependMessages,
  setTypingIndicator,
  setPagination,
  clearChatroomMessages,
} = messageSlice.actions;

export default messageSlice.reducer;
