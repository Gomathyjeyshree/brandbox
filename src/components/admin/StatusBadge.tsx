const styles = {
  NEW: "bg-lime/30 text-[#2f5a0c]",
  CONTACTED: "bg-teal/15 text-teal",
  COMPLETED: "bg-charcoal/10 text-charcoal",
} as const;
const labels = { NEW: "New", CONTACTED: "Contacted", COMPLETED: "Completed" } as const;

export function StatusBadge({ status }: { status: keyof typeof styles }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${styles[status]}`}>{labels[status]}</span>;
}

export const STATUS_OPTIONS = (Object.keys(labels) as (keyof typeof labels)[]).map((value) => ({ value, label: labels[value] }));
