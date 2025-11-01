/** @jsx createElement */
import { createElement, useEffect, useRef } from "./jsx-runtime";
import Chart from "chart.js/auto";

interface ChartData {
  labels: string[];
  values: number[];
}

interface ChartComponentProps {
  type: "bar" | "line" | "pie";
  data: ChartData;
}

export const ChartComponent = ({ type, data }: ChartComponentProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    // Hủy chart cũ nếu có (tránh lỗi “Canvas is already in use”)
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    // Kiểm tra dữ liệu có tồn tại không
    if (!data || !data.labels.length || !data.values.length) return;

    // Khởi tạo biểu đồ mới
    chartRef.current = new Chart(ctx, {
      type,
      data: {
        labels: data.labels,
        datasets: [
          {
            label: "Tasks Overview",
            data: data.values,
            backgroundColor: ["#ec4899", "#a855f7", "#10b981"],
            borderColor: "#fff",
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: type === "pie" },
        },
        scales:
          type !== "pie"
            ? {
                y: {
                  beginAtZero: true,
                  ticks: { stepSize: 1 },
                },
              }
            : {},
      },
    });

    // Cleanup khi component unmount hoặc re-render
    return () => {
      chartRef.current?.destroy();
    };
  }, [type, JSON.stringify(data)]); // thêm stringify để trigger render khi data thay đổi

  return (
    <div style={{ width: "100%", height: "250px" }}>
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};
