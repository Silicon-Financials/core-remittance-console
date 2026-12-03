import type { IconComponent } from "@/components/icons/icon";
import {
  AnalyticsIcon, CashPickupIcon, CustomersIcon, KycReviewIcon, LedgerIcon, LiquidityIcon, OverviewIcon, ReconciliationIcon,
  SettlementIcon, TransfersIcon,
} from "@/components/icons/operations-icons";
import {
  AuditLogIcon, BranchesIcon, BureausIcon, CorridorsIcon, CurrencyLimitsIcon, PartnerConnectionsIcon,
  PricingIcon, StaffIcon, VerificationIcon,
} from "@/components/icons/settings-icons";
import type { TenantRole, Workspace } from "./shell.types";

export interface NavItem {
  title: string;
  icon: IconComponent;
  /** Absent until the screen is built. */
  href?: string;
  /** Who sees and may open the page; absent means every role. Never wider than the route's requireTenantMember gate. */
  roles?: TenantRole[];
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

const BUREAU_SECTIONS: NavSection[] = [
  {
    items: [
      { title: "Overview", icon: OverviewIcon, href: "/overview" },
      // Revenue and margins: the people who run the business and keep its books.
      { title: "Analytics", icon: AnalyticsIcon, href: "/analytics", roles: ["ADMIN", "FINANCE"] },
    ],
  },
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
      { title: "Liquidity", icon: LiquidityIcon, href: "/liquidity", roles: ["ADMIN", "FINANCE"] },
      { title: "Settlement", icon: SettlementIcon, href: "/settlement", roles: ["ADMIN", "FINANCE"] },
      { title: "Reconciliation", icon: ReconciliationIcon, href: "/reconciliation", roles: ["ADMIN", "FINANCE", "OPERATIONS"] },
    ],
  },
  {
    label: "Settings",
    items: [
      { title: "Corridors", icon: CorridorsIcon, href: "/corridors", roles: ["ADMIN", "FINANCE"] },
      { title: "Pricing", icon: PricingIcon, href: "/pricing", roles: ["ADMIN", "FINANCE"] },
      { title: "Currency Limits", icon: CurrencyLimitsIcon, href: "/currency-limits", roles: ["ADMIN", "FINANCE"] },
      { title: "Partners", icon: PartnerConnectionsIcon, href: "/partners", roles: ["ADMIN"] },
      { title: "Branches", icon: BranchesIcon, href: "/branches", roles: ["ADMIN", "FINANCE"] },
      { title: "Staff", icon: StaffIcon, href: "/staff", roles: ["ADMIN"] },
      { title: "Business Verification", icon: VerificationIcon, href: "/verification", roles: ["ADMIN"] },
      { title: "Audit Log", icon: AuditLogIcon, href: "/audit-log", roles: ["ADMIN", "COMPLIANCE"] },
    ],
  },
];

const PLATFORM_SECTIONS: NavSection[] = [
  {
    items: [
      { title: "Bureaus", icon: BureausIcon, href: "/platform/bureaus" },
      { title: "KYB Review", icon: VerificationIcon, href: "/platform/kyb-review" },
      { title: "Audit Log", icon: AuditLogIcon, href: "/platform/audit-log" },
    ],
  },
];

// A null role is someone with no bureau; they have no bureau pages.
export const navSectionsFor = (workspace: Workspace, role: TenantRole | null): NavSection[] => {
  if (workspace === "platform") return PLATFORM_SECTIONS;
  if (role === null) return [];

  return BUREAU_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((section) => section.items.length > 0);
};

const BUREAU_HOME = "/overview";
const PLATFORM_HOME = "/platform/bureaus";
// Reached from the identity menu, not the nav; open to anyone with console access.
const SHARED_PATHS = ["/account"];

interface ConsoleAccess {
  isPlatformAdmin: boolean;
  /** Role in the active bureau; null when the user belongs to none. */
  role: TenantRole | null;
}

/** Where to send someone who may not open `pathname`; null when they may. Expects some console access. */
export const redirectFor = (pathname: string, { isPlatformAdmin, role }: ConsoleAccess): string | null => {
  // A record's own page (/platform/bureaus/:id) is covered by its list's nav item.
  const isWithin = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  if (SHARED_PATHS.some(isWithin)) return null;

  let home = BUREAU_HOME;
  if (role === null) home = PLATFORM_HOME;

  let workspace: Workspace = "bureau";
  if (isWithin("/platform")) workspace = "platform";

  // Platform access and bureau roles never stand in for each other.
  if (workspace === "platform" && !isPlatformAdmin) return home;
  if (workspace === "bureau" && role === null) return home;

  const items = navSectionsFor(workspace, role).flatMap((section) => section.items);
  const isAllowed = items.some((item) => item.href !== undefined && isWithin(item.href));
  if (isAllowed) return null;

  if (workspace === "platform") return PLATFORM_HOME;
  return BUREAU_HOME;
};
