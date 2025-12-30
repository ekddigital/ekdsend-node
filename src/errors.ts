/**
 * Custom error classes for EKDSend SDK
 */

/**
 * Base error class for all EKDSend errors
 */
export class EKDSendError extends Error {
  /** HTTP status code */
  public readonly statusCode: number;
  /** Error code from API */
  public readonly code: string;
  /** Request ID for debugging */
  public readonly requestId?: string;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    requestId?: string
  ) {
    super(message);
    this.name = "EKDSendError";
    this.statusCode = statusCode;
    this.code = code;
    this.requestId = requestId;
    Object.setPrototypeOf(this, EKDSendError.prototype);
  }
}

/**
 * Thrown when request validation fails (400)
 */
export class ValidationError extends EKDSendError {
  /** Field-level errors */
  public readonly errors: Record<string, unknown>;

  constructor(
    message: string,
    errors: Record<string, unknown> = {},
    requestId?: string
  ) {
    super(message, 400, "VALIDATION_ERROR", requestId);
    this.name = "ValidationError";
    this.errors = errors;
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Thrown when authentication fails (401)
 */
export class AuthenticationError extends EKDSendError {
  constructor(message: string = "Invalid API key", requestId?: string) {
    super(message, 401, "AUTHENTICATION_ERROR", requestId);
    this.name = "AuthenticationError";
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Thrown when rate limit is exceeded (429)
 */
export class RateLimitError extends EKDSendError {
  /** Seconds to wait before retrying */
  public readonly retryAfter: number;

  constructor(
    message: string = "Rate limit exceeded",
    retryAfter: number = 60,
    requestId?: string
  ) {
    super(message, 429, "RATE_LIMIT_EXCEEDED", requestId);
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

/**
 * Thrown when resource is not found (404)
 */
export class NotFoundError extends EKDSendError {
  constructor(
    message: string = "Resource not found",
    code: string = "NOT_FOUND",
    requestId?: string
  ) {
    super(message, 404, code, requestId);
    this.name = "NotFoundError";
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}
