/**
 * Emails API Resource
 * Sending goes to POST /send; reading goes to GET /messages.
 */

import type { EKDSend } from "../client";
import type {
  SendEmailParams,
  SendEmailResponse,
  Email,
  EmailList,
  ListEmailsParams,
  MessageStatus,
} from "../types";
import { toArray, buildPath } from "../utils";

interface ApiMessage {
  id: string;
  status: string;
  from: string;
  to: string[];
  subject: string;
  htmlBody?: string;
  textBody?: string;
  error?: string;
  timestamps?: Record<string, string | undefined>;
  createdAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  bouncedAt?: string;
}

function toEmail(m: ApiMessage): Email {
  return {
    id: m.id,
    from: m.from,
    to: m.to,
    subject: m.subject,
    status: m.status.toLowerCase() as MessageStatus,
    html: m.htmlBody,
    text: m.textBody,
    error: m.error,
    createdAt: (m.timestamps?.created ?? m.createdAt) as string,
    sentAt: m.timestamps?.sent ?? m.sentAt,
    deliveredAt: m.timestamps?.delivered ?? m.deliveredAt,
    bouncedAt: m.timestamps?.bounced ?? m.bouncedAt,
  };
}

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
    // Plain JavaScript callers may still pass this; sending now would be wrong
    if ("scheduledAt" in params) {
      throw new Error("Scheduled sending is not supported by the API");
    }

    const sent = await this.client.request<{
      messageId: string;
      queuedAt: string;
    }>("POST", "/send", {
      type: "email",
      from: params.from,
      to: toArray(params.to),
      subject: params.subject,
      html: params.html,
      // The server requires html or body; text alone is sent as the body
      body: !params.html && !params.template ? params.text : undefined,
      text: params.text,
      cc: toArray(params.cc),
      bcc: toArray(params.bcc),
      replyTo: params.replyTo,
      attachments: params.attachments,
      template: params.template,
      templateData: params.templateData,
    });

    return { id: sent.messageId, status: "queued", createdAt: sent.queuedAt };
  }

  /** Get an email by ID */
  async get(id: string): Promise<Email> {
    const res = await this.client.request<{ data: ApiMessage }>(
      "GET",
      `/messages/${id}`
    );
    return toEmail(res.data);
  }

  /** List emails with optional filters */
  async list(params: ListEmailsParams = {}): Promise<EmailList> {
    const path = buildPath("/messages", { channel: "email", ...params });
    const res = await this.client.request<{
      data: {
        messages: ApiMessage[];
        pagination: Omit<EmailList, "data">;
      };
    }>("GET", path);
    const { page, limit, total, hasMore } = res.data.pagination;
    return {
      data: res.data.messages.map(toEmail),
      page,
      limit,
      total,
      hasMore,
    };
  }
}
