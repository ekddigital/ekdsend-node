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
} from "../types";
import { buildPath } from "../utils";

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
   *   from: '+1234567890',
   *   to: '+0987654321',
   *   message: 'Your verification code is: 123456',
   * });
   * console.log('SMS sent:', sms.id);
   * ```
   */
  async send(params: SendSMSParams): Promise<SendSMSResponse> {
    const body = {
      ...params,
      scheduledAt:
        params.scheduledAt instanceof Date
          ? params.scheduledAt.toISOString()
          : params.scheduledAt,
    };

    return this.client.request<SendSMSResponse>("POST", "/sms", body);
  }

  /**
   * Get an SMS message by ID
   *
   * @example
   * ```typescript
   * const sms = await ekdsend.sms.get('sms_123abc');
   * console.log('SMS status:', sms.status);
   * ```
   */
  async get(id: string): Promise<SMS> {
    return this.client.request<SMS>("GET", `/sms/${id}`);
  }

  /**
   * List SMS messages with optional filters
   *
   * @example
   * ```typescript
   * const messages = await ekdsend.sms.list({ limit: 50, status: 'delivered' });
   * console.log('Total delivered:', messages.total);
   * ```
   */
  async list(params: ListSMSParams = {}): Promise<SMSList> {
    const path = buildPath("/sms", {
      limit: params.limit,
      offset: params.offset,
      status: params.status,
      from: params.from,
      to: params.to,
    });

    return this.client.request<SMSList>("GET", path);
  }

  /**
   * Cancel a scheduled SMS
   *
   * @example
   * ```typescript
   * await ekdsend.sms.cancel('sms_123abc');
   * ```
   */
  async cancel(id: string): Promise<void> {
    await this.client.request<void>("DELETE", `/sms/${id}`);
  }
}
