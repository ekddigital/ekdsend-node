/**
 * Type definitions for EKDSend Node.js SDK
 */

/**
 * Configuration options for EKDSend client
 */
export interface EKDSendConfig {
  /** API key (starts with ek_live_ or ek_test_) */
  apiKey: string;
  /** Base URL for API requests (default: https://es.ekddigital.com/api/v1) */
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
  contentType?: string;
}

export type MessageStatus =
  | "queued"
  | "sending"
  | "sent"
  | "delivered"
  | "failed"
  | "bounced";

/**
 * Parameters for sending an email
 */
export interface SendEmailParams {
  /** Sender: a plain address on a verified domain */
  from?: string;
  /** Recipient(s); at most 50 counting cc and bcc */
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  /** Name of a built-in template to use instead of html/text */
  template?: string;
  templateData?: Record<string, unknown>;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
  attachments?: Attachment[];
}

export interface SendEmailResponse {
  id: string;
  status: "queued";
  createdAt: string;
}

export interface Email {
  id: string;
  from: string;
  to: string[];
  subject: string;
  status: MessageStatus;
  html?: string;
  text?: string;
  error?: string;
  createdAt: string;
  sentAt?: string;
  deliveredAt?: string;
  bouncedAt?: string;
}

export interface EmailList {
  data: Email[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ListEmailsParams {
  page?: number;
  limit?: number;
  status?: MessageStatus;
  from?: string;
  to?: string;
  search?: string;
}

/**
 * Parameters for sending an SMS
 */
export interface SendSMSParams {
  /** Recipient phone number (E.164 format) */
  to: string;
  message: string;
  /** Sender ID or number you own */
  from?: string;
  kind?: "transactional" | "marketing";
  /** Stops a repeat of the same send */
  idempotencyKey?: string;
}

export interface SendSMSResponse {
  id: string;
  status: MessageStatus;
  segments: number;
}

export interface SMS {
  id: string;
  from?: string;
  to: string;
  message: string;
  status: MessageStatus;
  segments: number;
  error?: string;
  createdAt: string;
  sentAt?: string;
  deliveredAt?: string;
}

export interface SMSList {
  data: SMS[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface ListSMSParams {
  limit?: number;
  offset?: number;
  status?: MessageStatus;
  direction?: "inbound" | "outbound";
  search?: string;
}

/**
 * Parameters for placing a voice call. Give message or audioUrl.
 */
export interface CreateCallParams {
  /** Recipient phone number (E.164 format) */
  to: string;
  /** Caller ID you own */
  from?: string;
  /** Text read out to the person */
  message?: string;
  /** Audio file to play instead of message */
  audioUrl?: string;
}

export interface CreateCallResponse {
  id: string;
  status: string;
  to: string;
  createdAt: string;
}

export interface Call {
  id: string;
  from?: string;
  to: string;
  status: MessageStatus;
  direction: "inbound" | "outbound";
  duration?: number | null;
  startedAt?: string | null;
  endedAt?: string | null;
  createdAt: string;
}

export interface CallList {
  data: Call[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ListCallsParams {
  page?: number;
  limit?: number;
  status?: MessageStatus;
  direction?: "inbound" | "outbound";
  start?: string;
  end?: string;
}
