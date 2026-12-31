"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Download,
  Image as ImageIcon,
  Link as LinkIcon,
  Check,
  Lock,
  Loader2,
} from "lucide-react";
import { exportAsPDF, exportAsImage } from "@/lib/export/exporters";
import type { ExamBreakdown } from "@/types";

interface ExportToolbarProps {
  breakdown: ExamBreakdown;
  captureTargetId?: string;
  sessionId?: string;
  plan?: string;
}

export function ExportToolbar({
  breakdown,
  captureTargetId,
  sessionId,
  plan = "free",
}: ExportToolbarProps) {
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [imgBusy, setImgBusy] = useState(false);
  const [linkBusy, setLinkBusy] = useState(false);

  // The Student plan isn't on sale yet, so locked buttons are switched off
  // rather than sending people to a checkout that doesn't work.
  const canExportPdf = plan !== "free";
  const canShare = plan !== "free";

  const handlePdf = async () => {
    if (!canExportPdf) return;
    setPdfBusy(true);
    try {
      await exportAsPDF(breakdown);
    } finally {
      setPdfBusy(false);
    }
  };

  const handleImage = async () => {
    const el = captureTargetId ? document.getElementById(captureTargetId) : null;
    if (!el) return;
    setImgBusy(true);
    try {
      await exportAsImage(el);
    } finally {
      setImgBusy(false);
    }
  };

  const handleLink = async () => {
    if (!sessionId || !canShare) return;
    setLinkBusy(true);
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (data?.data?.url) {
        await navigator.clipboard.writeText(data.data.url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // ignore
    } finally {
      setLinkBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Button
        size="sm"
        variant="outline"
        onClick={handleImage}
        disabled={!captureTargetId || imgBusy}
        className="gap-1.5"
      >
        {imgBusy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <ImageIcon className="w-4 h-4" />
        )}
        Image
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={handlePdf}
        disabled={!canExportPdf || pdfBusy}
        className="gap-1.5"
      >
        {pdfBusy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : canExportPdf ? (
          <Download className="w-4 h-4" />
        ) : (
          <Lock className="w-4 h-4" />
        )}
        {canExportPdf ? "PDF" : "PDF (coming soon)"}
      </Button>
      <Button
        size="sm"
        variant={canShare ? "gradient" : "outline"}
        onClick={handleLink}
        disabled={!canShare || !sessionId || linkBusy}
        className="gap-1.5"
        title={canShare ? "Copy a shareable link" : undefined}
      >
        {linkBusy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : copied ? (
          <Check className="w-4 h-4" />
        ) : canShare ? (
          <LinkIcon className="w-4 h-4" />
        ) : (
          <Lock className="w-4 h-4" />
        )}
        {!canShare ? "Share (coming soon)" : copied ? "Copied" : "Share"}
      </Button>
    </div>
  );
}
