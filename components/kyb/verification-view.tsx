"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { VerificationIcon } from "@/components/icons/settings-icons";
import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { REMOVE_DOCUMENT, SUBMIT_KYB } from "@/features/kyb/kyb.actions";
import { DOCUMENT_TYPE, KYB_STATUS } from "@/features/kyb/kyb.labels";
import { isEditable } from "@/features/kyb/kyb.rules";
import { SAMPLE_KYB_STATES } from "@/features/kyb/kyb.sample";
import type { KybDocument, KybStatus } from "@/features/kyb/kyb.types";
import { toast } from "@/lib/toast";
import { BusinessDetails } from "./business-details";
import { DocumentList } from "./document-list";
import { ProgressPanel } from "./progress-panel";
import { StatusBanner } from "./status-banner";

// Sample-only switcher so every review state can be checked; delete with the sample data.
const PREVIEW_STATES = (Object.keys(KYB_STATUS) as KybStatus[]).map((status) => ({ value: status, label: KYB_STATUS[status].label }));

export function VerificationView() {
  const [preview, setPreview] = useState<KybStatus>("NOT_STARTED");
  const [isSubmitting, setSubmitting] = useState(false);
  const [toRemove, setToRemove] = useState<KybDocument | null>(null);
  const file = SAMPLE_KYB_STATES[preview];
  const canEdit = isEditable(file.status);

  const sampleOnly = () => {
    toast("Sample data: nothing was sent");
    setSubmitting(false);
    setToRemove(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Business Verification" description="The details and documents Gomindz checks before your bureau can take real transfers." />
        <div className="no-scrollbar -mx-4 flex max-w-[calc(100%+2rem)] items-center gap-2 overflow-x-auto px-4 text-xs text-muted-foreground sm:mx-0 sm:px-0">
          Sample
          <Segmented label="Preview a review state" value={preview} options={PREVIEW_STATES} onChange={setPreview} />
        </div>
      </div>
      <StatusBanner file={file} onContact={() => toast("Sample data: this would start a message to Gomindz support")} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <BusinessDetails key={preview} details={file} isEditable={canEdit} onSave={sampleOnly} />
          <DocumentList documents={file.documents} isEditable={canEdit} onUpload={sampleOnly} onRemove={setToRemove} />
        </div>
        <ProgressPanel file={file} onSubmit={() => setSubmitting(true)} />
      </div>
      {isSubmitting && <ConfirmDialog {...SUBMIT_KYB} icon={VerificationIcon} summary="7 of 7 items ready" onConfirm={sampleOnly} onClose={() => setSubmitting(false)} />}
      {toRemove && (
        <ConfirmDialog {...REMOVE_DOCUMENT} icon={VerificationIcon} summary={DOCUMENT_TYPE[toRemove.type].label} onConfirm={sampleOnly} onClose={() => setToRemove(null)} />
      )}
    </div>
  );
}
