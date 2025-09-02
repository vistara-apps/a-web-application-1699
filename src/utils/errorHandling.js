/**
 * Error Handling Utility
 * 
 * This utility provides functions for handling errors throughout the application,
 * including error logging, user-friendly error messages, and error reporting.
 */

// Error types for categorization
export const ErrorTypes = {
  AUTHENTICATION: 'authentication',
  NETWORK: 'network',
  SERVER: 'server',
  VALIDATION: 'validation',
  PERMISSION: 'permission',
  NOT_FOUND: 'not_found',
  TIMEOUT: 'timeout',
  UNKNOWN: 'unknown'
};

// Map Firebase auth error codes to user-friendly messages
const authErrorMessages = {
  'auth/invalid-email': 'The email address is not valid.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/user-not-found': 'No account found with this email address.',
  'auth/wrong-password': 'Incorrect password.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'The password is too weak.',
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/account-exists-with-different-credential': 'An account already exists with the same email address but different sign-in credentials.',
  'auth/operation-not-allowed': 'This sign-in method is not allowed.',
  'auth/requires-recent-login': 'This operation requires recent authentication. Please log in again.',
  'auth/too-many-requests': 'Too many unsuccessful login attempts. Please try again later.'
};

// Map API error status codes to user-friendly messages
const apiErrorMessages = {
  400: 'The request was invalid or cannot be served.',
  401: 'Authentication is required to access this resource.',
  403: 'You don\'t have permission to access this resource.',
  404: 'The requested resource was not found.',
  408: 'The request timed out. Please try again.',
  429: 'Too many requests. Please try again later.',
  500: 'An error occurred on the server. Please try again later.',
  502: 'Bad gateway. Please try again later.',
  503: 'Service unavailable. Please try again later.',
  504: 'Gateway timeout. Please try again later.'
};

/**
 * Get a user-friendly error message
 * @param {Error} error - The error object
 * @returns {string} User-friendly error message
 */
export function getUserFriendlyErrorMessage(error) {
  // Handle Firebase auth errors
  if (error.code && error.code.startsWith('auth/')) {
    return authErrorMessages[error.code] || 'An authentication error occurred. Please try again.';
  }
  
  // Handle API errors with status codes
  if (error.status) {
    return apiErrorMessages[error.status] || `An error occurred (${error.status}). Please try again.`;
  }
  
  // Handle network errors
  if (error.message && error.message.includes('network')) {
    return 'A network error occurred. Please check your internet connection and try again.';
  }
  
  // Handle timeout errors
  if (error.message && error.message.includes('timeout')) {
    return 'The request timed out. Please try again.';
  }
  
  // Default error message
  return error.message || 'An unexpected error occurred. Please try again.';
}

/**
 * Categorize an error by type
 * @param {Error} error - The error object
 * @returns {string} Error type
 */
export function categorizeError(error) {
  // Authentication errors
  if (error.code && error.code.startsWith('auth/')) {
    return ErrorTypes.AUTHENTICATION;
  }
  
  // Network errors
  if (error.message && (
    error.message.includes('network') || 
    error.message.includes('offline') ||
    error.message.includes('connection')
  )) {
    return ErrorTypes.NETWORK;
  }
  
  // Server errors (5xx)
  if (error.status && error.status >= 500) {
    return ErrorTypes.SERVER;
  }
  
  // Client errors (4xx)
  if (error.status) {
    switch (error.status) {
      case 400:
        return ErrorTypes.VALIDATION;
      case 401:
      case 403:
        return ErrorTypes.PERMISSION;
      case 404:
        return ErrorTypes.NOT_FOUND;
      case 408:
      case 429:
        return ErrorTypes.TIMEOUT;
      default:
        return ErrorTypes.UNKNOWN;
    }
  }
  
  // Timeout errors
  if (error.message && error.message.includes('timeout')) {
    return ErrorTypes.TIMEOUT;
  }
  
  // Default to unknown
  return ErrorTypes.UNKNOWN;
}

/**
 * Log an error to the console and optionally to a logging service
 * @param {Error} error - The error object
 * @param {Object} context - Additional context about the error
 */
export function logError(error, context = {}) {
  const errorType = categorizeError(error);
  const timestamp = new Date().toISOString();
  
  // Create error log object
  const errorLog = {
    type: errorType,
    message: error.message || 'Unknown error',
    stack: error.stack,
    code: error.code,
    status: error.status,
    timestamp,
    context
  };
  
  // Log to console
  console.error('Error:', errorLog);
  
  // In a production app, you would send this to a logging service
  // Example: sendToLoggingService(errorLog);
}

/**
 * Handle an error by logging it and returning a user-friendly message
 * @param {Error} error - The error object
 * @param {Object} context - Additional context about the error
 * @returns {string} User-friendly error message
 */
export function handleError(error, context = {}) {
  // Log the error
  logError(error, context);
  
  // Return user-friendly message
  return getUserFriendlyErrorMessage(error);
}

/**
 * Create a custom error with additional properties
 * @param {string} message - Error message
 * @param {Object} properties - Additional properties to add to the error
 * @returns {Error} Custom error object
 */
export function createCustomError(message, properties = {}) {
  const error = new Error(message);
  
  // Add additional properties
  Object.keys(properties).forEach(key => {
    error[key] = properties[key];
  });
  
  return error;
}

/**
 * Check if an error is a specific type
 * @param {Error} error - The error object
 * @param {string} type - Error type to check
 * @returns {boolean} Whether the error is of the specified type
 */
export function isErrorType(error, type) {
  return categorizeError(error) === type;
}

/**
 * Check if an error is retryable
 * @param {Error} error - The error object
 * @returns {boolean} Whether the error is retryable
 */
export function isRetryableError(error) {
  const errorType = categorizeError(error);
  
  // Network errors, timeouts, and some server errors are retryable
  return (
    errorType === ErrorTypes.NETWORK ||
    errorType === ErrorTypes.TIMEOUT ||
    errorType === ErrorTypes.SERVER
  );
}

/**
 * Get recommended action for an error
 * @param {Error} error - The error object
 * @returns {string} Recommended action
 */
export function getErrorAction(error) {
  const errorType = categorizeError(error);
  
  switch (errorType) {
    case ErrorTypes.AUTHENTICATION:
      return 'Please try logging in again.';
    case ErrorTypes.NETWORK:
      return 'Please check your internet connection and try again.';
    case ErrorTypes.PERMISSION:
      return 'You don\'t have permission to perform this action.';
    case ErrorTypes.VALIDATION:
      return 'Please check your input and try again.';
    case ErrorTypes.NOT_FOUND:
      return 'The requested resource could not be found.';
    case ErrorTypes.TIMEOUT:
      return 'The request timed out. Please try again later.';
    case ErrorTypes.SERVER:
      return 'There was a server error. Please try again later.';
    default:
      return 'Please try again or contact support if the issue persists.';
  }
}

