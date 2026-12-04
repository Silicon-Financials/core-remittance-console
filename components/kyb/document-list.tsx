"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { FileTextIcon, UploadIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DOCUMENT_TYPE } from "@/features/kyb/kyb.labels";
import { ACCEPTED_DOCUMENT_TYPES, fileProblem, formatBytes } from "@/features/kyb/kyb.rules";
import type { KybDocument, KybDocumentType, KybUpload } from "@/features/kyb/kyb.types";
import { formatDay } from "@/lib/date";

const TYPES = Object.keys(DOCUMENT_TYPE) as KybDocumentType[];
const FILE_KIND: Record<string, string> = { "application/pdf": "PDF", "image/jpeg": "JPG", "image/png": "PNG" };

interface DocumentRowProps {
  type: KybDocumentType;
  documents: KybDocument[];
  isEditable: boolean;
  /** The type being uploaded right now, if any; one upload runs at a time. */
  uploadingType: KybDocumentType | null;
  onUpload: (upload: KybUpload) => void;
  onRemove: (document: KybDocument) => void;
}

function DocumentRow({ type, documents, isEditable, uploadingType, onUpload, onRemove }: DocumentRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const { label, hint } = DOCUMENT_TYPE[type];

  // Checked here first so a wrong file fails at once; the API checks the type, size and contents again.
  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reason = fileProblem(file);
    setProblem(reason);
    if (reason === null) onUpload({ type, file });
  };

  return (
    <li id={`kyb-doc-${type}`} className="scroll-mt-20 px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[13px] font-medium">{label}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
        {isEditable && (
          <>
            <input ref={inputRef} type="file" accept={ACCEPTED_DOCUMENT_TYPES.join(",")} className="sr-only" aria-label={`Upload ${label}`} onChange={choose} />
            <Button variant="outline" size="sm" disabled={uploadingType !== null} onClick={() => inputRef.current?.click()}>
              <UploadIcon />
              {uploadingType === type && "Uploading…"}
              {uploadingType !== type && (documents.length > 0 ? "Upload another" : "Upload")}
            </Button>
          </>
        )}
      </div>
      {problem && <p className="mt-2 text-xs text-destructive">{problem}</p>}
      {documents.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {documents.map((document) => (
            <li key={document.id} className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2 text-[13px]">
              <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate tabular-nums">
                {FILE_KIND[document.contentType] ?? "File"} · {formatBytes(document.sizeBytes)} · added {formatDay(document.createdAt)}
              </span>
              {document.submittedAt && <span className="text-xs text-muted-foreground">Sent</span>}
              {!document.submittedAt && isEditable && (
                <Button variant="ghost" size="sm" className="h-7 text-muted-foreground" onClick={() => onRemove(document)}>Remove</Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

interface DocumentListProps {
  documents: KybDocument[];
  isEditable: boolean;
  uploadingType: KybDocumentType | null;
  onUpload: (upload: KybUpload) => void;
  onRemove: (document: KybDocument) => void;
}

export function DocumentList({ documents, isEditable, uploadingType, onUpload, onRemove }: DocumentListProps) {
  return (
    <Card className="gap-0 py-0">
      <div className="border-b px-5 py-3.5">
        <h2 className="text-base font-medium">Documents</h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">PDF, JPG or PNG, up to 10 MB each. A clear photo of the whole page is fine.</p>
      </div>
      <ul className="divide-y">
        {TYPES.map((type) => (
          <DocumentRow
            key={type}
            type={type}
            documents={documents.filter((document) => document.type === type)}
            isEditable={isEditable}
            uploadingType={uploadingType}
            onUpload={onUpload}
            onRemove={onRemove}
          />
        ))}
      </ul>
    </Card>
  );
}
