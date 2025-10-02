import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setOTP, setAuthenticated, setUser } from '../../store/slices/authSlice';
import Button from '../../components/common/Button';
import { verifyOTP, resendOTP as resendOTPService } from '../../services/authService';
import { showToast } from '../../components/common/ToastNotification';
import './OTPScreen.css';

const OTPScreen = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { phoneNumber, countryCode } = useSelector(state => state.auth);

  useEffect(() => {
    // Auto-fill OTP after 3 seconds
    const autoFillTimer = setTimeout(() => {
      const autoOtp = '123456'.split('');
      setOtp(autoOtp);
      // Auto-submit after auto-fill
      setTimeout(() => {
        handleSubmit(autoOtp.join(''));
      }, 500);
    }, 3000);

    return () => clearTimeout(autoFillTimer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all fields are filled
    if (newOtp.every(digit => digit !== '')) {
      setTimeout(() => {
        handleSubmit(newOtp.join(''));
      }, 500);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (otpValue = otp.join('')) => {
    if (otpValue.length !== 6) return;

    setIsLoading(true);
    dispatch(setOTP(otpValue));

    try {
      // Verify OTP using auth service
      const response = await verifyOTP(phoneNumber, countryCode, otpValue);
      
      dispatch(setAuthenticated(true));
      dispatch(setUser(response.user));
      
      // Store auth token in localStorage
      localStorage.setItem('authToken', response.token);
      
      showToast.success('OTP verified successfully!');
      
      navigate('/dashboard');
    } catch (error) {
      showToast.error('Invalid OTP. Please try again.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setTimeLeft(30);
    setCanResend(false);
    
    try {
      // Resend OTP using auth service
      await resendOTPService(phoneNumber, countryCode);
      showToast.success('OTP resent successfully!');
    } catch (error) {
      showToast.error('Failed to resend OTP. Please try again.');
    }
  };

  return (
    <div className="otp-screen">
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="app-title">QuickAI</h1>
          <p className="auth-subtitle">
            Enter the 6-digit code sent to<br />
            <span className="phone-number">{countryCode}{phoneNumber}</span>
          </p>
        </div>

        <div className="otp-form">
          <div className="otp-inputs">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`otp-input ${digit ? 'filled' : ''}`}
                autoFocus={index === 0}
              />
            ))}
          </div>

          <Button
            onClick={() => handleSubmit()}
            variant="primary"
            size="large"
            isLoading={isLoading}
            disabled={otp.some(digit => digit === '') || isLoading}
            className="verify-button"
          >
            {isLoading ? 'Verifying...' : 'Verify OTP'}
          </Button>

          <div className="resend-section">
            {canResend ? (
              <button onClick={handleResend} className="resend-button">
                Resend OTP
              </button>
            ) : (
              <p className="resend-timer">
                Resend OTP in {timeLeft}s
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPScreen;
