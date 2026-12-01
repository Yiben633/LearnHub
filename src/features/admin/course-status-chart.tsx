import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';

export default function CourseStatusChart({
  data,
}: {
  data: { name: string; count: number }[];
}) {
  return (
    <BarChart
      responsive
      width="100%"
      height={240}
      data={data}
      accessibilityLayer
      aria-label="Số khóa đã xuất bản và đang chờ duyệt"
      margin={{ left: 0, right: 8, top: 8, bottom: 4 }}
    >
      <CartesianGrid vertical={false} />
      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
      <YAxis allowDecimals={false} width={34} tick={{ fontSize: 12 }} />
      <Tooltip />
      <Bar
        name="Số khóa"
        dataKey="count"
        fill="var(--primary)"
        maxBarSize={64}
        radius={[5, 5, 0, 0]}
        isAnimationActive={false}
      />
    </BarChart>
  );
}
