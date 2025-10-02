import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../../components/common/Modal';
import Button from '../../../components/common/Button';
import './CreateChatroomModal.css';

const chatroomSchema = z.object({
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(50, 'Title must be less than 50 characters'),
  description: z.string()
    .max(200, 'Description must be less than 200 characters')
    .optional(),
});

const CreateChatroomModal = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(chatroomSchema),
  });

  const handleFormSubmit = async (data) => {
    await onSubmit(data);
    reset();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create New Chatroom"
      size="small"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="create-chatroom-form">
        <div className="form-group">
          <label htmlFor="title">Chatroom Title *</label>
          <input
            {...register('title')}
            type="text"
            placeholder="e.g., Project Discussion"
            className={`form-input ${errors.title ? 'error' : ''}`}
            autoFocus
          />
          {errors.title && (
            <span className="error-message">{errors.title.message}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (Optional)</label>
          <textarea
            {...register('description')}
            placeholder="What is this chatroom about?"
            className={`form-textarea ${errors.description ? 'error' : ''}`}
            rows="3"
          />
          {errors.description && (
            <span className="error-message">{errors.description.message}</span>
          )}
        </div>

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            disabled={isLoading}
          >
            {isLoading ? 'Creating...' : 'Create Chatroom'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateChatroomModal;
