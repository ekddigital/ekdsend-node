/**
 * Utility functions for EKDSend SDK
 * Following DRY principle - centralized helper functions
 */

/**
 * Build a query string from parameters object
 * Filters out undefined/null values and handles array conversion
 *
 * @param params - Object containing query parameters
 * @returns Query string (without leading ?)
 */
export function buildQueryString(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  }

  return query.toString();
}

/**
 * Build a full path with query string
 *
 * @param basePath - The API endpoint path
 * @param params - Query parameters
 * @returns Full path with query string if params exist
 */
export function buildPath(
  basePath: string,
  params?: Record<string, string | number | boolean | undefined | null>
): string {
  if (!params) return basePath;

  const queryString = buildQueryString(params);
  return queryString ? `${basePath}?${queryString}` : basePath;
}

/**
 * Normalize a value to an array
 * Useful for fields that accept both single values and arrays (e.g., email recipients)
 *
 * @param value - Single value or array
 * @returns Array of values
 */
export function toArray<T>(value: T | T[] | undefined): T[] | undefined {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value : [value];
}

/**
 * Convert Date objects to ISO strings in an object
 * Recursively processes nested objects
 *
 * @param obj - Object potentially containing Date values
 * @returns Object with Dates converted to ISO strings
 */
export function serializeDates<T extends Record<string, unknown>>(obj: T): T {
  const result = { ...obj } as Record<string, unknown>;

  for (const [key, value] of Object.entries(result)) {
    if (value instanceof Date) {
      result[key] = value.toISOString();
    } else if (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value)
    ) {
      result[key] = serializeDates(value as Record<string, unknown>);
    }
  }

  return result as T;
}

/**
 * Sleep for a specified number of milliseconds
 * Useful for retry logic
 *
 * @param ms - Milliseconds to sleep
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calculate exponential backoff delay
 *
 * @param attempt - Current attempt number (0-based)
 * @param baseDelay - Base delay in milliseconds (default: 1000)
 * @param maxDelay - Maximum delay in milliseconds (default: 30000)
 * @returns Delay in milliseconds
 */
export function exponentialBackoff(
  attempt: number,
  baseDelay = 1000,
  maxDelay = 30000
): number {
  const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
  // Add jitter (±10%)
  const jitter = delay * 0.1 * (Math.random() * 2 - 1);
  return Math.floor(delay + jitter);
}
