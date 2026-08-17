export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div className="grid gap-1">
        <h1 className="font-heading text-[34px] font-semibold leading-tight text-ink">{title}</h1>
        <p className="text-[14.5px] text-ink-2">{subtitle}</p>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
