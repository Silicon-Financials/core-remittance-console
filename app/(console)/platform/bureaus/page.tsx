import { BureausIcon } from "@/components/icons/settings-icons";
import { PanelEmpty } from "@/components/panel-empty";
import { PageHeader } from "@/components/page-header";
import { PanelCard } from "@/components/panel-card";

export default function BureausPage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Bureaus" description="Every bureau on the platform, with its verification and live status." />
      <PanelCard title="All bureaus" icon={BureausIcon}>
        <PanelEmpty title="No bureaus yet" detail="Bureaus appear here once they are provisioned." />
      </PanelCard>
    </div>
  );
}
