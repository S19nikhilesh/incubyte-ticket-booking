export default function Button({ children, variant = 'primary', className = '', ...props }) {
    const base = 'px-4 py-2 rounded-md font-medium text-sm transition disabled:opacity-50 disabled:cursor-not-allowed';
    const variants = {
        primary: 'bg-emerald-600 text-white hover:bg-emerald-700',
        secondary: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50',
        danger: 'bg-rose-600 text-white hover:bg-rose-700',
      };
    return (
      <button className={`${base} ${variants[variant]} ${className}`} {...props}>
        {children}
      </button>
    );
  }