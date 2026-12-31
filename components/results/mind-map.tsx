"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, GitBranch, Loader2 } from "lucide-react";

interface MindMapProps {
  sessionId?: string;
  contentHash?: string;
  text: string;
}

export function MindMap({ sessionId, contentHash, text }: MindMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mermaid, setMermaid] = useState<string | null>(null);
  const [svg, setSvg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/mindmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, contentHash, text }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error?.message || "Mind map failed");
      setMermaid(data.data.mermaid);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mind map generation failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!mermaid) return;
    let cancelled = false;
    (async () => {
      try {
        const mermaidLib = (await import("mermaid")).default;
        mermaidLib.initialize({
          startOnLoad: false,
          theme: "dark",
          themeVariables: {
            background: "#09090b",
            primaryColor: "#facc15",
            primaryTextColor: "#fafafa",
            primaryBorderColor: "#27272a",
            lineColor: "#71717a",
            secondaryColor: "#18181b",
            tertiaryColor: "#09090b",
          },
        });
        const id = `mm-${Date.now()}`;
        const { svg: rendered } = await mermaidLib.render(id, mermaid);
        if (!cancelled) setSvg(rendered);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Render failed");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mermaid]);

  const download = () => {
    if (!svg) return;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mindmap.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <span className="w-8 h-8 rounded-sm bg-purple-500 border border-border flex items-center justify-center shadow-brutal-sm">
            <GitBranch className="w-4 h-4 text-white" strokeWidth={2.5} />
          </span>
          Mind Map
        </CardTitle>
        <div className="flex gap-2">
          {!svg && (
            <Button size="sm" onClick={generate} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate"}
            </Button>
          )}
          {svg && (
            <Button size="sm" variant="outline" onClick={download} className="gap-1.5">
              <Download className="w-4 h-4" />
              SVG
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {error && <p className="text-sm text-destructive font-mono">{error}</p>}
        {svg ? (
          <div
            ref={containerRef}
            className="overflow-auto bg-black rounded-sm border border-border p-4"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        ) : (
          !loading && (
            <p className="text-sm text-muted-foreground font-mono">
              {`// Click "Generate" to render a Claude-drafted mind map of the material.`}
            </p>
          )
        )}
      </CardContent>
    </Card>
  );
}
