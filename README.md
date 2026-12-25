# EKDSend Node.js SDK

![Preview of ekdsend-node](docs/preview.webp)

Official Node.js SDK for the EKDSend API - Email, SMS, and Voice communications.

[![npm version](https://badge.fury.io/js/@ekdsend%2Fnode.svg)](https://www.npmjs.com/package/@ekdsend/node)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Installation

```bash
# npm
npm install @ekdsend/node

# yarn
yarn add @ekdsend/node

# pnpm
pnpm add @ekdsend/node
```

## Quick Start

```typescript
import { EKDSend } from "@ekdsend/node";

const ekdsend = new EKDSend("ek_live_xxxxxxxxxxxxx");

// Send an email
const email = await ekdsend.emails.send({
  from: "hello@yourdomain.com",
  to: "user@example.com",
  subject: "Welcome!",
  html: "<h1>Hello World</h1>",
});

console.log("Email sent:", email.id);
```

## Configuration

```typescript
import { EKDSend } from "@ekdsend/node";

const ekdsend = new EKDSend({
  apiKey: "ek_live_xxxxxxxxxxxxx",
  baseUrl: "https://es.ekddigital.com/api/v1", // Optional
  timeout: 30000, // Optional (ms)
  maxRetries: 3, // Optional
  debug: false, // Optional
});
```

## Email API

The sender must be a plain address (no display name) on a domain you have verified.

### Send Email

```typescript
const email = await ekdsend.emails.send({
  from: "hello@yourdomain.com",
  to: "user@example.com",
  subject: "Order Confirmation",
  html: "<h1>Thank you for your order!</h1>",
  // Optional
  text: "Thank you for your order!",
  cc: "copy@example.com",
  bcc: "blind@example.com",
  replyTo: "support@yourdomain.com",
  attachments: [
    {
      filename: "invoice.pdf",
      content: base64EncodedContent,
      contentType: "application/pdf",
    },
  ],
});
```

### Get and List Emails

```typescript
const one = await ekdsend.emails.get(email.id);
const emails = await ekdsend.emails.list({ page: 1, limit: 50, status: "delivered" });
```

## SMS API

```typescript
const sms = await ekdsend.sms.send({
  to: "+231770000000",
  message: "Your verification code is: 123456",
});

await ekdsend.sms.get(sms.id);
await ekdsend.sms.list({ limit: 25, offset: 0 });
```

Optional on send: `from`, `kind` (`"transactional"` or `"marketing"`), `idempotencyKey`.

## Voice API

```typescript
const call = await ekdsend.calls.create({
  to: "+231770000000",
  message: "Hello! This is a reminder about your appointment.",
});

await ekdsend.calls.get(call.id);
await ekdsend.calls.list({ page: 1, limit: 20 });

// Only works while the call is still queued
await ekdsend.calls.cancel(call.id);
```

Use `audioUrl` to play a file instead of reading text.

Scheduling, tags, custom headers and call recording are not offered by the API.

Sends are never repeated after a timeout or server error, so a message is not sent twice.

## Error Handling

```typescript
import {
  EKDSend,
  ValidationError,
  AuthenticationError,
  RateLimitError,
} from "@ekdsend/node";

try {
  await ekdsend.emails.send({
    from: "hello@yourdomain.com",
    to: "invalid-email",
    subject: "Test",
    html: "<p>Hello</p>",
  });
} catch (error) {
  if (error instanceof ValidationError) {
    console.error("Validation error:", error.message);
    console.error("Field errors:", error.errors);
  } else if (error instanceof AuthenticationError) {
    console.error("Invalid API key");
  } else if (error instanceof RateLimitError) {
    console.error(`Rate limited. Retry after ${error.retryAfter}s`);
  }
}
```

## TypeScript Support

This SDK is written in TypeScript and includes full type definitions.

```typescript
import { SendEmailParams, Email } from "@ekdsend/node";

const params: SendEmailParams = {
  from: "hello@yourdomain.com",
  to: "user@example.com",
  subject: "Hello",
  html: "<p>World</p>",
};

const email: Email = await ekdsend.emails.get("email_123");
```

## Documentation

- [Full API Documentation](https://es.ekddigital.com/docs)
- [Email API Guide](https://es.ekddigital.com/docs/email)
- [SMS API Guide](https://es.ekddigital.com/docs/sms)
- [Voice API Guide](https://es.ekddigital.com/docs/voice)

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- Email: support@ekddigital.com
- Documentation: https://es.ekddigital.com/docs
- Issues: https://github.com/ekddigital/ekdsend-node/issues
