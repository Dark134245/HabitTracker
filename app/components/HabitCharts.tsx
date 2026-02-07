"use client";

import {
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type Habit = {
  name: string;
  days: boolean[];
};

const COLORS = ["#5de1d6", "#e6c46a", "#7dd3fc", "#a78bfa"];

export default function HabitCharts({ habits }: { habits: Habit[] }) {
  const DAYS = 31;

  // Weekly data (last 7 days)
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const dayIndex = DAYS - 7 + i;
    const total = habits.reduce(
      (acc, h) => acc + (h.days[dayIndex] ? 1 : 0),
      0
    );

    return {
      day: `D${dayIndex + 1}`,
      completed: total,
    };
  });

  // Habit completion for Pie
  const pieData = habits.map((h) => ({
    name: h.name,
    value: h.days.filter(Boolean).length,
  }));

  if (habits.length === 0) return null;

  return (
    <div className="grid lg:grid-cols-2 gap-6 mt-6">
      {/* Weekly Bar Chart */}
      <div className="bg-[var(--color-card)] p-4 rounded border border-[var(--color-border)]">
        <h3 className="text-[var(--color-gold)] mb-3 text-sm">
          Weekly Activity
        </h3>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" stroke="#8892b0" />
              <Tooltip
                contentStyle={{
                  background: "#111735",
                  border: "1px solid #2a315c",
                }}
              />
              <Bar
                dataKey="completed"
                fill="#5de1d6"
                radius={[4, 4, 0, 0]}
                animationDuration={800}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Habit Distribution Pie */}
      <div className="bg-[var(--color-card)] p-4 rounded border border-[var(--color-border)]">
        <h3 className="text-[var(--color-gold)] mb-3 text-sm">
          Habit Distribution
        </h3>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                animationDuration={800}
              >
                {pieData.map((_, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#111735",
                  border: "1px solid #2a315c",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
