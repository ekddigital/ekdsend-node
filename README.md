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
  baseUrl: "https://es.ekddigital.com/v1", // Optional
  timeout: 30000, // Optional (ms)
  maxRetries: 3, // Optional
  debug: false, // Optional
});
```

## Email API

### Send Email

```typescript
const email = await ekdsend.emails.send({
  from: "hello@yourdomain.com",
  to: "user@example.com",
  subject: "Order Confirmation",
  html: "<h1>Thank you for your order!</h1>",
  // Optional
  cc: "copy@example.com",
  bcc: "blind@example.com",
  replyTo: "support@yourdomain.com",
  attachments: [
    {
      filename: "invoice.pdf",
      content: base64EncodedContent,
      type: "application/pdf",
    },
  ],
});
```

### Send with Template

```typescript
const email = await ekdsend.emails.send({
  from: "hello@yourdomain.com",
  to: "user@example.com",
  subject: "Order Confirmation",
  templateId: "order_confirmation",
  templateData: {
    customer_name: "John Doe",
    order_id: "ORD-12345",
  },
});
```

### List Emails

```typescript
const emails = await ekdsend.emails.list({
  limit: 50,
  status: "delivered",
});

console.log("Total:", emails.total);
for (const email of emails.data) {
  console.log(email.id, email.status);
}
```

## SMS API

### Send SMS

```typescript
const sms = await ekdsend.sms.send({
  from: "+1234567890",
  to: "+0987654321",
  message: "Your verification code is: 123456",
});

console.log("SMS sent:", sms.id);
```

### Schedule SMS

```typescript
const sms = await ekdsend.sms.send({
  from: "+1234567890",
  to: "+0987654321",
  message: "Reminder: Your appointment is tomorrow at 10 AM",
  scheduledAt: new Date("2024-01-15T09:00:00Z"),
});
```

## Voice API

### Make a Call with TTS

```typescript
const call = await ekdsend.calls.create({
  from: "+1234567890",
  to: "+0987654321",
  tts: {
    text: "Hello! This is a reminder about your appointment.",
    voice: "en-US-Standard-A",
  },
  record: true,
});

console.log("Call initiated:", call.id);
```

### Get Call Recording

```typescript
const call = await ekdsend.calls.get("call_123abc");
if (call.recordingUrl) {
  console.log("Recording URL:", call.recordingUrl);
}
```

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
