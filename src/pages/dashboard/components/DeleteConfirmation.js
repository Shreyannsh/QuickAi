import React from 'react';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import './DeleteConfirmation.css';

const DeleteConfirmation = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  chatroomTitle,
  isLoading 
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Chatroom"
      size="small"
    >
      <div className="delete-confirmation">
        <div className="delete-icon">⚠️</div>
        
        <div className="delete-content">
          <h3>Are you sure?</h3>
          <p>
            You are about to delete <strong>"{chatroomTitle}"</strong>.
            This action cannot be undone and all messages will be permanently deleted.
          </p>
        </div>

        <div className="delete-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={onConfirm}
            isLoading={isLoading}
            disabled={isLoading}
            className="delete-confirm-button"
          >
            {isLoading ? 'Deleting...' : 'Delete Chatroom'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteConfirmation;
