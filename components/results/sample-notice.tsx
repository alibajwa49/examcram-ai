import { FlaskConical } from "lucide-react";

/** Shown above canned demo content, so nobody mistakes it for their own guide. */
export function SampleNotice() {
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-left"
    >
      <FlaskConical className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" aria-hidden />
      <div>
        <p className="text-sm font-semibold text-amber-200">
          Sample only: not built from your upload
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          ExamCram is in demo mode, so everyone sees this same example. Its content, scores
          and page numbers have nothing to do with your file. Don&apos;t study from it.
        </p>
      </div>
    </div>
  );
}
