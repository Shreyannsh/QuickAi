import React, { useState, useEffect } from 'react';
import { showToast } from './ToastNotification';

const StorageWarning = () => {
  const [storageUsage, setStorageUsage] = useState(null);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    checkStorageUsage();
    
    // Check storage usage every 30 seconds
    const interval = setInterval(checkStorageUsage, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const checkStorageUsage = () => {
    try {
      let totalSize = 0;
      const keys = Object.keys(localStorage);
      
      keys.forEach(key => {
        const value = localStorage.getItem(key);
        if (value) {
          totalSize += value.length;
        }
      });
      
      // Convert to MB
      const usageMB = totalSize / (1024 * 1024);
      const usagePercent = (usageMB / 5) * 100; // Assuming 5MB limit
      
      setStorageUsage({ mb: usageMB, percent: usagePercent });
      
      // Show warning if over 80% full
      if (usagePercent > 80 && !showWarning) {
        setShowWarning(true);
        showToast.warning(
          `Storage is ${usagePercent.toFixed(1)}% full. Consider deleting old chatrooms.`
        );
      } else if (usagePercent <= 80) {
        setShowWarning(false);
      }
    } catch (error) {
      // Ignore storage calculation errors
    }
  };

  const clearOldData = () => {
    try {
      // Clear messages older than 7 days
      const messages = JSON.parse(localStorage.getItem('messages') || '{}');
      const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      
      Object.keys(messages).forEach(chatroomId => {
        messages[chatroomId] = messages[chatroomId].filter(message => {
          const messageTime = new Date(message.timestamp || message.createdAt).getTime();
          return messageTime > sevenDaysAgo;
        });
      });
      
      localStorage.setItem('messages', JSON.stringify(messages));
      checkStorageUsage();
      // Data cleared silently - visual feedback through storage indicator update
    } catch (error) {
      showToast.error('Failed to clear old data');
    }
  };

  if (!storageUsage || storageUsage.percent < 70) {
    return null;
  }

  return (
    <div className="storage-warning">
      <div className="storage-warning-content">
        <div className="storage-warning-text">
          <span className="storage-icon">💾</span>
          Storage: {storageUsage.mb.toFixed(1)}MB used ({storageUsage.percent.toFixed(1)}%)
        </div>
        {storageUsage.percent > 80 && (
          <button 
            className="storage-clear-button"
            onClick={clearOldData}
            title="Clear messages older than 7 days"
          >
            Clear Old Data
          </button>
        )}
      </div>
    </div>
  );
};

export default StorageWarning;

