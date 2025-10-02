import { createSlice } from '@reduxjs/toolkit';
import { loadChatrooms, storeChatrooms } from '../../utils/storageUtils';

const initialState = {
  chatrooms: loadChatrooms(),
  isLoading: false,
};

const chatroomSlice = createSlice({
  name: 'chatroom',
  initialState,
  reducers: {
    setChatrooms: (state, action) => {
      state.chatrooms = action.payload;
      // Persist to localStorage with quota management
      storeChatrooms(action.payload);
    },
    
    addChatroom: (state, action) => {
      state.chatrooms.unshift(action.payload);
      // Persist to localStorage with quota management
      storeChatrooms(state.chatrooms);
    },
    
    deleteChatroom: (state, action) => {
      state.chatrooms = state.chatrooms.filter(
        (chatroom) => chatroom.id !== action.payload
      );
      // Persist to localStorage with quota management
      storeChatrooms(state.chatrooms);
    },
    
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const {
  setChatrooms,
  addChatroom,
  deleteChatroom,
  setLoading,
} = chatroomSlice.actions;

export default chatroomSlice.reducer;
