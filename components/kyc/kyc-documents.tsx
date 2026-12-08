"use client";

import { EyeIcon } from "lucide-react";

import { CertificateIcon, IdCardIcon, SelfieIcon } from "@/components/icons/detail-icons";
import type { IconComponent } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { DOCUMENT_TYPE } from "@/features/kyc/kyc.labels";
import { useDocumentLink } from "@/features/kyc/kyc.hooks";
import type { DocumentType, KycDocument } from "@/features/kyc/kyc.types";

const DOCUMENT_ICON: Record<DocumentType, IconComponent> = {
  NATIONAL_ID: IdCardIcon,
  PASSPORT: IdCardIcon,
  DRIVERS_LICENCE: IdCardIcon,
  TIN_CERTIFICATE: CertificateIcon,
  SELFIE: SelfieIcon,
};

const formatSize = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

export function KycDocuments({ customerId, documents }: { customerId: string; documents: KycDocument[] }) {
  const documentLink = useDocumentLink();

  // The tab opens on the click itself, or the browser blocks it as a popup; the link arrives after.
  // Opening a document is audited by the API before the signed link exists.
  const openDocument = (documentId: string) => {
    const tab = window.open("about:blank", "_blank");
    documentLink.mutate(
      { customerId, documentId },
      {
        onSuccess: ({ url }) => {
          if (!tab) return;
          tab.opener = null;
          tab.location.replace(url);
        },
        onError: () => tab?.close(),
        // The link leaves the mutation's state as soon as it is used.
        onSettled: () => documentLink.reset(),
      },
    );
  };

  return (
    <section>
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-medium">Documents</h3>
        <p className="text-xs text-muted-foreground">Every view is recorded in the audit log</p>
      </div>
      <ul className="mt-3 grid gap-3 @lg/file:grid-cols-3">
        {documents.map((document) => {
          const Icon = DOCUMENT_ICON[document.type];
          return (
            <li key={document.id} className="overflow-hidden rounded-xl border">
              <div className="flex h-28 items-center justify-center bg-muted/50 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[10px_10px]">
                <span className="flex size-12 items-center justify-center rounded-xl border bg-card text-primary shadow-sm">
                  <Icon className="size-6" />
                </span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[13px] font-medium">{DOCUMENT_TYPE[document.type]}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {document.contentType === "application/pdf" ? "PDF" : "Image"} · {formatSize(document.sizeBytes)}
                  </p>
                </div>
                <Button variant="ghost" size="icon-sm" aria-label={`View ${DOCUMENT_TYPE[document.type]}`} disabled={documentLink.isPending} onClick={() => openDocument(document.id)}>
                  <EyeIcon />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
