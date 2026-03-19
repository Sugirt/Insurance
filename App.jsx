import { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const initialHistory = [
  { day: 'Mon', performance: 94, expected: 90 },
  { day: 'Tue', performance: 88, expected: 90 },
  { day: 'Wed', performance: 92, expected: 90 },
  { day: 'Thu', performance: 87, expected: 90 },
  { day: 'Fri', performance: 80, expected: 90 }
];

const rollDay = (dayIndex) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days[dayIndex % days.length];
};

function App() {
  const [history, setHistory] = useState(initialHistory);
  const [totalEarnings, setTotalEarnings] = useState(1500);
  const [expectedEarnings, setExpectedEarnings] = useState(1800);

  const today = history[history.length - 1];

  const averagePerformance = useMemo(() => {
    const sum = history.reduce((acc, item) => acc + item.performance, 0);
    return Math.round(sum / history.length);
  }, [history]);

  const compensation = useMemo(() => {
    const actual = (today.performance / 100) * expectedEarnings;
    return Math.max(0, expectedEarnings - actual);
  }, [today.performance, expectedEarnings]);

  const isDrop = today.performance < averagePerformance;

  const updateTodayPerformance = (value) => {
    setHistory((prev) => {
      const next = [...prev];
      next[next.length - 1] = { ...next[next.length - 1], performance: value };
      return next;
    });

    setTotalEarnings((prev) => prev + Math.max(0, expectedEarnings - (value / 100) * expectedEarnings));
  };

  const simulateBadDay = () => {
    const nextPerf = Math.max(40, Math.min(75, today.performance - 15));
    updateTodayPerformance(nextPerf);
  };

  const addNewDay = () => {
    const nextIndex = history.length;
    setHistory((prev) => [
      ...prev,
      {
        day: rollDay(nextIndex),
        performance: Math.max(70, Math.min(100, averagePerformance + (Math.random() * 12 - 6))),
        expected: 90
      }
    ]);
  };

  const reset = () => {
    setHistory(initialHistory);
    setTotalEarnings(1500);
    setExpectedEarnings(1800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 py-12">
      <div className="max-w-5xl mx-auto px-4">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2">WorkSure</h1>
          <p className="text-slate-600">Performance-Based Micro Insurance for delivery partners.</p>
        </header>

        {isDrop && (
          <div className="flex items-center justify-between rounded-xl bg-rose-50 border border-rose-200 p-4 mb-8 animate-pulse">
            <div>
              <p className="text-sm font-semibold text-rose-700">Performance Drop Detected</p>
              <p className="text-sm text-rose-600">Your performance is below your average — compensation applied.</p>
            </div>
            <span className="inline-flex items-center rounded-full bg-rose-100 px-3 py-1 text-sm font-semibold text-rose-800">
              {today.performance}%
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard title="Total Earnings" value={`$${totalEarnings.toFixed(2)}`} tone="green" />
          <StatCard title="Expected Earnings" value={`$${expectedEarnings.toFixed(2)}`} tone="blue" />
          <StatCard title="Deliveries" value={history.length} tone="purple" />
          <StatCard title="Compensation" value={`$${compensation.toFixed(2)}`} tone="orange" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Performance Tracker</h2>
              <span className="text-sm text-slate-500">Avg: {averagePerformance}%</span>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">Today's performance</label>
              <input
                type="range"
                min="40"
                max="100"
                value={today.performance}
                onChange={(e) => updateTodayPerformance(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>40%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={simulateBadDay}
                className="rounded-lg bg-rose-500 hover:bg-rose-600 text-white py-2 font-semibold transition"
              >
                Simulate Bad Day
              </button>
              <button
                onClick={addNewDay}
                className="rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white py-2 font-semibold transition"
              >
                Add Day
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Performance Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={history} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fill: '#64748b' }} />
                <YAxis tick={{ fill: '#64748b' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="performance" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="expected" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 rounded-full bg-slate-800 text-white font-semibold hover:bg-slate-900 transition"
          >
            Reset Dashboard
          </button>
          <p className="text-slate-500 text-sm text-center sm:text-left">
            Use the slider or buttons above to explore how performance impacts compensation.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, tone }) {
  const toneMap = {
    green: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    blue: 'text-sky-600 bg-sky-50 border-sky-200',
    purple: 'text-violet-600 bg-violet-50 border-violet-200',
    orange: 'text-amber-600 bg-amber-50 border-amber-200'
  };
  return (
    <div className={`rounded-xl border p-6 shadow-sm ${toneMap[tone]}`}>
      <h3 className="text-sm font-medium text-slate-600">{title}</h3>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default App;
