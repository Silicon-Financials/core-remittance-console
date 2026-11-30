import type { IconComponent } from "@/components/icons/icon";
import {
  CashPickupIcon, CustomersIcon, KycReviewIcon, LedgerIcon, LiquidityIcon, OverviewIcon, ReconciliationIcon,
  SettlementIcon, TransfersIcon,
} from "@/components/icons/operations-icons";
import {
  AuditLogIcon, BranchesIcon, BureausIcon, CorridorsIcon, CurrencyLimitsIcon, InvitationsIcon, PartnerConnectionsIcon,
  PricingIcon, StaffIcon, VerificationIcon,
} from "@/components/icons/settings-icons";
import type { TenantRole, Workspace } from "./shell.types";

export interface NavItem {
  title: string;
  icon: IconComponent;
  /** Absent until the screen is built. */
  href?: string;
  /** Mirrors the route's requireTenantMember gate; absent means every role. */
  roles?: TenantRole[];
}

export interface NavSection {
  label?: string;
  items: NavItem[];
  startsClosed?: boolean;
}

const BUREAU_SECTIONS: NavSection[] = [
  { items: [{ title: "Overview", icon: OverviewIcon, href: "/overview" }] },
  {
    label: "Operations",
    items: [
      { title: "Transfers", icon: TransfersIcon, href: "/transfers" },
      { title: "Cash Pickup", icon: CashPickupIcon, href: "/cash-pickup", roles: ["ADMIN", "OPERATIONS", "FINANCE"] },
    ],
  },
  {
    label: "Customers",
    items: [
      { title: "Customers", icon: CustomersIcon, href: "/customers", roles: ["COMPLIANCE", "ADMIN"] },
      { title: "KYC Review", icon: KycReviewIcon, href: "/kyc-review", roles: ["ADMIN", "COMPLIANCE"] },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "Ledger", icon: LedgerIcon, href: "/ledger", roles: ["ADMIN", "FINANCE"] },
      { title: "Liquidity", icon: LiquidityIcon, href: "/liquidity", roles: ["ADMIN", "FINANCE", "OPERATIONS"] },
      { title: "Settlement", icon: SettlementIcon, href: "/settlement", roles: ["ADMIN", "FINANCE", "OPERATIONS"] },
      { title: "Reconciliation", icon: ReconciliationIcon, href: "/reconciliation", roles: ["ADMIN", "FINANCE", "OPERATIONS"] },
    ],
  },
  {
    label: "Settings",
    startsClosed: true,
    items: [
      { title: "Corridors", icon: CorridorsIcon, href: "/corridors", roles: ["ADMIN", "FINANCE"] },
      { title: "Pricing", icon: PricingIcon, href: "/pricing", roles: ["ADMIN", "FINANCE"] },
      { title: "Currency Limits", icon: CurrencyLimitsIcon, href: "/currency-limits", roles: ["ADMIN", "FINANCE"] },
      { title: "Partners", icon: PartnerConnectionsIcon, href: "/partners", roles: ["ADMIN"] },
      { title: "Branches", icon: BranchesIcon, href: "/branches", roles: ["ADMIN", "OPERATIONS", "FINANCE"] },
      { title: "Staff", icon: StaffIcon, href: "/staff", roles: ["ADMIN"] },
      { title: "Invitations", icon: InvitationsIcon, roles: ["ADMIN"] },
      { title: "Business Verification", icon: VerificationIcon, roles: ["ADMIN"] },
      { title: "Audit Log", icon: AuditLogIcon, roles: ["ADMIN", "COMPLIANCE"] },
    ],
  },
];

const PLATFORM_SECTIONS: NavSection[] = [
  {
    items: [
      { title: "Bureaus", icon: BureausIcon, href: "/platform/bureaus" },
      { title: "KYB Review", icon: VerificationIcon },
      { title: "Audit Log", icon: AuditLogIcon },
    ],
  },
];

export const navSectionsFor = (workspace: Workspace, role: TenantRole): NavSection[] => {
  if (workspace === "platform") return PLATFORM_SECTIONS;

  return BUREAU_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((section) => section.items.length > 0);
};
