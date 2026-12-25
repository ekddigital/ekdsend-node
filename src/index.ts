/**
 * EKDSend Node.js SDK
 * Official SDK for EKDSend API - Email, SMS, and Voice communications
 *
 * @packageDocumentation
 */

export { EKDSend } from "./client";
export { EmailsAPI } from "./resources/emails";
export { SMSAPI } from "./resources/sms";
export { VoiceAPI } from "./resources/voice";

// Types
export type {
  EKDSendConfig,
  SendEmailParams,
  SendEmailResponse,
  Email,
  EmailList,
  SendSMSParams,
  SendSMSResponse,
  SMS,
  SMSList,
  CreateCallParams,
  CreateCallResponse,
  Call,
  CallList,
  ListEmailsParams,
  ListSMSParams,
  ListCallsParams,
  MessageStatus,
  Attachment,
} from "./types";

// Errors
export {
  EKDSendError,
  ValidationError,
  AuthenticationError,
  RateLimitError,
  NotFoundError,
} from "./errors";

// Utilities (for advanced usage)
export {
  buildQueryString,
  buildPath,
  toArray,
  serializeDates,
  exponentialBackoff,
} from "./utils";
