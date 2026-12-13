export default function Badge({ children, color = 'slate' }) {
    const colors = {
      slate: 'bg-slate-100 text-slate-700',
      green: 'bg-green-100 text-green-700',
      red: 'bg-red-100 text-red-700',
      amber: 'bg-amber-100 text-amber-700',
    };
    return (
      <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded ${colors[color]}`}>
        {children}
      </span>
    );
  }