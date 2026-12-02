import type { Status } from "../data/boliger";

const STATUS: Record<
  Status,
  { label: string; className: string; dot: string }
> = {
  ledig: {
    label: "Ledig",
    className: "bg-status-ledig-bg",
    dot: "bg-status-ledig",
  },
  reservert: {
    label: "Reservert",
    className: "bg-status-reservert-bg",
    dot: "bg-status-reservert",
  },
  solgt: {
    label: "Solgt",
    className: "bg-status-solgt-bg",
    dot: "bg-status-solgt",
  },
};

export function StatusDot({ status }: { status: Status }) {
  const { label, className, dot } = STATUS[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-sm font-semibold ${className}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden />
      {label}
    </span>
  );
}
