import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import { store } from './store/store';
import './App.css';
import 'react-toastify/dist/ReactToastify.css';

// Import pages
import PhoneNumberScreen from './pages/auth/PhoneNumberScreen';
import OTPScreen from './pages/auth/OTPScreen';
import Dashboard from './pages/dashboard/Dashboard';
import Chatroom from './pages/chatroom/Chatroom';

function App() {

  return (
    <Provider store={store}>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<PhoneNumberScreen />} />
            <Route path="/otp" element={<OTPScreen />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/chatroom/:chatroomId" element={<Chatroom />} />
          </Routes>
          <ToastContainer />
        </div>
      </Router>
    </Provider>
  );
}

export default App;