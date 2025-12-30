/**
 * Type definitions for EKDSend Node.js SDK
 */

/**
 * Configuration options for EKDSend client
 */
export interface EKDSendConfig {
  /** API key (starts with ek_live_ or ek_test_) */
  apiKey: string;
  /** Base URL for API requests (default: https://es.ekddigital.com/v1) */
  baseUrl?: string;
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
  /** Maximum number of retries for failed requests (default: 3) */
  maxRetries?: number;
  /** Enable debug logging (default: false) */
  debug?: boolean;
}

/**
 * Email Attachment
 */
export interface Attachment {
  /** Filename for the attachment */
  filename: string;
  /** Base64-encoded content */
  content: string;
  /** MIME type (e.g., 'application/pdf') */
  type: string;
}

/**
 * Parameters for sending an email
 */
export interface SendEmailParams {
  /** Sender email address */
  from: string;
  /** Recipient email address */
  to: string | string[];
  /** Email subject line */
  subject: string;
  /** HTML content of the email */
  html?: string;
  /** Plain text content of the email */
  text?: string;
  /** Template ID to use instead of html/text */
  templateId?: string;
  /** Data to populate template variables */
  templateData?: Record<string, unknown>;
  /** CC recipients */
  cc?: string | string[];
  /** BCC recipients */
  bcc?: string | string[];
  /** Reply-To address */
  replyTo?: string;
  /** File attachments */
  attachments?: Attachment[];
  /** Custom headers */
  headers?: Record<string, string>;
  /** Schedule email for later (ISO 8601 timestamp) */
  scheduledAt?: string | Date;
  /** Custom tags for tracking */
  tags?: string[];
}

/**
 * Response from sending an email
 */
export interface SendEmailResponse {
  /** Unique email ID */
  id: string;
  /** Current status */
  status: "queued" | "sending" | "sent" | "delivered" | "failed";
  /** Timestamp when email was accepted */
  createdAt: string;
}

/**
 * Email object
 */
export interface Email {
  id: string;
  from: string;
  to: string[];
  subject: string;
  status: "queued" | "sending" | "sent" | "delivered" | "failed" | "bounced";
  createdAt: string;
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  clickedAt?: string;
  bouncedAt?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Paginated list of emails
 */
export interface EmailList {
  data: Email[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/**
 * Parameters for sending an SMS
 */
export interface SendSMSParams {
  /** Sender phone number (E.164 format) */
  from: string;
  /** Recipient phone number (E.164 format) */
  to: string;
  /** Message content */
  message: string;
  /** Schedule SMS for later (ISO 8601 timestamp) */
  scheduledAt?: string | Date;
  /** Webhook URL for delivery status updates */
  webhookUrl?: string;
  /** Custom metadata */
  metadata?: Record<string, string>;
}

/**
 * Response from sending an SMS
 */
export interface SendSMSResponse {
  /** Unique SMS ID */
  id: string;
  /** Current status */
  status: "queued" | "sending" | "sent" | "delivered" | "failed";
  /** Number of message segments */
  segments: number;
  /** Timestamp when SMS was accepted */
  createdAt: string;
}

/**
 * SMS object
 */
export interface SMS {
  id: string;
  from: string;
  to: string;
  message: string;
  status: "queued" | "sending" | "sent" | "delivered" | "failed";
  segments: number;
  createdAt: string;
  sentAt?: string;
  deliveredAt?: string;
  metadata?: Record<string, string>;
}

/**
 * Paginated list of SMS messages
 */
export interface SMSList {
  data: SMS[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/**
 * Text-to-speech parameters
 */
export interface TTSParams {
  /** Text to convert to speech */
  text: string;
  /** Voice ID (e.g., 'en-US-Standard-A') */
  voice?: string;
  /** Speech speed (0.5 to 2.0, default: 1.0) */
  speed?: number;
}

/**
 * Parameters for creating a voice call
 */
export interface CreateCallParams {
  /** Caller phone number (E.164 format) */
  from: string;
  /** Recipient phone number (E.164 format) */
  to: string;
  /** Text-to-speech content */
  tts?: TTSParams;
  /** URL to audio file to play */
  audioUrl?: string;
  /** Whether to record the call */
  record?: boolean;
  /** Maximum call duration in seconds */
  maxDuration?: number;
  /** Webhook URL for call status updates */
  webhookUrl?: string;
}

/**
 * Response from creating a call
 */
export interface CreateCallResponse {
  /** Unique call ID */
  id: string;
  /** Current status */
  status: "queued" | "ringing" | "in-progress" | "completed" | "failed";
  /** Timestamp when call was initiated */
  createdAt: string;
}

/**
 * Call object
 */
export interface Call {
  id: string;
  from: string;
  to: string;
  status:
    | "queued"
    | "ringing"
    | "in-progress"
    | "completed"
    | "failed"
    | "no-answer"
    | "busy";
  duration?: number;
  recordingUrl?: string;
  createdAt: string;
  answeredAt?: string;
  endedAt?: string;
}

/**
 * Paginated list of calls
 */
export interface CallList {
  data: Call[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  limit?: number;
  offset?: number;
}

/**
 * List emails parameters
 */
export interface ListEmailsParams extends PaginationParams {
  status?: Email["status"];
  from?: string;
  to?: string;
}

/**
 * List SMS parameters
 */
export interface ListSMSParams extends PaginationParams {
  status?: SMS["status"];
  from?: string;
  to?: string;
}

/**
 * List calls parameters
 */
export interface ListCallsParams extends PaginationParams {
  status?: Call["status"];
  from?: string;
  to?: string;
}
