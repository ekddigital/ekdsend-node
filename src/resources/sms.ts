/**
 * SMS API Resource
 */

import type { EKDSend } from "../client";
import type {
  SendSMSParams,
  SendSMSResponse,
  SMS,
  SMSList,
  ListSMSParams,
  MessageStatus,
} from "../types";
import { buildPath } from "../utils";

interface ApiSms {
  id: string;
  status: string;
  from?: string;
  to: string | string[];
  message: string;
  segments: number;
  error?: string;
  timestamps?: Record<string, string | undefined>;
  createdAt?: string;
  sentAt?: string;
  deliveredAt?: string;
}

function toSms(m: ApiSms): SMS {
  return {
    id: m.id,
    status: m.status.toLowerCase() as MessageStatus,
    from: m.from,
    to: Array.isArray(m.to) ? m.to[0] : m.to,
    message: m.message,
    segments: m.segments,
    error: m.error,
    createdAt: (m.timestamps?.created ?? m.createdAt) as string,
    sentAt: m.timestamps?.sent ?? m.sentAt,
    deliveredAt: m.timestamps?.delivered ?? m.deliveredAt,
  };
}

export class SMSAPI {
  private readonly client: EKDSend;

  constructor(client: EKDSend) {
    this.client = client;
  }

  /**
   * Send an SMS message
   *
   * @example
   * ```typescript
   * const sms = await ekdsend.sms.send({
   *   to: '+231770000000',
   *   message: 'Your verification code is: 123456',
   * });
   * console.log('SMS sent:', sms.id);
   * ```
   */
  async send(params: SendSMSParams): Promise<SendSMSResponse> {
    if ("scheduledAt" in params) {
      throw new Error("Scheduled sending is not supported by the API");
    }

    const res = await this.client.request<{
      data: { messageId: string; status: string; segments: number };
    }>("POST", "/sms", params);

    return {
      id: res.data.messageId,
      status: res.data.status.toLowerCase() as MessageStatus,
      segments: res.data.segments,
    };
  }

  /** Get an SMS message by ID */
  async get(id: string): Promise<SMS> {
    const res = await this.client.request<{ data: ApiSms }>(
      "GET",
      `/sms/${id}`
    );
    return toSms(res.data);
  }

  /** List SMS messages with optional filters */
  async list(params: ListSMSParams = {}): Promise<SMSList> {
    const path = buildPath("/sms", { ...params });
    const res = await this.client.request<{
      data: { messages: ApiSms[]; pagination: Omit<SMSList, "data"> };
    }>("GET", path);
    return { data: res.data.messages.map(toSms), ...res.data.pagination };
  }
}
