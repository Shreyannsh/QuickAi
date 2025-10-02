import { createSlice } from '@reduxjs/toolkit';

// Load user from localStorage if exists
const loadUserFromStorage = () => {
  try {
    const authToken = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');
    
    if (authToken && user) {
      return {
        isAuthenticated: true,
        user: JSON.parse(user),
      };
    }
  } catch (error) {
    // Ignore localStorage parsing errors
  }
  
  return {
    isAuthenticated: false,
    user: null,
  };
};

const userState = loadUserFromStorage();

const initialState = {
  phoneNumber: '',
  countryCode: '',
  otp: '',
  isAuthenticated: userState.isAuthenticated,
  user: userState.user,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setPhoneNumber: (state, action) => {
      state.phoneNumber = action.payload;
    },
    setCountryCode: (state, action) => {
      state.countryCode = action.payload;
    },
    setOTP: (state, action) => {
      state.otp = action.payload;
    },
    setAuthenticated: (state, action) => {
      state.isAuthenticated = action.payload;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      // Persist user to localStorage
      localStorage.setItem('user', JSON.stringify(action.payload));
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.phoneNumber = '';
      state.countryCode = '';
      state.otp = '';
      // Clear localStorage
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
    },
  },
});

export const {
  setPhoneNumber,
  setCountryCode,
  setOTP,
  setAuthenticated,
  setUser,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
