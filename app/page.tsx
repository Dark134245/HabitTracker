"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const DAYS = 31;
const XP_PER_CHECK = 10;

type Habit = {
  id: string;
  name: string;
  days: boolean[];
};

const COLORS = ["#5de1d6", "#e6c46a", "#7dd3fc", "#a78bfa"];

export default function Dashboard() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [xp, setXp] = useState(0);
  const [newHabit, setNewHabit] = useState("");

  const level = Math.floor(xp / 500) + 1;
  const daysArray = Array.from({ length: DAYS }, (_, i) => i);

  // Load
  useEffect(() => {
    const h = localStorage.getItem("habits_saas");
    const x = localStorage.getItem("xp_saas");

    if (h) setHabits(JSON.parse(h));
    else {
      setHabits([
        { id: "1", name: "Workout", days: Array(DAYS).fill(false) },
        { id: "2", name: "Reading", days: Array(DAYS).fill(false) },
      ]);
    }

    if (x) setXp(parseInt(x));
  }, []);

  // Save
  useEffect(() => {
    localStorage.setItem("habits_saas", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("xp_saas", xp.toString());
  }, [xp]);

  // Toggle day
  const toggleDay = (id: string, day: number) => {
    const updated = habits.map((h) => {
      if (h.id !== id) return h;

      const newDays = [...h.days];
      const was = newDays[day];
      newDays[day] = !was;

      setXp((prev) => prev + (was ? -XP_PER_CHECK : XP_PER_CHECK));

      return { ...h, days: newDays };
    });

    setHabits(updated);
  };

  // Add habit
  const addHabit = () => {
    if (!newHabit.trim()) return;

    setHabits([
      ...habits,
      {
        id: Date.now().toString(),
        name: newHabit,
        days: Array(DAYS).fill(false),
      },
    ]);
    setNewHabit("");
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter((h) => h.id !== id));
  };

  // Stats
  const completion = (days: boolean[]) =>
    Math.round((days.filter(Boolean).length / DAYS) * 100);

  const overall =
    habits.length === 0
      ? 0
      : Math.round(
          habits.reduce((a, h) => a + completion(h.days), 0) /
            habits.length
        );

  // Heatmap
  const dailyTotals = daysArray.map((d) =>
    habits.reduce((acc, h) => acc + (h.days[d] ? 1 : 0), 0)
  );

  // Charts data
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const dayIndex = DAYS - 7 + i;
    const total = habits.reduce(
      (acc, h) => acc + (h.days[dayIndex] ? 1 : 0),
      0
    );

    return { day: `D${dayIndex + 1}`, completed: total };
  });

  const pieData = habits.map((h) => ({
    name: h.name,
    value: h.days.filter(Boolean).length,
  }));

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-white flex flex-col lg:flex-row">
      {/* Sidebar / Mobile Header */}
      <aside className="lg:w-64 w-full bg-[var(--color-card)] border-b lg:border-b-0 lg:border-r border-[var(--color-border)] p-4">
        <div className="flex justify-between items-center lg:block">
          <h2 className="text-xl font-bold text-[var(--color-gold)]">
            HabitOS
          </h2>

          <div className="lg:hidden text-xs border border-[var(--color-border)] px-3 py-1 rounded">
            Level {level}
          </div>
        </div>

        <div className="hidden lg:block mt-6 space-y-2 text-sm">
          <div>Level: {level}</div>
          <div>XP: {xp}</div>
          <div>Overall: {overall}%</div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
        {/* Top */}
        <div className="flex justify-between mb-6">
          <h1 className="text-2xl font-bold text-[var(--color-gold)]">
            Dashboard
          </h1>

          <div className="hidden lg:block bg-[var(--color-card)] px-4 py-2 rounded border border-[var(--color-border)]">
            XP: {xp}
          </div>
        </div>

        {/* Add Habit */}
        <div className="mb-4 flex flex-col sm:flex-row gap-2">
          <input
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="Add new habit"
            className="bg-[var(--color-card)] border border-[var(--color-border)] px-3 py-2 rounded w-full sm:w-64"
          />
          <button
            onClick={addHabit}
            className="bg-[var(--color-teal)] text-black px-4 py-2 rounded w-full sm:w-auto"
          >
            Add Habit
          </button>
        </div>

        {/* Tracker */}
        <div className="bg-[var(--color-card)] p-4 rounded border border-[var(--color-border)] overflow-x-auto">
          <div className="min-w-[1000px]">
            {/* Header */}
            <div
              className="grid gap-1 text-xs text-gray-400 mb-2"
              style={{
                gridTemplateColumns:
                  "160px repeat(31, minmax(0, 1fr))",
              }}
            >
              <div className="text-white">Habit</div>
              {daysArray.map((d) => (
                <div key={d} className="text-center">
                  {d + 1}
                </div>
              ))}
            </div>

            {/* Rows */}
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="grid gap-1 mb-2 items-center"
                style={{
                  gridTemplateColumns:
                    "160px repeat(31, minmax(0, 1fr))",
                }}
              >
                <div className="flex justify-between pr-2 text-sm">
                  {habit.name}
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="text-red-400 text-xs"
                  >
                    ✕
                  </button>
                </div>

                {habit.days.map((checked, dIndex) => (
                  <button
                    key={dIndex}
                    onClick={() => toggleDay(habit.id, dIndex)}
                    className={`w-5 h-5 sm:w-4 sm:h-4 mx-auto border border-[var(--color-border)] ${
                      checked
                        ? "bg-[var(--color-teal)]"
                        : "bg-[var(--color-bg)]"
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Heatmap */}
        <div className="mt-6 bg-[var(--color-card)] p-4 rounded border border-[var(--color-border)] overflow-x-auto">
          <div className="min-w-[1000px]">
            <h3 className="text-[var(--color-gold)] mb-2 text-sm">
              Activity Heatmap
            </h3>

            <div className="grid grid-cols-31 gap-1">
              {dailyTotals.map((count, i) => (
                <div
                  key={i}
                  className="h-6 border border-[var(--color-border)]"
                  style={{
                    background:
                      count === 0
                        ? "transparent"
                        : `rgba(93,225,214,${Math.min(
                            count / (habits.length || 1),
                            1
                          )})`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Weekly Bar */}
          <div className="bg-[var(--color-card)] p-4 rounded border border-[var(--color-border)] h-72">
            <h3 className="text-[var(--color-gold)] mb-2 text-sm">
              Weekly Activity
            </h3>
            <ResponsiveContainer>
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

          {/* Pie */}
          <div className="bg-[var(--color-card)] p-4 rounded border border-[var(--color-border)] h-72">
            <h3 className="text-[var(--color-gold)] mb-2 text-sm">
              Habit Distribution
            </h3>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  outerRadius={90}
                  animationDuration={800}
                >
                  {pieData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={COLORS[i % COLORS.length]}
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
      </main>
    </div>
  );
}
