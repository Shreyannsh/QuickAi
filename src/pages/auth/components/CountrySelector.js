import React, { useState } from 'react';
import './CountrySelector.css';

const CountrySelector = ({ countries, selectedCountry, onCountrySelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.dialCode.includes(searchTerm)
  );

  const handleCountrySelect = (country) => {
    onCountrySelect(country);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="country-selector">
      <button
        type="button"
        className="country-selector-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="country-flag">
          <img src={selectedCountry?.flag} alt={selectedCountry?.name} />
        </span>
        <span>
        <span className="country-dial-code">{selectedCountry?.dialCode} </span>
        <span className="country-name"> {selectedCountry?.name}</span>
        </span>
        <span className="dropdown-arrow">▼</span>
      </button>

      {isOpen && (
        <div className="country-dropdown">
          <div className="country-search">
            <input
              type="text"
              placeholder="Search countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="country-search-input"
            />
          </div>
          <div className="country-list">
            {filteredCountries.map((country, index) => (
              <button
                key={`${country.name}-${index}`}
                type="button"
                className={`country-option ${
                  selectedCountry?.name === country.name ? 'selected' : ''
                }`}
                onClick={() => handleCountrySelect(country)}
              >
                <span className="country-flag">
                  <img src={country.flag} alt={country.name} />
                </span>
                <span className="country-name">{country.name}</span>
                <span className="country-dial-code">{country.dialCode}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountrySelector;
