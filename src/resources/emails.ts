/**
 * Emails API Resource
 */

import type { EKDSend } from "../client";
import type {
  SendEmailParams,
  SendEmailResponse,
  Email,
  EmailList,
  ListEmailsParams,
} from "../types";
import { toArray, buildPath } from "../utils";

export class EmailsAPI {
  private readonly client: EKDSend;

  constructor(client: EKDSend) {
    this.client = client;
  }

  /**
   * Send an email
   *
   * @example
   * ```typescript
   * const email = await ekdsend.emails.send({
   *   from: 'hello@yourdomain.com',
   *   to: 'user@example.com',
   *   subject: 'Welcome!',
   *   html: '<h1>Hello World</h1>',
   * });
   * console.log('Email sent:', email.id);
   * ```
   */
  async send(params: SendEmailParams): Promise<SendEmailResponse> {
    const body = {
      ...params,
      to: toArray(params.to),
      cc: toArray(params.cc),
      bcc: toArray(params.bcc),
      scheduledAt:
        params.scheduledAt instanceof Date
          ? params.scheduledAt.toISOString()
          : params.scheduledAt,
    };

    return this.client.request<SendEmailResponse>("POST", "/emails", body);
  }

  /**
   * Get an email by ID
   *
   * @example
   * ```typescript
   * const email = await ekdsend.emails.get('email_123abc');
   * console.log('Email status:', email.status);
   * ```
   */
  async get(id: string): Promise<Email> {
    return this.client.request<Email>("GET", `/emails/${id}`);
  }

  /**
   * List emails with optional filters
   *
   * @example
   * ```typescript
   * const emails = await ekdsend.emails.list({ limit: 50, status: 'delivered' });
   * console.log('Total delivered:', emails.total);
   * ```
   */
  async list(params: ListEmailsParams = {}): Promise<EmailList> {
    const path = buildPath("/emails", {
      limit: params.limit,
      offset: params.offset,
      status: params.status,
      from: params.from,
      to: params.to,
    });

    return this.client.request<EmailList>("GET", path);
  }

  /**
   * Cancel a scheduled email
   *
   * @example
   * ```typescript
   * await ekdsend.emails.cancel('email_123abc');
   * ```
   */
  async cancel(id: string): Promise<void> {
    await this.client.request<void>("DELETE", `/emails/${id}`);
  }
}
