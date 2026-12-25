/**
 * Voice API Resource
 * Calls live at /calls; cancelling a queued call is DELETE /voice/{id}.
 */

import type { EKDSend } from "../client";
import type {
  CreateCallParams,
  CreateCallResponse,
  Call,
  CallList,
  ListCallsParams,
} from "../types";
import { buildPath } from "../utils";

export class VoiceAPI {
  private readonly client: EKDSend;

  constructor(client: EKDSend) {
    this.client = client;
  }

  /**
   * Place a voice call
   *
   * @example
   * ```typescript
   * const call = await ekdsend.calls.create({
   *   to: '+231770000000',
   *   message: 'Hello! This is a reminder about your appointment.',
   * });
   * console.log('Call queued:', call.id);
   * ```
   */
  async create(params: CreateCallParams): Promise<CreateCallResponse> {
    if (!params.message && !params.audioUrl) {
      throw new Error("Either message or audioUrl is required");
    }
    return this.client.request<CreateCallResponse>("POST", "/calls", params);
  }

  /** Get a call by ID */
  async get(id: string): Promise<Call> {
    return this.client.request<Call>("GET", `/calls/${id}`);
  }

  /** List calls with optional filters */
  async list(params: ListCallsParams = {}): Promise<CallList> {
    const path = buildPath("/calls", { ...params });
    const res = await this.client.request<{
      data: Call[];
      pagination: { page: number; limit: number; total: number; pages: number };
    }>("GET", path);
    const { page, limit, total, pages } = res.pagination;
    return { data: res.data, page, limit, total, hasMore: page < pages };
  }

  /** Cancel a call that has not been dialled yet */
  async cancel(id: string): Promise<void> {
    await this.client.request<unknown>("DELETE", `/voice/${id}`);
  }
}
