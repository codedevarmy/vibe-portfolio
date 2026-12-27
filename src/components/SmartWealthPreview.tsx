interface SmartWealthPreviewProps {
  compact?: boolean;
}

export function SmartWealthPreview({ compact = false }: SmartWealthPreviewProps) {
  const allocations = [
    { label: 'Housing', pct: 38, amount: '$1,520' },
    { label: 'Savings', pct: 28, amount: '$1,120' },
    { label: 'Living', pct: 22, amount: '$880' },
    { label: 'Invest', pct: 12, amount: '$480' },
  ];

  return (
    <div
      className={`w-full rounded-md border theme-border theme-surface overflow-hidden select-none ${
        compact ? 'h-40 p-3' : 'h-44 sm:h-56 p-4 sm:p-5'
      } flex flex-col justify-between`}
      role="img"
      aria-label="SmartWealth Assistant interactive budget dashboard preview"
    >
      {/* Top Preview Bar */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b theme-border">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--primary)' }}
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-medium truncate">SmartWealth Assistant</span>
        </div>
        <span className="font-mono text-[11px] theme-muted tabular-nums shrink-0">
          Monthly Budget · Live
        </span>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-12 gap-3 pt-2 flex-1 min-h-0 items-center">
        {/* Left: Net Balance & Line Chart */}
        <div className="col-span-7 flex flex-col justify-between h-full min-h-0">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] theme-muted">Net Allocation</p>
              <p className={`font-display font-bold tabular-nums leading-tight ${compact ? 'text-base' : 'text-lg sm:text-xl'}`}>
                $4,000.00
              </p>
            </div>
            <span className="font-mono text-[11px] theme-primary-text tabular-nums">+28% saved</span>
          </div>

          <svg
            viewBox="0 0 240 64"
            className="w-full h-12 sm:h-16 overflow-visible"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="swAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 48 L36 42 L72 45 L108 28 L144 33 L180 16 L216 20 L240 8 L240 64 L0 64 Z"
              fill="url(#swAreaGrad)"
            />
            <path
              d="M0 48 L36 42 L72 45 L108 28 L144 33 L180 16 L216 20 L240 8"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M0 54 L48 50 L96 42 L144 38 L192 28 L240 24"
              fill="none"
              stroke="var(--secondary)"
              strokeWidth="1.6"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
            <circle cx="240" cy="8" r="3" fill="var(--primary)" />
          </svg>
        </div>

        {/* Right: Category Breakdown Bars */}
        <div className="col-span-5 flex flex-col justify-center gap-1.5 sm:gap-2 pl-3 border-l theme-border h-full">
          {allocations.map((item) => (
            <div key={item.label} className="flex flex-col gap-0.5">
              <div className="flex items-center justify-between text-[10px] font-mono leading-none">
                <span className="theme-muted truncate">{item.label}</span>
                <span className="tabular-nums">{compact ? `${item.pct}%` : item.amount}</span>
              </div>
              <div className="w-full h-1.5 rounded-full theme-card-elevated overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.pct * 2.1}%`,
                    backgroundColor: item.label === 'Invest' ? 'var(--secondary)' : 'var(--primary)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
