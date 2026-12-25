// fetch is replaced in every test: nothing leaves the machine.
import { afterEach, describe, expect, it, vi } from "vitest";
import { EKDSend, ValidationError } from "../src";

function mockFetch(status: number, body: unknown) {
  const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

const sent = (fetch: ReturnType<typeof mockFetch>) => {
  const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
  return { url, method: init.method, body: JSON.parse(String(init.body ?? "null")) };
};

const client = () => new EKDSend("ek_test_abc");

afterEach(() => vi.unstubAllGlobals());

describe("EKDSend", () => {
  it("sends email through POST /send", async () => {
    const fetch = mockFetch(202, { messageId: "m1", queuedAt: "now" });
    const email = await client().emails.send({
      from: "a@example.com",
      to: "b@example.com",
      subject: "Hi",
      html: "<p>x</p>",
      replyTo: "c@example.com",
    });
    expect(sent(fetch)).toEqual({
      url: "https://es.ekddigital.com/api/v1/send",
      method: "POST",
      body: {
        type: "email",
        from: "a@example.com",
        to: ["b@example.com"],
        subject: "Hi",
        html: "<p>x</p>",
        replyTo: "c@example.com",
      },
    });
    expect(email).toEqual({ id: "m1", status: "queued", createdAt: "now" });
  });

  it("sends a text-only email as the body", async () => {
    const fetch = mockFetch(202, { messageId: "m1" });
    await client().emails.send({ to: "b@example.com", subject: "Hi", text: "x" });
    expect(sent(fetch).body.body).toBe("x");
  });

  it("reads an email from /messages", async () => {
    const fetch = mockFetch(200, {
      data: { id: "m1", status: "SENT", to: [], timestamps: { created: "t" } },
    });
    const email = await client().emails.get("m1");
    expect(sent(fetch).url).toMatch(/\/api\/v1\/messages\/m1$/);
    expect(email.status).toBe("sent");
  });

  it("uses the SMS and call routes", async () => {
    let fetch = mockFetch(200, { data: { messageId: "s1", status: "QUEUED", segments: 1 } });
    expect((await client().sms.send({ to: "+231770000000", message: "hi" })).id).toBe("s1");
    expect(sent(fetch).url).toMatch(/\/api\/v1\/sms$/);

    fetch = mockFetch(201, { id: "c1" });
    await client().calls.create({ to: "+231770000000", message: "hi" });
    expect(sent(fetch).url).toMatch(/\/api\/v1\/calls$/);
  });

  it.each([
    { error: { message: "Bad sender" } },
    { success: false, error: "Bad sender" },
  ])("reads both error shapes", async (body) => {
    mockFetch(400, body);
    const send = client().sms.send({ to: "+231770000000", message: "hi" });
    await expect(send).rejects.toThrow(ValidationError);
    await expect(send).rejects.toThrow("Bad sender");
  });

  it("does not repeat a failed send", async () => {
    const fetch = mockFetch(503, {});
    await expect(
      client().emails.send({ to: "b@example.com", subject: "Hi", text: "x" })
    ).rejects.toThrow();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
