import { ImapFlow } from "imapflow";

export const hasMailboxCredentials = Boolean(
  process.env.GMAIL_USERNAME && process.env.GMAIL_PASSWORD,
);

function createClient() {
  return new ImapFlow({
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    auth: {
      user: process.env.GMAIL_USERNAME,
      pass: (process.env.GMAIL_PASSWORD ?? "").replace(/\s+/g, ""),
    },
    logger: false,
  });
}

export async function getInboxUidNext() {
  const client = createClient();
  await client.connect();
  try {
    const status = await client.status("INBOX", { uidNext: true });
    return status.uidNext;
  } finally {
    await client.logout();
  }
}

function extractCode(raw) {
  const text = raw.replace(/=\r?\n/g, "").replace(/=3D/g, "=");
  const nearCode = text.match(/(?:code|verify|sign in)[^0-9]{0,40}(\d{6})/i);
  if (nearCode) return nearCode[1];
  const anySix = text.match(/\b(\d{6})\b/);
  return anySix?.[1] ?? null;
}

async function findNewCode(sinceUid, sinceDate) {
  const client = createClient();
  await client.connect();
  const lock = await client.getMailboxLock("INBOX");
  try {
    for await (const message of client.fetch(
      { uid: `${sinceUid}:*` },
      { uid: true, envelope: true, source: true, internalDate: true },
    )) {
      if (sinceDate && message.internalDate && message.internalDate < sinceDate) continue;
      const subject = message.envelope?.subject ?? "";
      const from = (message.envelope?.from ?? [])
        .map((sender) => sender.address ?? "")
        .join(",");
      if (!/shopify/i.test(from)) continue;
      if (!/code|verif|sign in|log in|login/i.test(subject)) continue;
      const code = extractCode(message.source?.toString("utf8") ?? "");
      if (code) return code;
    }
    return null;
  } finally {
    lock.release();
    await client.logout();
  }
}

export async function waitForVerificationCode({
  sinceUid,
  sinceDate,
  timeout = 180_000,
  interval = 5_000,
} = {}) {
  const deadline = Date.now() + timeout;
  let lastError;
  while (Date.now() < deadline) {
    try {
      const code = await findNewCode(sinceUid, sinceDate);
      if (code) return code;
      lastError = undefined;
    } catch (error) {
      // Transient network/DNS failures shouldn't abort the wait.
      lastError = error;
    }
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
  throw new Error(
    `No Shopify verification code arrived within ${timeout}ms` +
      (lastError ? ` (last error: ${lastError.message})` : ""),
  );
}
