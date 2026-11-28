type MotionButtonProps = {
  enabled: boolean;
  onToggle: () => void;
  className?: string;
  label?: string;
};

// The single pause/play control for all site motion. Rendered in the header.
export function MotionButton({ enabled, onToggle, className = "", label }: MotionButtonProps) {
  const action = label ?? (enabled ? "Pause animations" : "Play animations");
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={action}
      aria-pressed={!enabled}
      title={action}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/5 text-white hover:bg-white/10 md:h-12 md:w-12 ${className}`}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
        {enabled ? <><rect x="2" y="1" width="3" height="10" /><rect x="7" y="1" width="3" height="10" /></> : <path d="M3 1v10l8-5z" />}
      </svg>
    </button>
  );
}
