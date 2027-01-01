import { ACTIVITY_STATUS_LABELS, CONTENT_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ActivityStatus, ContentStatus } from "@/types/content";

const BASE =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none";

const CONTENT_TONES: Record<ContentStatus, string> = {
  draft: "border-line bg-mist text-muted",
  pending_review: "border-warning/30 bg-warning-soft text-warning",
  published: "border-success/30 bg-success-soft text-success",
  archived: "border-danger/25 bg-danger-soft text-danger",
};

const ACTIVITY_TONES: Record<ActivityStatus, string> = {
  planned: "border-gold/70 bg-gold-soft text-ink",
  ongoing: "border-info/30 bg-info-soft text-info",
  completed: "border-success/30 bg-success-soft text-success",
  cancelled: "border-danger/25 bg-danger-soft text-danger",
};

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  return <span className={cn(BASE, CONTENT_TONES[status])}>{CONTENT_STATUS_LABELS[status]}</span>;
}

export function ActivityStatusBadge({ status }: { status: ActivityStatus }) {
  return <span className={cn(BASE, ACTIVITY_TONES[status])}>{ACTIVITY_STATUS_LABELS[status]}</span>;
}
