const HOUSE_STYLES = {
  Pollux: { bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-600' },
  Sargas: { bg: 'bg-green-100', text: 'text-green-700', dot: 'bg-green-600' },
  Sirius: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-600' },
  Deneb: { bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-600' },
};

export default function HouseBadge({ house }) {
  const style = HOUSE_STYLES[house] || { bg: 'bg-slate-100', text: 'text-slate-700', dot: 'bg-slate-500' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
      <span className={`w-2 h-2 rounded-full ${style.dot}`} />
      {house}
    </span>
  );
}
