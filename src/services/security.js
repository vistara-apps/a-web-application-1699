/**
 * Security Service
 * 
 * This service provides security and privacy functions for handling sensitive medical data.
 * It includes encryption, data sanitization, and privacy controls.
 */

import CryptoJS from 'crypto-js';

// Encryption key - in a real app, this would be stored securely
// and potentially derived from user credentials
const getEncryptionKey = () => {
  return localStorage.getItem('encryptionKey') || 'default-key-for-development-only';
};

/**
 * Encrypt sensitive data
 * @param {Object|string} data - Data to encrypt
 * @returns {string} Encrypted data
 */
export function encryptData(data) {
  try {
    const dataString = typeof data === 'object' ? JSON.stringify(data) : String(data);
    return CryptoJS.AES.encrypt(dataString, getEncryptionKey()).toString();
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt encrypted data
 * @param {string} encryptedData - Encrypted data to decrypt
 * @returns {Object|string} Decrypted data
 */
export function decryptData(encryptedData) {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, getEncryptionKey());
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
    
    // Try to parse as JSON, return as string if parsing fails
    try {
      return JSON.parse(decryptedString);
    } catch {
      return decryptedString;
    }
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
}

/**
 * Sanitize user input to prevent XSS attacks
 * @param {string} input - User input to sanitize
 * @returns {string} Sanitized input
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Anonymize personal data for research or analytics
 * @param {Object} userData - User data to anonymize
 * @returns {Object} Anonymized data
 */
export function anonymizeData(userData) {
  if (!userData) return null;
  
  // Create a copy to avoid modifying the original
  const anonymized = { ...userData };
  
  // Remove direct identifiers
  delete anonymized.uid;
  delete anonymized.email;
  delete anonymized.displayName;
  delete anonymized.photoURL;
  
  // Replace any remaining identifiers with generic values
  if (anonymized.userProfile) {
    delete anonymized.userProfile.email;
    delete anonymized.userProfile.displayName;
    delete anonymized.userProfile.phoneNumber;
    
    // Replace with generic identifier
    anonymized.userProfile.userIdentifier = generateAnonymousId(userData.uid);
  }
  
  // Keep only relevant medical/analysis data
  return {
    anonymousId: generateAnonymousId(userData.uid),
    analysisData: anonymized.analysisData || {},
    demographics: {
      ageRange: getAgeRange(userData.age),
      gender: userData.gender || 'undisclosed'
    },
    timestamp: new Date().toISOString()
  };
}

/**
 * Generate an anonymous ID from a user ID
 * @param {string} userId - User ID to hash
 * @returns {string} Anonymous ID
 */
function generateAnonymousId(userId) {
  if (!userId) return 'anonymous-user';
  return CryptoJS.SHA256(userId).toString().substring(0, 16);
}

/**
 * Get age range from specific age
 * @param {number} age - User's age
 * @returns {string} Age range
 */
function getAgeRange(age) {
  if (!age) return 'undisclosed';
  
  if (age < 18) return 'under-18';
  if (age < 25) return '18-24';
  if (age < 35) return '25-34';
  if (age < 45) return '35-44';
  if (age < 55) return '45-54';
  if (age < 65) return '55-64';
  return '65+';
}

/**
 * Check if data sharing is allowed based on user preferences
 * @param {Object} userPreferences - User preferences
 * @param {string} dataType - Type of data to check
 * @returns {boolean} Whether sharing is allowed
 */
export function isDataSharingAllowed(userPreferences, dataType) {
  if (!userPreferences || !userPreferences.privacySettings) {
    return false; // Default to not sharing if preferences aren't set
  }
  
  const { privacySettings } = userPreferences;
  
  switch (dataType) {
    case 'analytics':
      return !!privacySettings.analyticsConsent;
    case 'research':
      return !!privacySettings.shareData;
    case 'images':
      return !!privacySettings.storeImages;
    default:
      return false;
  }
}

/**
 * Generate a data export for user data portability
 * @param {Object} userData - User data to export
 * @returns {Object} Formatted data export
 */
export function generateDataExport(userData) {
  if (!userData) return null;
  
  return {
    userProfile: {
      displayName: userData.displayName || '',
      email: userData.email || '',
      createdAt: userData.createdAt || '',
      photoURL: userData.photoURL || null
    },
    analyses: userData.analyses || [],
    treatments: userData.treatments || [],
    progress: userData.progress || [],
    preferences: userData.preferences || {},
    exportDate: new Date().toISOString(),
    exportFormat: 'JSON'
  };
}

/**
 * Create a secure hash of a file for integrity verification
 * @param {File} file - File to hash
 * @returns {Promise<string>} File hash
 */
export function createFileHash(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const hash = CryptoJS.SHA256(e.target.result).toString();
        resolve(hash);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Validate a security token
 * @param {string} token - Token to validate
 * @returns {boolean} Whether token is valid
 */
export function validateToken(token) {
  if (!token) return false;
  
  try {
    // In a real app, this would verify the token with the server
    // For now, we'll do a simple check
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    // Check if middle part (payload) can be decoded
    const payload = JSON.parse(atob(parts[1]));
    
    // Check if token is expired
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
}

