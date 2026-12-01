import type { PartnerConnection, PartnerRole } from "./partner.types";

// Stand-in until the partners slice is wired; delete with it. Ids match the corridor routes' partners.
const base = {
  accountRef: null,
  status: "ACTIVE" as const,
  payoutPrefunded: false,
  settlementCycleDays: null,
  hasCredentials: true,
  hasWebhookSecret: true,
  needsCredentials: true,
  needsWebhookSecret: true,
  webhookUrl: null,
  lastIssue: null,
  createdAt: "2026-03-02T10:00:00.000Z",
  updatedAt: "2026-11-20T10:00:00.000Z",
};

/** Providers the server has an adapter for. Not served by the API yet; see the wiring notes. */
export const SAMPLE_PROVIDERS: { key: string; name: string; does: string; role: PartnerRole; needsWebhookSecret: boolean }[] = [
  { key: "modempay", name: "ModemPay", does: "Pays out to mobile wallets", role: "PAYS_OUT", needsWebhookSecret: true },
  { key: "trustbank", name: "Trust Bank", does: "Pays out to bank accounts", role: "PAYS_OUT", needsWebhookSecret: false },
  { key: "northbridge", name: "Northbridge Pay", does: "Collects bank transfers in the UK and US", role: "COLLECTS", needsWebhookSecret: true },
  { key: "eurolink", name: "EuroLink Collect", does: "Collects bank transfers in the EU", role: "COLLECTS", needsWebhookSecret: true },
  { key: "nordpay", name: "Nordpay", does: "Collects bank transfers in the Nordics", role: "COLLECTS", needsWebhookSecret: true },
];

export const SAMPLE_PARTNERS: PartnerConnection[] = [
  { ...base, id: "conn-northbridge", providerKey: "northbridge", managedBy: "PLATFORM", label: "Northbridge Pay", accountRef: "NB-118204", settlementCycleDays: 2, roles: ["COLLECTS"], webhookUrl: "https://api.gomindz.com/webhooks/northbridge/conn-northbridge" },
  { ...base, id: "conn-eurolink", providerKey: "eurolink", managedBy: "PLATFORM", label: "EuroLink Collect", accountRef: "EL-55021", settlementCycleDays: 3, roles: ["COLLECTS"], webhookUrl: "https://api.gomindz.com/webhooks/eurolink/conn-eurolink" },
  { ...base, id: "conn-nordpay", providerKey: "nordpay", managedBy: "PLATFORM", label: "Nordpay", hasCredentials: false, hasWebhookSecret: false, status: "DISABLED", roles: ["COLLECTS"], webhookUrl: "https://api.gomindz.com/webhooks/nordpay/conn-nordpay" },
  { ...base, id: "conn-modempay", providerKey: "modempay", managedBy: "TENANT", label: "ModemPay", accountRef: "mp_acc_7731", payoutPrefunded: true, roles: ["PAYS_OUT"], webhookUrl: "https://api.gomindz.com/webhooks/modempay/conn-modempay" },
  {
    ...base,
    id: "conn-trust",
    providerKey: "trustbank",
    managedBy: "TENANT",
    label: "Trust Bank",
    accountRef: "TBL-0042-7710",
    settlementCycleDays: 1,
    needsWebhookSecret: false,
    roles: ["PAYS_OUT"],
    lastIssue: {
      summary: "Some payouts failed today",
      code: "TB-403 account_not_permitted",
      detail: "The bank refused 3 payout requests: this account is not allowed to send to other banks. The requests were not paid; the transfers are held for a retry.",
      at: "2026-11-30T09:42:00.000Z",
    },
  },
  { ...base, id: "conn-kairo", providerKey: "kairo", managedBy: "TENANT", label: "Kairo Wallet", accountRef: "KW-20931", status: "DISABLED", settlementCycleDays: 1, roles: ["PAYS_OUT"], webhookUrl: "https://api.gomindz.com/webhooks/kairo/conn-kairo" },
  { ...base, id: "conn-sahel", providerKey: "sahelmobile", managedBy: "TENANT", label: "Sahel Mobile", accountRef: "SM-6610", status: "DISABLED", roles: ["PAYS_OUT"], webhookUrl: "https://api.gomindz.com/webhooks/sahelmobile/conn-sahel" },
];
