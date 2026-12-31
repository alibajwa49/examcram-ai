"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe, ExternalLink, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ScrapedQuestion } from "@/types";

interface ScrapedSectionProps {
  questions: ScrapedQuestion[];
  isLoading: boolean;
  isPaidUser?: boolean;
}

export function ScrapedSection({ questions, isLoading, isPaidUser = true }: ScrapedSectionProps) {
  if (!isPaidUser) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Lock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Found Online</h3>
          <p className="text-gray-500 mb-6">
            Real past exam questions from university databases and study communities.
          </p>
          <Button variant="gradient">Upgrade to Access</Button>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Loader2 className="w-8 h-8 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Searching for real past exam questions...</p>
        </CardContent>
      </Card>
    );
  }

  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Results Found</h3>
          <p className="text-gray-500">
            We couldn&apos;t find matching past exam questions online for this topic.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Found Online ({questions.length})</h3>
        <Badge variant="info">Real Past Questions</Badge>
      </div>

      {questions.map((q, i) => (
        <Card key={i}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <Badge variant="outline" className="text-xs">
                {q.type}
              </Badge>
              {q.source_url && (
                <a
                  href={q.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-purple-600 hover:text-purple-700 flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Source
                </a>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{q.text}</p>
            <p className="text-xs text-gray-400 mt-3">
              Source: {q.source_name}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
