// Base service class with common functionality
// Reduces duplication across services

import { serviceWrapper, createSuccessResponse, createErrorResponse, transformSnapshot } from '@shared/utils/firestoreHelpers';
import { handleServiceError } from '@shared/utils/errorHandler';

export class BaseService {
  /**
   * Wraps service method with error handling
   */
  async execute(fn) {
    return serviceWrapper(fn);
  }

  /**
   * Creates success response
   */
  success(data = null, message = null) {
    return createSuccessResponse(data, message);
  }

  /**
   * Creates error response
   */
  error(error, defaultMessage = 'An error occurred') {
    return handleServiceError(error, defaultMessage);
  }

  /**
   * Transforms snapshot
   */
  transform(snapshot) {
    return transformSnapshot(snapshot);
  }
}

