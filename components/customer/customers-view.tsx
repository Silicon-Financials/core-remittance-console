import { PageHeader } from "@/components/page-header";
import { CustomerList } from "./customer-list";

export function CustomersView() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Customers" description="Everyone who sends through this bureau, and where each stands." />
      <CustomerList />
    </div>
  );
}
