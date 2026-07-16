export default function Timer({ secondsLeft, totalSeconds }) {
  const pct = secondsLeft / totalSeconds;
  let color = 'text-green-600';
  if (pct <= 0.5 && pct > 0.15) color = 'text-orange-500';
  if (pct <= 0.15) color = 'text-red-600';

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className={`text-4xl font-bold tabular-nums ${color}`}>
      {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
    </div>
  );
}
