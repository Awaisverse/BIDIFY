// Centralized error handling
// Reduces duplication in error handling across services

/**
 * Standard error handler for services
 */
export const handleServiceError = (error, defaultMessage = 'An error occurred') => {
  console.error('Service error:', error);
  
  // Extract meaningful error message
  let errorMessage = defaultMessage;
  
  if (error?.message) {
    errorMessage = error.message;
  } else if (typeof error === 'string') {
    errorMessage = error;
  }

  // Map common Firebase errors to user-friendly messages
  const errorMap = {
    'auth/user-not-found': 'User not found',
    'auth/wrong-password': 'Incorrect password',
    'auth/email-already-in-use': 'Email already registered',
    'auth/weak-password': 'Password is too weak',
    'permission-denied': 'Permission denied',
    'not-found': 'Resource not found',
  };

  for (const [key, message] of Object.entries(errorMap)) {
    if (errorMessage.includes(key)) {
      return { success: false, error: message };
    }
  }

  return { success: false, error: errorMessage };
};

/**
 * Validates required fields
 */
export const validateRequired = (data, requiredFields) => {
  const missing = requiredFields.filter(field => !data[field]);
  if (missing.length > 0) {
    return {
      valid: false,
      error: `Missing required fields: ${missing.join(', ')}`,
    };
  }
  return { valid: true };
};

