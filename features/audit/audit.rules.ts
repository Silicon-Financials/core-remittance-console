import { ACTOR_TYPE, AUDIT_ACTION, FIELD_LABEL, VALUE_LABEL } from "./audit.labels";
import type { AuditArea, AuditEvent } from "./audit.types";

/** The event in plain words; an action the labels don't know yet still reads, spelled out from its name. */
export const describeAction = (action: string): { label: string; area: AuditArea; isSensitive: boolean } => {
  const known = AUDIT_ACTION[action];
  if (known) return { label: known.label, area: known.area, isSensitive: known.isSensitive === true };
  const spelled = action.replace(/[._]/g, " ");
  return { label: spelled.charAt(0).toUpperCase() + spelled.slice(1), area: "SETTINGS", isSensitive: false };
};

/** As describeAction, for a whole event: one action name covers customer and bureau documents alike. */
export const describeEvent = (event: AuditEvent) => {
  const described = describeAction(event.action);
  if (event.action === "document.viewed" && event.resourceType === "tenant_document") {
    return { ...described, label: "Opened a bureau’s document", area: "VERIFICATION" as const };
  }
  return described;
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

/** One row per field that appears on either side of the snapshot. */
export const changedFields = (event: AuditEvent) => {
  const before = event.changes?.before ?? {};
  const after = event.changes?.after ?? {};
  const fields = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  return fields.map((field) => ({ field, before: before[field], after: after[field] }));
};

/** The action names an area chip and the sensitive toggle allow together; null when neither is on. */
export const actionsMatching = (area: AuditArea | null, isSensitiveOnly: boolean): string[] | null => {
  if (area === null && !isSensitiveOnly) return null;
  const names: string[] = [];
  for (const [action, known] of Object.entries(AUDIT_ACTION)) {
    if (area !== null && known.area !== area) continue;
    if (isSensitiveOnly && known.isSensitive !== true) continue;
    names.push(action);
  }
  return names;
};
