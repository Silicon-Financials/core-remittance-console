/** One named credential, e.g. apiKey. Each provider's adapter checks its own shape on the server. */
export interface CredentialField {
  name: string;
  value: string;
}

// Same bounds as the API's setSecretsSchema.
export const MIN_WEBHOOK_SECRET = 16;
const MAX_WEBHOOK_SECRET = 512;

interface SecretsDraft {
  credentials: CredentialField[];
  webhookSecret: string;
  needsWebhookSecret: boolean;
}

/** Why the secrets can't be saved yet; null when ready. Empty rows are ignored, so replacing only the webhook secret works. */
export const secretsProblem = ({ credentials, webhookSecret, needsWebhookSecret }: SecretsDraft): string | null => {
  const filled = credentials.filter((field) => field.name.trim() !== "" || field.value !== "");
  const hasWebhook = needsWebhookSecret && webhookSecret !== "";
  if (filled.length === 0 && !hasWebhook) return "Add at least one credential or the webhook secret.";

  const names = filled.map((field) => field.name.trim());
  if (names.some((name) => name === "")) return "Give every credential a name, e.g. apiKey.";
  if (filled.some((field) => field.value === "")) return "Every named credential needs a value.";
  if (new Set(names).size !== names.length) return "Each credential name can appear only once.";

  if (hasWebhook && webhookSecret.length < MIN_WEBHOOK_SECRET) return `The webhook secret needs at least ${MIN_WEBHOOK_SECRET} characters.`;
  if (hasWebhook && webhookSecret.length > MAX_WEBHOOK_SECRET) return "The webhook secret is too long.";
  return null;
};

/** 32 random bytes as base64url: a strong secret to paste into the provider's dashboard. */
export const generateWebhookSecret = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
