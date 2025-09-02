"use client";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
);

export default function Analyzer() {
  const data = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Heart Rate (BPM)",
        data: [72, 76, 75, 70, 74, 78, 73],
        borderColor: "rgb(59 130 246)",
        fill: false,
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        labels: {
          color: "#1f2937",
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        ticks: {
          color: "#4b5563",
        },
      },
      x: {
        ticks: {
          color: "#4b5563",
        },
      },
    },
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Health Analyzer</h1>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard title="Heart Rate" value="74 BPM" />
        <StatCard title="Blood Pressure" value="120/80 mmHg" />
        <StatCard title="Blood Sugar" value="95 mg/dL" />
        <StatCard title="Sleep Quality" value="78%" />
      </div>

      {/* Chart */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">
          Weekly Heart Rate
        </h2>
        <Line data={data} options={options} />
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="bg-blue-50 p-4 rounded-lg shadow-sm border border-blue-100">
      <h3 className="text-sm text-blue-700 font-medium mb-1">{title}</h3>
      <p className="text-xl font-semibold text-blue-900">{value}</p>
    </div>
  );
}
