export default function CourseStatusChart({
  data,
}: {
  data: { name: string; count: number }[];
}) {
  const maximum = Math.max(1, ...data.map(({ count }) => count));
  return (
    <div
      className="grid gap-4"
      role="img"
      aria-label={data
        .map(
          ({ name, count }) => `${name}: ${count.toLocaleString('vi-VN')} khóa`,
        )
        .join('; ')}
    >
      {data.map(({ name, count }, index) => (
        <div
          key={name}
          className="grid items-center gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_3rem]"
        >
          <span className="text-sm font-semibold">{name}</span>
          <span
            className="h-3 overflow-hidden rounded-full bg-accent"
            aria-hidden="true"
          >
            <span
              className={`block h-full rounded-full ${index === 0 ? 'bg-success' : 'bg-primary'}`}
              style={{ width: `${(count / maximum) * 100}%` }}
            />
          </span>
          <strong className="text-right font-mono text-sm tabular-nums">
            {count.toLocaleString('vi-VN')}
          </strong>
        </div>
      ))}
    </div>
  );
}
