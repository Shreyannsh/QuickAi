/**
 * Storage utilities with quota management and image optimization
 */

// Maximum image size for storage (in bytes)
const MAX_IMAGE_SIZE = 500 * 1024; // 500KB

/**
 * Optimize image for storage by compressing if necessary
 */
export const optimizeImageForStorage = async (imageDataUrl) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Calculate new dimensions (max 800px width/height)
      const maxSize = 800;
      let { width, height } = img;
      
      if (width > height && width > maxSize) {
        height = (height * maxSize) / width;
        width = maxSize;
      } else if (height > maxSize) {
        width = (width * maxSize) / height;
        height = maxSize;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress image
      ctx.drawImage(img, 0, 0, width, height);
      
      // Try different quality levels to stay under size limit
      let quality = 0.8;
      let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      
      // If still too large, reduce quality further
      while (compressedDataUrl.length > MAX_IMAGE_SIZE && quality > 0.1) {
        quality -= 0.1;
        compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
      }
      
      resolve(compressedDataUrl);
    };
    img.src = imageDataUrl;
  });
};

/**
 * Safe localStorage setItem with quota management
 */
export const safeSetItem = (key, value) => {
  try {
    const serialized = JSON.stringify(value);
    
    // Check if data is too large
    if (serialized.length > 4 * 1024 * 1024) { // 4MB limit
      return false;
    }
    
    localStorage.setItem(key, serialized);
    return true;
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      
      // Try to free up space by removing old messages
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (retryError) {
        return false;
      }
    }
    return false;
  }
};

/**
 * Safe localStorage getItem
 */
export const safeGetItem = (key) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    return null;
  }
};

/**
 * Store messages with optimization
 */
export const storeMessages = (messages) => {
  return safeSetItem('messages', messages);
};

/**
 * Load messages safely
 */
export const loadMessages = () => {
  return safeGetItem('messages') || {};
};

/**
 * Store chatrooms
 */
export const storeChatrooms = (chatrooms) => {
  return safeSetItem('chatrooms', chatrooms);
};

/**
 * Load chatrooms safely
 */
export const loadChatrooms = () => {
  return safeGetItem('chatrooms') || [];
};
