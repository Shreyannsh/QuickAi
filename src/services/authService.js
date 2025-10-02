/**
 * Simulate sending OTP to phone number
 * In a real app, this would call your backend API
 * @param {string} phoneNumber - User's phone number
 * @param {string} countryCode - Country dial code
 * @returns {Promise<Object>} Response with success status
 */
export const sendOTP = async (phoneNumber, countryCode) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'OTP sent successfully',
        otp: '123456', // In real app, this would not be returned
      });
    }, 2000);
  });
};

/**
 * Simulate verifying OTP
 * In a real app, this would call your backend API
 * @param {string} phoneNumber - User's phone number
 * @param {string} countryCode - Country dial code
 * @param {string} otp - OTP entered by user
 * @returns {Promise<Object>} Response with success status and user data
 */
export const verifyOTP = async (phoneNumber, countryCode, otp) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (otp === '123456') {
        resolve({
          success: true,
          user: {
            id: '1',
            phoneNumber: `${countryCode}${phoneNumber}`,
            name: 'User',
            createdAt: new Date().toISOString(),
          },
          token: 'fake-jwt-token-' + Date.now(),
        });
      } else {
        reject({
          success: false,
          message: 'Invalid OTP. Please try again.',
        });
      }
    }, 2000);
  });
};

/**
 * Simulate resending OTP
 * In a real app, this would call your backend API
 * @param {string} phoneNumber - User's phone number
 * @param {string} countryCode - Country dial code
 * @returns {Promise<Object>} Response with success status
 */
export const resendOTP = async (phoneNumber, countryCode) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'OTP resent successfully',
      });
    }, 1000);
  });
};
