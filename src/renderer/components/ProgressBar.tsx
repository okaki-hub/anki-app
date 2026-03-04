type ProgressBarProps = {
  pct: number;
  color?: string;
};

export function ProgressBar({ pct, color = "#22d3ee" }: ProgressBarProps) {
  return (
    <div className="h-1.5 rounded-full bg-app-input overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}
