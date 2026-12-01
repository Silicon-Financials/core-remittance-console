import { ACTOR_TYPE, AUDIT_ACTION, FIELD_LABEL, VALUE_LABEL } from "./audit.labels";
import type { AuditArea, AuditEvent } from "./audit.types";

/** The event in plain words; an action the labels don't know yet still reads, spelled out from its name. */
export const describeAction = (action: string): { label: string; area: AuditArea; isSensitive: boolean } => {
  const known = AUDIT_ACTION[action];
  if (known) return { label: known.label, area: known.area, isSensitive: known.isSensitive === true };
  const spelled = action.replace(/[._]/g, " ");
  return { label: spelled.charAt(0).toUpperCase() + spelled.slice(1), area: "SETTINGS", isSensitive: false };
};

export const actorLabel = (event: AuditEvent) => event.actorName ?? ACTOR_TYPE[event.actorType];

export const fieldLabel = (field: string) => {
  const known = FIELD_LABEL[field];
  if (known) return known;
  const spelled = field.replace(/([A-Z])/g, " $1").toLowerCase();
  return spelled.charAt(0).toUpperCase() + spelled.slice(1);
};

export const formatValue = (value: string | number | boolean | null | undefined) => {
  if (value === null || value === undefined) return "—";
  if (value === true) return "Yes";
  if (value === false) return "No";
  return VALUE_LABEL[String(value)] ?? String(value);
};

/** The browser's version, from the token after its name, e.g. "Chrome/131.0.6778" to "131". */
const majorVersion = (userAgent: string, token: string) => {
  const match = new RegExp(`${token}/(\\d+)`).exec(userAgent);
  if (!match) return "";
  return ` ${match[1]}`;
};

/**
 * The device and browser from a stored user-agent string. Order matters: Edge and Opera also say
 * Chrome, and Chrome also says Safari, so the more specific names are checked first.
 */
export const describeUserAgent = (userAgent: string) => {
  let device = "Unknown device";
  if (/iPhone/.test(userAgent)) device = "iPhone";
  else if (/iPad/.test(userAgent)) device = "iPad";
  else if (/Android/.test(userAgent)) device = "Android phone";
  else if (/Windows/.test(userAgent)) device = "Windows computer";
  else if (/Macintosh|Mac OS X/.test(userAgent)) device = "Mac";
  else if (/Linux/.test(userAgent)) device = "Linux computer";

  let browser = "Unknown browser";
  if (/Edg\//.test(userAgent)) browser = `Edge${majorVersion(userAgent, "Edg")}`;
  else if (/OPR\//.test(userAgent)) browser = `Opera${majorVersion(userAgent, "OPR")}`;
  else if (/Firefox\//.test(userAgent)) browser = `Firefox${majorVersion(userAgent, "Firefox")}`;
  else if (/Chrome\//.test(userAgent)) browser = `Chrome${majorVersion(userAgent, "Chrome")}`;
  else if (/Safari\//.test(userAgent)) browser = `Safari${majorVersion(userAgent, "Version")}`;

  return { device, browser };
};

/** One row per field that appears on either side of the snapshot. */
export const changedFields = (event: AuditEvent) => {
  const before = event.changes?.before ?? {};
  const after = event.changes?.after ?? {};
  const fields = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  return fields.map((field) => ({ field, before: before[field], after: after[field] }));
};
