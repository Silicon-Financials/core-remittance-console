import type { TransferStatus } from "@/features/transfer/transfer.types";

export type OverviewRange = "24h" | "7d" | "30d";

export interface TransferPoint {
  at: string;
  /** Paid out in this interval, in the bureau's payout currency. */
  volume: number;
  previousVolume: number;
  funded: number;
  paid: number;
}

export interface OverviewMetric {
  label: string;
  value: string;
  change: string;
  detail: string;
  direction: "up" | "down";
  isGood: boolean;
}

export interface CorridorSummary {
  code: string;
  name: string;
  country: string;
  transfers: number;
  changePercent: number;
}

export interface RecentTransfer {
  reference: string;
  customer: string;
  email: string;
  status: TransferStatus;
  createdAt: string;
  amount: string;
  currency: string;
}

export interface OverviewException {
  tag: string;
  href?: string;
  text: string;
  age: string;
}
