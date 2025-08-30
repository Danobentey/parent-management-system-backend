const crypto = require('crypto');

/**
 * Generate a secure random password based on user information
 * 
 * The password combines:
 * - First 2 characters of firstName (capitalized)
 * - Last 2 characters of lastName (lowercase)
 * - Last 4 digits of phone number (if available)
 * - A random 4-character string
 * - A special character
 * 
 * @param {Object} userData - User data containing name and optional phone number
 * @param {String} userData.firstName - First name of the user
 * @param {String} userData.lastName - Last name of the user
 * @param {String} [userData.phoneNumber] - Phone number (optional)
 * @param {String} [userData.phone] - Alternative phone number field (optional)
 * @returns {String} Generated password
 */
exports.generateInitialPassword = (userData) => {
  // Get first 2 characters of first name (capitalized)
  const firstNamePart = userData.firstName 
    ? userData.firstName.substring(0, 2).toUpperCase() 
    : 'US';
  
  // Get last 2 characters of last name (lowercase)
  const lastNamePart = userData.lastName
    ? userData.lastName.substring(Math.max(0, userData.lastName.length - 2)).toLowerCase()
    : 'er';
  
  // Get last 4 digits of phone number if available
  const phoneNumber = userData.phoneNumber || userData.phone || '';
  const phonePart = phoneNumber.replace(/\D/g, '').slice(-4);
  
  // Generate 4 random alphanumeric characters
  const randomPart = crypto.randomBytes(2).toString('hex');
  
  // Add a special character from a set of common ones
  const specialChars = '!@#$%&*?';
  const specialChar = specialChars.charAt(Math.floor(Math.random() * specialChars.length));
  
  // Combine all parts into a password
  const password = `${firstNamePart}${lastNamePart}${phonePart || randomPart.substring(0, 2)}${randomPart}${specialChar}`;
  
  return password;
};

/**
 * Generate a completely random password of specified length
 * 
 * @param {Number} length - Length of the password (default: 10)
 * @returns {String} Random password
 */
exports.generateRandomPassword = (length = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*?';
  let password = '';
  
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    password += chars[randomIndex];
  }
  
  return password;
};
