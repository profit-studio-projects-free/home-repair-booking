interface Props {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export default function PageHeader({ title, description, action, icon }: Props) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
      <div className="flex items-start gap-4">
        {icon && (
          <span className="h-12 w-12 rounded-2xl bg-ink-900 text-white flex items-center justify-center shadow-card shrink-0">
            {icon}
          </span>
        )}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 leading-tight">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-ink-500 mt-1.5 max-w-xl">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
