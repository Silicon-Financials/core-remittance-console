import { PageHeader } from "@/components/page-header";
import { SAMPLE_CUSTOMER_SUMMARY } from "@/features/customer/customer.sample";
import { CustomerList } from "./customer-list";
import { CustomerStats } from "./customer-stats";
import { KycBreakdown } from "./kyc-breakdown";
import { NationalityBreakdown } from "./nationality-breakdown";

export function CustomersView() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Customers" description="Everyone who sends through this bureau, and where each stands." />
      <CustomerStats summary={SAMPLE_CUSTOMER_SUMMARY} />
      <div className="grid gap-4 @4xl/shell:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <KycBreakdown summary={SAMPLE_CUSTOMER_SUMMARY} />
        <NationalityBreakdown summary={SAMPLE_CUSTOMER_SUMMARY} />
      </div>
      <CustomerList />
    </div>
  );
}
