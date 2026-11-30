export function Toast({ melding }: { melding: string | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4"
    >
      {melding && (
        <div className="animate-fade-in rounded-2xl bg-ink px-5 py-3 font-semibold text-surface shadow-lg">
          {melding}
        </div>
      )}
    </div>
  )
}
