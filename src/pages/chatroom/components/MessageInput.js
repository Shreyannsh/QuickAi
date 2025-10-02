import React, { useState, useRef, useEffect } from 'react';
import { showToast } from '../../../components/common/ToastNotification';
import { optimizeImageForStorage } from '../../../utils/storageUtils';
import './MessageInput.css';

const MessageInput = ({ onSend, disabled }) => {
  const [message, setMessage] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [inputKey, setInputKey] = useState(0);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  // Cleanup image preview URL on component unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim() && !image) return;

    let imageDataUrl = null;
    if (image) {
      try {
        const originalDataUrl = await convertFileToDataURL(image);
        // Optimize image for storage
        imageDataUrl = await optimizeImageForStorage(originalDataUrl);
        showToast.info('Image optimized for storage');
      } catch (error) {
        showToast.error('Failed to process image');
        return;
      }
    }

    onSend({
      content: message.trim(),
      image: imageDataUrl
    });
    setMessage('');
    setImage(null);
    setImagePreview(null);
    
    // Clear file input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    // Force input to reset by changing its key
    setInputKey(prev => prev + 1);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) {
      return;
    }


    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast.error('Please select an image file');
      // Clear the input
      e.target.value = '';
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast.error('Image size must be less than 5MB');
      // Clear the input
      e.target.value = '';
      return;
    }

    // Clean up previous preview URL if exists
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setImage(file);
  };

  const convertFileToDataURL = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    // Force input to reset by changing its key
    setInputKey(prev => prev + 1);
  };

  const handleTextareaChange = (e) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleKeyDown = (e) => {
    // Escape key to clear input
    if (e.key === 'Escape') {
      setMessage('');
      setImage(null);
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="message-input-container">
      <form onSubmit={handleSubmit} className="message-input-form">
        {imagePreview && (
          <div className="image-preview">
            <img src={imagePreview} alt="Preview" />
            <button 
              type="button" 
              className="remove-image"
              onClick={handleRemoveImage}
            >
              ×
            </button>
          </div>
        )}
        
        <div className="input-row">
          <div className="input-actions">
            <button
              type="button"
              className="image-button"
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.click();
                }
              }}
              title="Upload image"
            >
              📷
            </button>
            
            <input
              key={inputKey}
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              style={{ display: 'none' }}
            />
          </div>
          
          <div className="text-input-container">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleTextareaChange}
              onKeyPress={handleKeyPress}
              onKeyDown={handleKeyDown}
              placeholder="Type here"
              className="message-textarea"
              rows="1"
              aria-label="Message input"
            />
          </div>
          
          <button
            type="submit"
            className="send-button"
            disabled={disabled || (!message.trim() && !image)}
            aria-label={disabled ? 'Sending message...' : 'Send message'}
          >
            {disabled ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MessageInput;
