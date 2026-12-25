/**
 * EKDSend Client
 * Main entry point for the SDK
 */

import { EmailsAPI } from "./resources/emails";
import { SMSAPI } from "./resources/sms";
import { VoiceAPI } from "./resources/voice";
import type { EKDSendConfig } from "./types";
import {
  EKDSendError,
  ValidationError,
  AuthenticationError,
  RateLimitError,
  NotFoundError,
} from "./errors";

const DEFAULT_BASE_URL = "https://es.ekddigital.com/api/v1";
const DEFAULT_TIMEOUT = 30000;
const DEFAULT_MAX_RETRIES = 3;

/** API Error Response structure */
interface ApiErrorResponse {
  error?:
    | string
    | { message?: string; code?: string; details?: Record<string, unknown> };
  code?: string;
}

export class EKDSend {
  private readonly config: Required<EKDSendConfig>;

  /** Email API */
  public readonly emails: EmailsAPI;
  /** SMS API */
  public readonly sms: SMSAPI;
  /** Voice API */
  public readonly calls: VoiceAPI;

  constructor(apiKeyOrConfig: string | EKDSendConfig) {
    const config: EKDSendConfig =
      typeof apiKeyOrConfig === "string"
        ? { apiKey: apiKeyOrConfig }
        : apiKeyOrConfig;

    if (!config.apiKey) {
      throw new Error("API key is required");
    }

    if (
      !config.apiKey.startsWith("ek_live_") &&
      !config.apiKey.startsWith("ek_test_")
    ) {
      throw new Error(
        "Invalid API key format. Must start with 'ek_live_' or 'ek_test_'"
      );
    }

    this.config = {
      apiKey: config.apiKey,
      baseUrl: config.baseUrl || DEFAULT_BASE_URL,
      timeout: config.timeout || DEFAULT_TIMEOUT,
      maxRetries: config.maxRetries || DEFAULT_MAX_RETRIES,
      debug: config.debug || false,
    };

    // Initialize API resources
    this.emails = new EmailsAPI(this);
    this.sms = new SMSAPI(this);
    this.calls = new VoiceAPI(this);
  }

  /**
   * Make an HTTP request to the API
   */
  async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.config.baseUrl}${path}`;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.config.apiKey}`,
      "Content-Type": "application/json",
      "User-Agent": "@ekdsend/node/1.2.0",
    };

    if (this.config.debug) {
      console.log(`[EKDSend] ${method} ${url}`);
      if (body) {
        console.log("[EKDSend] Request body:", JSON.stringify(body, null, 2));
      }
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(
          () => controller.abort(),
          this.config.timeout
        );

        const response = await fetch(url, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const requestId = response.headers.get("x-request-id") || undefined;

        if (!response.ok) {
          const raw = (await response
            .json()
            .catch(() => ({}))) as ApiErrorResponse;
          // The API answers {"error": {...}} or {"error": "text", "code": "..."}
          const errorData = {
            error:
              typeof raw.error === "string"
                ? { message: raw.error, code: raw.code, details: undefined }
                : raw.error,
          };

          if (response.status === 401) {
            throw new AuthenticationError(
              errorData.error?.message || "Invalid API key",
              requestId
            );
          }

          if (response.status === 400) {
            throw new ValidationError(
              errorData.error?.message || "Validation failed",
              errorData.error?.details || {},
              requestId
            );
          }

          if (response.status === 404) {
            throw new NotFoundError(
              errorData.error?.message || "Resource not found",
              errorData.error?.code || "NOT_FOUND",
              requestId
            );
          }

          if (response.status === 429) {
            const retryAfter = parseInt(
              response.headers.get("retry-after") || "60",
              10
            );
            throw new RateLimitError(
              errorData.error?.message || "Rate limit exceeded",
              retryAfter,
              requestId
            );
          }

          throw new EKDSendError(
            errorData.error?.message || "API request failed",
            response.status,
            errorData.error?.code || "UNKNOWN_ERROR",
            requestId
          );
        }

        const data = await response.json();

        if (this.config.debug) {
          console.log("[EKDSend] Response:", JSON.stringify(data, null, 2));
        }

        return data as T;
      } catch (error) {
        lastError = error as Error;

        // Don't retry on validation or auth errors
        if (
          error instanceof ValidationError ||
          error instanceof AuthenticationError ||
          error instanceof NotFoundError
        ) {
          throw error;
        }

        // Retry on rate limit with exponential backoff
        if (error instanceof RateLimitError) {
          if (attempt < this.config.maxRetries) {
            const waitTime = error.retryAfter * 1000;
            if (this.config.debug) {
              console.log(
                `[EKDSend] Rate limited. Waiting ${error.retryAfter}s...`
              );
            }
            await this.sleep(waitTime);
            continue;
          }
          throw error;
        }

        // Retry reads only: a repeated POST could send a message twice
        const transient =
          !(error instanceof EKDSendError) || error.statusCode >= 500;
        if (method === "GET" && transient && attempt < this.config.maxRetries) {
          const waitTime = Math.pow(2, attempt) * 1000;
          if (this.config.debug) {
            console.log(
              `[EKDSend] Request failed. Retrying in ${waitTime / 1000}s...`
            );
          }
          await this.sleep(waitTime);
          continue;
        }

        throw error;
      }
    }

    throw lastError || new Error("Request failed after retries");
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
