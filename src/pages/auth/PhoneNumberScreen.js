import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { parsePhoneNumberFromString, isValidPhoneNumber } from 'libphonenumber-js';
import { setPhoneNumber, setCountryCode } from '../../store/slices/authSlice';
import CountrySelector from './components/CountrySelector';
import Button from '../../components/common/Button';
import { fetchCountries, getCountryByCode } from '../../services/countryService';
import { sendOTP } from '../../services/authService';
import { showToast } from '../../components/common/ToastNotification';
import './PhoneNumberScreen.css';

const PhoneNumberScreen = () => {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Create dynamic phone schema based on selected country
  const createPhoneSchema = (countryCode) => {
    return z.object({
      phoneNumber: z.string()
        .min(1, 'Phone number is required')
        .refine(
          (value) => {
            if (!countryCode || !value) return false;
            try {
              // Validate phone number for the selected country
              const fullNumber = `${selectedCountry?.dialCode}${value}`;
              return isValidPhoneNumber(fullNumber, countryCode);
            } catch (error) {
              return false;
            }
          },
          (value) => {
            if (!selectedCountry) return { message: 'Please select a country' };
            
            try {
              const fullNumber = `${selectedCountry.dialCode}${value}`;
              const phoneNumber = parsePhoneNumberFromString(fullNumber, selectedCountry.code);
              
              if (!phoneNumber) {
                return { 
                  message: `Invalid phone number for ${selectedCountry.name}` 
                };
              }
              
              // Get expected format
              const nationalNumber = phoneNumber.formatNational();
              return { 
                message: `Invalid phone number. Expected format: ${nationalNumber}` 
              };
            } catch (error) {
              return { 
                message: `Please enter a valid ${selectedCountry.name} phone number` 
              };
            }
          }
        ),
    });
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm({
    resolver: zodResolver(createPhoneSchema(selectedCountry?.code)),
    mode: 'onChange',
  });


  const loadCountries = async () => {
    try {
      const countryData = await fetchCountries();
      setCountries(countryData);
      const defaultCountry = getCountryByCode('IN', countryData) || countryData[0];
      setSelectedCountry(defaultCountry);
    } catch (error) {
      // Ignore country loading errors
    }
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    
    // Parse and format the phone number
    const fullNumber = `${selectedCountry.dialCode}${data.phoneNumber}`;
    const phoneNumber = parsePhoneNumberFromString(fullNumber, selectedCountry.code);
    
    dispatch(setPhoneNumber(phoneNumber.nationalNumber));
    dispatch(setCountryCode(selectedCountry.dialCode));
    
    try {
      // Send OTP using auth service
      await sendOTP(phoneNumber.nationalNumber, selectedCountry.dialCode);
      showToast.success('OTP sent successfully!');
      setIsLoading(false);
      navigate('/otp');
    } catch (error) {
      showToast.error('Failed to send OTP. Please try again.');
      setIsLoading(false);
    }
  };

  // Get placeholder text based on selected country
  const getPhonePlaceholder = () => {
    if (!selectedCountry) return 'Enter phone number';
    
    try {
      // Use a sample phone number for the country to show format
      const exampleNumber = parsePhoneNumberFromString(`${selectedCountry.dialCode}1234567890`, selectedCountry.code);
      if (exampleNumber) {
        return exampleNumber.formatNational().replace(/\d/g, '•');
      }
    } catch (error) {
      // Fallback to default country if geolocation fails
    }
    
    return 'Enter phone number';
  };

  useEffect(() => {
    loadCountries();
  }, []);

  // Re-validate phone number when country changes
  useEffect(() => {
    if (selectedCountry) {
      trigger('phoneNumber');
    }
  }, [selectedCountry, trigger]);


  return (
    <div className="phone-number-screen">
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="app-title">QuickAI</h1>
          <p className="auth-subtitle">Enter your phone number to get started</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-group">
            <label htmlFor="country">Country</label>
            <CountrySelector
              countries={countries}
              selectedCountry={selectedCountry}
              onCountrySelect={setSelectedCountry}
            />
          </div>

          <div className="form-group">
            <label htmlFor="phoneNumber">Phone Number</label>
            <div className={`phone-input-container ${errors.phoneNumber ? 'has-error' : ''}`}>
              <span className="country-code">{selectedCountry?.dialCode}</span>
              <input
                {...register('phoneNumber')}
                type="tel"
                placeholder={getPhonePlaceholder()}
                className="phone-input"
                inputMode="numeric"
              />
            </div>
            {errors.phoneNumber && (
              <span className="error-message">{errors.phoneNumber.message}</span>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="large"
            isLoading={isLoading}
            disabled={isLoading}
          >
            {isLoading ? 'Sending OTP...' : 'Get OTP'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default PhoneNumberScreen;
