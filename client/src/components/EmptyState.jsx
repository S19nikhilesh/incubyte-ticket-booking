export default function EmptyState({ title, description, action }) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-700 font-medium">{title}</p>
        {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
        {action && <div className="mt-4">{action}</div>}
      </div>
    );
  }