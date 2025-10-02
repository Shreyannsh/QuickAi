# QuickAI - Gemini Frontend Clone

🚀 **A fully functional, responsive React chat application with OTP authentication, AI responses, and modern UX features.**

## 🌟 Live Demo
*Deploy this app to Vercel/Netlify and add your live URL here*

---

## ✨ Features Overview

### 🔐 Authentication
- **OTP-based Login/Signup** with country code selection
- **200+ Countries** supported with flags and dial codes
- **Dynamic Phone Validation** per country using `libphonenumber-js`
- **Auto-fill OTP** after 3 seconds (demo: `123456`)
- **Persistent Sessions** using localStorage
- **Form Validation** with React Hook Form + Zod

### 📱 Dashboard
- **Create/Delete Chatrooms** with confirmation modals
- **Real-time Search** with 300ms debouncing
- **Toast Notifications** for all user actions
- **Responsive Design** for mobile, tablet, and desktop
- **Dark/Light Theme** toggle with system preference detection

### 💬 Chat Interface
- **Real-time Messaging** with user and AI responses
- **AI Response Simulation** using Bacon Ipsum API with throttling
- **Image Upload & Preview** with base64 conversion and optimization
- **Copy-to-Clipboard** on message hover
- **Typing Indicator** with "Gemini is typing..." animation
- **Infinite Scroll** for loading older messages (20 per page)
- **Auto-scroll** to latest messages with smart scroll detection
- **Message Timestamps** with proper formatting

### 🎨 UX/UI Features
- **Loading Skeletons** with theme-aware colors
- **Mobile-first Responsive** design (480px, 768px, 1024px+ breakpoints)
- **Keyboard Accessibility** with ARIA labels and focus management
- **Smooth Animations** and hover effects
- **Visual Feedback** for all interactions
- **Error Handling** with user-friendly messages

---

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19.1.1 |
| **State Management** | Redux Toolkit |
| **Routing** | React Router v7 |
| **Form Handling** | React Hook Form |
| **Validation** | Zod |
| **HTTP Client** | Axios |
| **Phone Validation** | libphonenumber-js |
| **Notifications** | React Toastify |
| **Loading States** | React Loading Skeleton |
| **Styling** | Custom CSS with CSS Variables |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd my-react-app

# Install dependencies
npm install

# Start development server
npm start
```

The app will open at `http://localhost:3000`

### Quick Test Flow
1. **Login**: Select country (e.g., United States), enter phone `2015550123`
2. **OTP**: Wait 3 seconds for auto-fill or enter `123456`
3. **Dashboard**: Create a chatroom, search, and test features
4. **Chat**: Send messages, upload images, test AI responses

---

## 📋 How It Works

### Authentication Flow
```
Phone Input → Country Validation → OTP Simulation → Token Storage → Dashboard Access
```

**Key Implementation:**
- Dynamic phone validation per country using `libphonenumber-js`
- Zod schema validation with country-specific rules
- localStorage persistence for seamless user experience
- Token-based authentication with automatic restoration

### Chat System
```
User Message → AI Response Trigger → Typing Indicator → API Call → Message Display
```

**Key Implementation:**
- Redux state management for messages and typing indicators
- Bacon Ipsum API for dummy AI responses with setTimeout throttling
- Infinite scroll with reverse pagination (load older messages)
- Smart auto-scroll that respects user scroll position

### State Management
```javascript
// Redux Store Structure
{
  auth: {
    user: { name, phoneNumber },
    isAuthenticated: boolean,
    phoneNumber: string,
    countryCode: string
  },
  chatroom: {
    chatrooms: Array,
    isLoading: boolean
  },
  message: {
    messages: { [chatroomId]: Array },
    typingIndicators: { [chatroomId]: boolean },
    pagination: { [chatroomId]: { page, hasMore } }
  }
}
```

### Data Persistence
- **Authentication**: `authToken` and `user` in localStorage
- **Chatrooms**: Stored in localStorage with CRUD operations
- **Messages**: Per-chatroom storage with pagination support
- **Theme**: User preference saved in localStorage

---

## 🏗 Project Structure

```
src/
├── components/common/          # Reusable components
│   ├── Button.js              # Custom button with variants
│   ├── Modal.js               # Reusable modal component
│   ├── ThemeToggle.js         # Dark/light mode toggle
│   └── ToastNotification.js   # Centralized toast service
├── pages/
│   ├── auth/                  # Authentication pages
│   │   ├── PhoneNumberScreen.js
│   │   ├── OTPScreen.js
│   │   └── components/
│   │       └── CountrySelector.js
│   ├── dashboard/             # Dashboard and chatroom management
│   │   ├── Dashboard.js
│   │   └── components/
│   │       ├── ChatroomList.js
│   │       ├── CreateChatroomModal.js
│   │       └── DeleteConfirmation.js
│   └── chatroom/              # Chat interface
│       ├── Chatroom.js
│       └── components/
│           ├── ChatHeader.js
│           ├── MessageList.js
│           ├── MessageItem.js
│           ├── MessageInput.js
│           └── TypingIndicator.js
├── services/                  # API and business logic
│   ├── authService.js         # OTP simulation
│   ├── chatroomService.js     # CRUD operations
│   ├── messageService.js      # Message handling
│   ├── countryService.js      # Country data from REST API
│   └── geminiService.js       # AI response simulation
├── store/                     # Redux setup
│   ├── store.js
│   └── slices/
│       ├── authSlice.js
│       ├── chatroomSlice.js
│       └── messageSlice.js
└── utils/                     # Utility functions
    └── storageUtils.js        # localStorage helpers
```

---

## 🎯 Key Features Implementation

### 1. Phone Number Validation
- **Dynamic validation** based on selected country
- **Real-time feedback** with helpful error messages
- **Format hints** with country-specific placeholders
- **200+ countries** supported via REST Countries API

### 2. Infinite Scroll
- **Reverse pagination** for chat messages (load older messages at top)
- **Smart scroll position** maintenance during loading
- **20 messages per page** with hasMore detection
- **Loading indicators** and smooth UX

### 3. Image Upload
- **File validation** (type and size limits)
- **Base64 conversion** for storage
- **Image optimization** to reduce storage usage
- **Preview functionality** with remove option

### 4. AI Response Simulation
- **Throttled responses** using setTimeout (1-3 second delay)
- **Typing indicator** during AI "thinking"
- **Bacon Ipsum API** for varied dummy responses
- **Error handling** with fallback messages

### 5. Theme System
- **CSS Variables** for consistent theming
- **System preference** detection
- **Smooth transitions** between themes
- **Persistent user choice** in localStorage

---

## 🧪 Testing Guide

### Authentication Testing
```bash
# Test different countries and phone formats:
US (+1): 2015550123, 4155551234
UK (+44): 2079460958, 7400123456  
India (+91): 9876543210, 8123456789
```

### Feature Testing Checklist
- [ ] Phone validation for different countries
- [ ] OTP auto-fill and manual entry
- [ ] Session persistence across page refresh
- [ ] Chatroom CRUD operations
- [ ] Search functionality with debouncing
- [ ] Message sending and AI responses
- [ ] Image upload and preview
- [ ] Copy-to-clipboard functionality
- [ ] Infinite scroll for messages
- [ ] Theme toggle functionality
- [ ] Mobile responsiveness
- [ ] Keyboard accessibility

---

## 🎨 Design System

### Color Scheme
```css
/* Light Theme */
--primary-color: #3182ce
--background-color: #ffffff
--surface-color: #f7fafc
--text-primary: #2d3748

/* Dark Theme */
--primary-color: #63b3ed
--background-color: #1a202c
--surface-color: #2d3748
--text-primary: #f7fafc
```

### Responsive Breakpoints
- **Mobile**: < 480px
- **Tablet**: 480px - 768px
- **Desktop**: 768px - 1024px
- **Large Desktop**: > 1024px

---

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Deploy to Netlify
```bash
# Build the app
npm run build

# Drag and drop the 'build' folder to Netlify
# Or connect your Git repository
```

---

## 🔧 Configuration

### Environment Variables (Optional)
```bash
# Create .env file for any future API keys
REACT_APP_API_URL=your_api_url_here
```

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## 📈 Performance Features

- **Code Splitting** ready (can be implemented with React.lazy)
- **Image Optimization** for storage efficiency
- **Debounced Search** to reduce unnecessary API calls
- **Memoized Components** where appropriate
- **Efficient State Updates** with Redux Toolkit
- **Lazy Loading** for images in chat

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

---

## 📄 License

This project is licensed under the MIT License.

---

## 🎉 Acknowledgments

- **REST Countries API** for country data
- **Bacon Ipsum API** for dummy AI responses
- **React Community** for excellent libraries
- **Google's libphonenumber** for phone validation

---

**Built with ❤️ using React and modern web technologies**