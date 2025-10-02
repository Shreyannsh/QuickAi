import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  setChatrooms, 
  addChatroom, 
  deleteChatroom as deleteChatroomAction,
  setLoading 
} from '../../store/slices/chatroomSlice';
import { clearChatroomMessages } from '../../store/slices/messageSlice';
import { logout } from '../../store/slices/authSlice';
import { 
  getChatrooms, 
  createChatroom, 
  deleteChatroom 
} from '../../services/chatroomService';
import { showToast } from '../../components/common/ToastNotification';
import Button from '../../components/common/Button';
import ThemeToggle from '../../components/common/ThemeToggle';
import StorageWarning from '../../components/common/StorageWarning';
import ChatroomList from './components/ChatroomList';
import CreateChatroomModal from './components/CreateChatroomModal';
import DeleteConfirmation from './components/DeleteConfirmation';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useSelector(state => state.auth);
  const { chatrooms, isLoading } = useSelector(state => state.chatroom);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [chatroomToDelete, setChatroomToDelete] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  useEffect(() => {
    // Check for authToken in localStorage for persistence
    const authToken = localStorage.getItem('authToken');
    
    if (!authToken) {
      navigate('/');
      return;
    }

    loadChatrooms();
  }, [navigate]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadChatrooms = async () => {
    try {
      dispatch(setLoading(true));
      const data = await getChatrooms();
      dispatch(setChatrooms(data));
    } catch (error) {
      showToast.error('Failed to load chatrooms');
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleCreateChatroom = async (data) => {
    setIsCreating(true);
    try {
      const newChatroom = await createChatroom(data);
      dispatch(addChatroom(newChatroom));
      setIsCreateModalOpen(false);
      showToast.success(`Chatroom "${data.title}" created successfully!`);
    } catch (error) {
      showToast.error('Failed to create chatroom');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteClick = (chatroom) => {
    setChatroomToDelete(chatroom);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!chatroomToDelete) return;

    setIsDeleting(true);
    try {
      await deleteChatroom(chatroomToDelete.id);
      dispatch(deleteChatroomAction(chatroomToDelete.id));
      dispatch(clearChatroomMessages(chatroomToDelete.id));
      setIsDeleteModalOpen(false);
      showToast.success(`Chatroom "${chatroomToDelete.title}" and all its messages deleted`);
      setChatroomToDelete(null);
    } catch (error) {
      showToast.error('Failed to delete chatroom');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleChatroomClick = (chatroom) => {
    navigate(`/chatroom/${chatroom.id}`);
  };

  const handleLogout = () => {
    dispatch(logout()); // This now handles localStorage cleanup
    navigate('/');
    showToast.info('Logged out successfully');
  };

  // Filter chatrooms based on debounced search query
  const filteredChatrooms = chatrooms.filter(chatroom =>
    chatroom.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
    chatroom.description?.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <div className="dashboard-user-info">
            <h1 className="dashboard-title">QuickAI</h1>
            <p className="dashboard-subtitle">Welcome back, {user?.name || 'User'}!</p>
            <p className="dashboard-phone">{user?.phoneNumber}</p>
          </div>
          <div className="dashboard-actions">
            <ThemeToggle />
            <Button 
              variant="secondary" 
              size="small"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-toolbar">
          <div className="dashboard-search">
            <input
              type="text"
              placeholder="Search chatrooms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <Button
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
          >
            + New Chatroom
          </Button>
        </div>

        <>
          {debouncedSearchQuery && (
            <div className="search-results-info">
              Found {filteredChatrooms.length} chatroom{filteredChatrooms.length !== 1 ? 's' : ''}
              {searchQuery !== debouncedSearchQuery && (
                <span className="search-loading"> (searching...)</span>
              )}
            </div>
          )}
          <ChatroomList
            chatrooms={filteredChatrooms}
            onChatroomClick={handleChatroomClick}
            onDeleteChatroom={handleDeleteClick}
            isLoading={isLoading}
          />
        </>
      </div>

      <CreateChatroomModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateChatroom}
        isLoading={isCreating}
      />

      <DeleteConfirmation
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setChatroomToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        chatroomTitle={chatroomToDelete?.title}
        isLoading={isDeleting}
      />

      <StorageWarning />
    </div>
  );
};

export default Dashboard;