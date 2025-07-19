/**
 * German Zip Code Validation Utility
 * German zip codes (PLZ - Postleitzahl) are 5 digits ranging from 01001 to 99998
 */

class GermanZipCodeValidator {
  /**
   * Validate if a string is a valid German zip code
   * @param {string} zipCode - The zip code to validate
   * @returns {boolean} True if valid, false otherwise
   */
  static isValid(zipCode) {
    if (!zipCode || typeof zipCode !== 'string') {
      return false;
    }

    // Remove any whitespace
    const cleanZipCode = zipCode.trim();

    // Check if it's exactly 5 digits
    if (!/^\d{5}$/.test(cleanZipCode)) {
      return false;
    }

    // Convert to number for range check
    const zipNumber = parseInt(cleanZipCode, 10);

    // German zip codes range from 01001 to 99998
    // Note: Leading zeros are preserved in the string format
    return zipNumber >= 1001 && zipNumber <= 99998;
  }

  /**
   * Format a zip code to ensure it has 5 digits with leading zeros if necessary
   * @param {string|number} zipCode - The zip code to format
   * @returns {string|null} Formatted zip code or null if invalid
   */
  static format(zipCode) {
    if (!zipCode) return null;

    const zipString = zipCode.toString().trim();
    
    // Remove any non-digit characters
    const digitsOnly = zipString.replace(/\D/g, '');
    
    // Pad with leading zeros if necessary
    const formatted = digitsOnly.padStart(5, '0');
    
    // Validate the formatted zip code
    if (this.isValid(formatted)) {
      return formatted;
    }
    
    return null;
  }

  /**
   * Get the region name based on the first digit of the zip code
   * @param {string} zipCode - The zip code
   * @returns {string|null} Region name or null if invalid
   */
  static getRegion(zipCode) {
    if (!this.isValid(zipCode)) {
      return null;
    }

    const firstDigit = zipCode.charAt(0);
    
    const regions = {
      '0': 'Sachsen, Sachsen-Anhalt, Thüringen',
      '1': 'Berlin, Brandenburg, Mecklenburg-Vorpommern',
      '2': 'Hamburg, Niedersachsen, Schleswig-Holstein, Bremen',
      '3': 'Niedersachsen, Sachsen-Anhalt, Thüringen, Hessen',
      '4': 'Nordrhein-Westfalen',
      '5': 'Nordrhein-Westfalen, Rheinland-Pfalz, Hessen',
      '6': 'Hessen, Rheinland-Pfalz, Saarland, Baden-Württemberg',
      '7': 'Baden-Württemberg',
      '8': 'Bayern, Baden-Württemberg',
      '9': 'Bayern, Thüringen'
    };

    return regions[firstDigit] || null;
  }

  /**
   * Validate a batch of zip codes
   * @param {string[]} zipCodes - Array of zip codes to validate
   * @returns {object} Object with valid and invalid arrays
   */
  static validateBatch(zipCodes) {
    const valid = [];
    const invalid = [];

    zipCodes.forEach(zipCode => {
      if (this.isValid(zipCode)) {
        valid.push(zipCode);
      } else {
        invalid.push(zipCode);
      }
    });

    return { valid, invalid };
  }

  /**
   * Extract zip code from a string (e.g., from an address)
   * @param {string} text - Text containing a zip code
   * @returns {string|null} Extracted zip code or null if not found
   */
  static extractFromText(text) {
    if (!text || typeof text !== 'string') {
      return null;
    }

    // Look for 5 consecutive digits that could be a German zip code
    const matches = text.match(/\b\d{5}\b/g);
    
    if (matches) {
      // Return the first valid German zip code found
      for (const match of matches) {
        if (this.isValid(match)) {
          return match;
        }
      }
    }

    return null;
  }

  /**
   * Validate radius for postal code search
   * @param {number} radius - Radius in kilometers
   * @returns {boolean} True if valid (1-30), false otherwise
   */
  static isValidRadius(radius) {
    if (typeof radius !== 'number' && typeof radius !== 'string') {
      return false;
    }
    
    const radiusNum = Number(radius);
    
    if (isNaN(radiusNum)) {
      return false;
    }
    
    return radiusNum >= 1 && radiusNum <= 30;
  }
}

export default GermanZipCodeValidator;