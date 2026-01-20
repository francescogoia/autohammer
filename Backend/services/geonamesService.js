import axios from 'axios';
import GermanZipCodeValidator from '../utils/germanZipCodeValidator.js';
import PostalCodeCache from '../models/PostalCodeCache.js';

class GeonamesService {
  constructor() {
    this.baseUrl = 'http://api.geonames.org/findNearbyPostalCodesJSON';
    this.username = process.env.GEONAMES_USERNAME || 'autohammer';
    this.memoryCache = new Map();
    this.memoryCacheExpiry = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  }

  /**
   * Get nearby postal codes for a given German postal code and radius
   * @param {string} postalCode - German postal code (5 digits)
   * @param {number} radius - Search radius in kilometers (1-30)
   * @returns {Promise<string[]>} Array of distinct postal codes
   */
  async getNearbyPostalCodes(postalCode, radius) {
    // Validate inputs
    if (!GermanZipCodeValidator.isValid(postalCode)) {
      throw new Error('Invalid German postal code. Must be 5 digits between 01001 and 99998.');
    }

    if (!GermanZipCodeValidator.isValidRadius(radius)) {
      throw new Error('Invalid radius. Must be between 1 and 30 kilometers.');
    }

    // Check persistent cache first
    try {
      const cachedEntry = await PostalCodeCache.findCached(postalCode, radius);
      if (cachedEntry && !cachedEntry.isExpired()) {
        // Update request count
        cachedEntry.requestCount += 1;
        await cachedEntry.save();
        return cachedEntry.nearbyPostalCodes;
      }
    } catch (cacheError) {
      console.warn('Cache lookup failed, proceeding with API call:', cacheError.message);
    }

    // Check memory cache as backup
    const cacheKey = `${postalCode}-${radius}`;
    const memoryCached = this.getFromMemoryCache(cacheKey);
    if (memoryCached) {
      return memoryCached;
    }

    try {
      // Make API request to Geonames
      const response = await axios.get(this.baseUrl, {
        params: {
          postalcode: postalCode,
          country: 'DE',
          radius: radius,
          maxRows: 500, // Maximum allowed by Geonames
          username: this.username
        },
        timeout: 10000 // 10 second timeout
      });

      if (!response.data || !response.data.postalCodes) {
        throw new Error('Invalid response from Geonames API');
      }

      // Extract distinct postal codes
      const postalCodesSet = new Set();
      response.data.postalCodes.forEach(location => {
        if (location.postalCode) {
          postalCodesSet.add(location.postalCode);
        }
      });

      const distinctPostalCodes = Array.from(postalCodesSet).sort();

      // Cache the result in both persistent and memory cache
      try {
        await PostalCodeCache.cachePostalCodes(postalCode, radius, distinctPostalCodes);
      } catch (cacheError) {
        console.warn('Failed to cache postal codes:', cacheError.message);
      }
      
      this.setMemoryCache(cacheKey, distinctPostalCodes);

      return distinctPostalCodes;

    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
          throw new Error('Invalid Geonames username. Please check GEONAMES_USERNAME environment variable.');
        } else if (error.response.status === 503) {
          throw new Error('Geonames service temporarily unavailable. Please try again later.');
        } else if (error.response.data && error.response.data.status) {
          // Geonames specific error
          const geonamesError = error.response.data.status;
          throw new Error(`Geonames API error: ${geonamesError.message || 'Unknown error'}`);
        }
      }
      
      // Re-throw the error if it's already a custom error
      if (error.message.includes('Invalid') || error.message.includes('Geonames')) {
        throw error;
      }
      
      throw new Error(`Failed to fetch nearby postal codes: ${error.message}`);
    }
  }

  /**
   * Get postal code details including coordinates
   * @param {string} postalCode - German postal code
   * @returns {Promise<object>} Postal code details with lat, lng, placeName
   */
  async getPostalCodeDetails(postalCode) {
    if (!GermanZipCodeValidator.isValid(postalCode)) {
      throw new Error('Invalid German postal code');
    }

    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          postalcode: postalCode,
          country: 'DE',
          maxRows: 1,
          username: this.username
        },
        timeout: 10000
      });

      if (response.data && response.data.postalCodes && response.data.postalCodes.length > 0) {
        const details = response.data.postalCodes[0];
        return {
          postalCode: details.postalCode,
          placeName: details.placeName,
          latitude: parseFloat(details.lat),
          longitude: parseFloat(details.lng),
          adminName1: details.adminName1, // State
          adminName2: details.adminName2, // Region
          adminName3: details.adminName3  // District
        };
      }

      throw new Error('Postal code not found');

    } catch (error) {
      if (error.message === 'Postal code not found') {
        throw error;
      }
      throw new Error(`Failed to fetch postal code details: ${error.message}`);
    }
  }

  /**
   * Get from memory cache
   * @param {string} key - Cache key
   * @returns {any|null} Cached value or null if expired/not found
   */
  getFromMemoryCache(key) {
    const cached = this.memoryCache.get(key);
    if (cached && Date.now() - cached.timestamp < this.memoryCacheExpiry) {
      return cached.data;
    }
    return null;
  }

  /**
   * Set memory cache value
   * @param {string} key - Cache key
   * @param {any} data - Data to cache
   */
  setMemoryCache(key, data) {
    this.memoryCache.set(key, {
      data: data,
      timestamp: Date.now()
    });
  }

  /**
   * Clear all caches (memory and persistent)
   */
  async clearCache() {
    this.memoryCache.clear();
    try {
      await PostalCodeCache.deleteMany({});
    } catch (error) {
      console.warn('Failed to clear persistent cache:', error.message);
    }
  }

  /**
   * Get cache statistics (combining memory and persistent cache)
   * @returns {object} Cache statistics
   */
  async getCacheStats() {
    // Memory cache stats
    let memoryValidEntries = 0;
    let memoryExpiredEntries = 0;
    const now = Date.now();

    for (const [key, value] of this.memoryCache.entries()) {
      if (now - value.timestamp < this.memoryCacheExpiry) {
        memoryValidEntries++;
      } else {
        memoryExpiredEntries++;
      }
    }

    // Persistent cache stats
    let persistentStats = {
      totalEntries: 0,
      validEntries: 0,
      expiredEntries: 0,
      totalRequests: 0,
      hitRate: 0
    };

    try {
      persistentStats = await PostalCodeCache.getCacheStats();
    } catch (error) {
      console.warn('Failed to get persistent cache stats:', error.message);
    }

    return {
      memoryCache: {
        totalEntries: this.memoryCache.size,
        validEntries: memoryValidEntries,
        expiredEntries: memoryExpiredEntries
      },
      persistentCache: persistentStats,
      combined: {
        totalEntries: this.memoryCache.size + persistentStats.totalEntries,
        validEntries: memoryValidEntries + persistentStats.validEntries
      }
    };
  }
}

export default new GeonamesService();