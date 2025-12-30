/**
 * Voice API Resource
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
   * Create a voice call
   *
   * @example
   * ```typescript
   * const call = await ekdsend.calls.create({
   *   from: '+1234567890',
   *   to: '+0987654321',
   *   tts: {
   *     text: 'Hello! This is a reminder about your appointment.',
   *     voice: 'en-US-Standard-A',
   *   },
   * });
   * console.log('Call initiated:', call.id);
   * ```
   */
  async create(params: CreateCallParams): Promise<CreateCallResponse> {
    return this.client.request<CreateCallResponse>("POST", "/calls", params);
  }

  /**
   * Get a call by ID
   *
   * @example
   * ```typescript
   * const call = await ekdsend.calls.get('call_123abc');
   * console.log('Call status:', call.status);
   * ```
   */
  async get(id: string): Promise<Call> {
    return this.client.request<Call>("GET", `/calls/${id}`);
  }

  /**
   * List calls with optional filters
   *
   * @example
   * ```typescript
   * const calls = await ekdsend.calls.list({ limit: 50, status: 'completed' });
   * console.log('Total calls:', calls.total);
   * ```
   */
  async list(params: ListCallsParams = {}): Promise<CallList> {
    const path = buildPath("/calls", {
      limit: params.limit,
      offset: params.offset,
      status: params.status,
      from: params.from,
      to: params.to,
    });

    return this.client.request<CallList>("GET", path);
  }

  /**
   * End an active call
   *
   * @example
   * ```typescript
   * await ekdsend.calls.hangup('call_123abc');
   * ```
   */
  async hangup(id: string): Promise<void> {
    await this.client.request<void>("POST", `/calls/${id}/hangup`);
  }

  /**
   * Get call recording URL
   *
   * @example
   * ```typescript
   * const call = await ekdsend.calls.get('call_123abc');
   * if (call.recordingUrl) {
   *   console.log('Recording:', call.recordingUrl);
   * }
   * ```
   */
  async getRecording(id: string): Promise<{ url: string }> {
    return this.client.request<{ url: string }>(
      "GET",
      `/calls/${id}/recording`
    );
  }
}
