"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { VerificationIcon } from "@/components/icons/settings-icons";
import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { REMOVE_DOCUMENT, SUBMIT_KYB } from "@/features/kyb/kyb.actions";
import { useKyb, useRemoveKybDocument, useSaveKybDetails, useSubmitKyb, useUploadKybDocument } from "@/features/kyb/kyb.hooks";
import { DOCUMENT_TYPE } from "@/features/kyb/kyb.labels";
import { isEditable } from "@/features/kyb/kyb.rules";
import type { KybDocument } from "@/features/kyb/kyb.types";
import { BusinessDetails } from "./business-details";
import { DocumentList } from "./document-list";
import { ProgressPanel } from "./progress-panel";
import { StatusBanner } from "./status-banner";

export function VerificationView() {
  const [isConfirmingSubmit, setConfirmingSubmit] = useState(false);
  const [toRemove, setToRemove] = useState<KybDocument | null>(null);
  const kyb = useKyb();
  const saveDetails = useSaveKybDetails();
  const uploadDocument = useUploadKybDocument();
  const removeDocument = useRemoveKybDocument();
  const submitKyb = useSubmitKyb();
  const file = kyb.data;

  const submit = () => {
    submitKyb.mutate();
    setConfirmingSubmit(false);
  };

  const remove = () => {
    if (toRemove) removeDocument.mutate(toRemove.id);
    setToRemove(null);
  };

  const uploadingType = uploadDocument.isPending ? uploadDocument.variables.type : null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Business Verification" description="The details and documents Gomindz checks before your bureau can take real transfers." />
      {!file && (
        <Card className="gap-0 py-0">
          <ListStatus isPending={kyb.isPending} isError={kyb.isError} what="your verification file" onRetry={() => kyb.refetch()} />
        </Card>
      )}
      {file && (
        <>
          <StatusBanner file={file} />
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="flex min-w-0 flex-col gap-4">
              <BusinessDetails details={file} isEditable={isEditable(file.status)} isSaving={saveDetails.isPending} onSave={saveDetails.mutate} />
              <DocumentList
                documents={file.documents}
                isEditable={isEditable(file.status)}
                uploadingType={uploadingType}
                onUpload={uploadDocument.mutate}
                onRemove={setToRemove}
              />
            </div>
            <ProgressPanel file={file} isSubmitting={submitKyb.isPending} onSubmit={() => setConfirmingSubmit(true)} />
          </div>
        </>
      )}
      {isConfirmingSubmit && (
        <ConfirmDialog {...SUBMIT_KYB} icon={VerificationIcon} summary="Every item is ready" onConfirm={submit} onClose={() => setConfirmingSubmit(false)} />
      )}
      {toRemove && (
        <ConfirmDialog {...REMOVE_DOCUMENT} icon={VerificationIcon} summary={DOCUMENT_TYPE[toRemove.type].label} onConfirm={remove} onClose={() => setToRemove(null)} />
      )}
    </div>
  );
}
