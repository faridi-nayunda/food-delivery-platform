"use client";

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface BarChartProps {
  data: { name: string; value: number }[];
  color?: string;
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
}

export function BarChart({
  data,
  color = "#D4821A",
  height = 300,
  valuePrefix = "",
  valueSuffix = "",
}: BarChartProps) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-card-default">
      <ResponsiveContainer width="100%" height={height}>
        <RechartsBarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F5F0EB" />
          <XAxis
            dataKey="name"
            tick={{ fill: "#986F46", fontSize: 12 }}
            axisLine={{ stroke: "#F5F0EB" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#986F46", fontSize: 12 }}
            axisLine={{ stroke: "#F5F0EB" }}
            tickLine={false}
            tickFormatter={(v) => `${valuePrefix}${v.toLocaleString()}${valueSuffix}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FAF5EE",
              border: "1px solid #F5F0EB",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#3D1F0A",
            }}
            formatter={(value) => [
              `${valuePrefix}${Number(value).toLocaleString()}${valueSuffix}`,
              "Thamani",
            ]}
          />
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}
