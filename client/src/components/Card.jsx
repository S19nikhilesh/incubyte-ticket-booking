export default function Card({ children, className = '' }) {
    return (
      <div className={`bg-white rounded-lg border border-slate-200 shadow-md ${className}`}>
        {children}
      </div>
    );
  }