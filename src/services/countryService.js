import axios from 'axios';

const COUNTRIES_API_URL = 'https://restcountries.com/v3.1/all?fields=name,flags,idd,cca2';

/**
 * Fetch all countries from the REST Countries API
 * @returns {Promise<Array>} Array of country objects with name, code, dialCode, and flag
 */
export const fetchCountries = async () => {
  try {
    const response = await axios.get(COUNTRIES_API_URL);
    const countryData = response.data
      .map(country => ({
        name: country.name.common,
        code: country.cca2,
        dialCode: country.idd?.root 
          ? `${country.idd.root}${country.idd.suffixes?.[0] || ''}` 
          : '+1',
        flag: country.flags.svg,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    
    return countryData;
  } catch (error) {
    throw error;
  }
};

/**
 * Get a specific country by country code
 * @param {string} countryCode - Two-letter country code (e.g., 'US')
 * @param {Array} countries - Array of country objects
 * @returns {Object|null} Country object or null if not found
 */
export const getCountryByCode = (countryCode, countries) => {
  return countries.find(c => c.code === countryCode) || null;
};
