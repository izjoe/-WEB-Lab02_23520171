/** @jsx createElement */
import { createElement, useState, useEffect } from "./jsx-runtime";

// Data Service Types
interface DataPoint {
  label: string;
  value: number;
}

// Generate mock data
const generateData = (): DataPoint[] => [
  { label: "Done", value: Math.floor(Math.random() * 100) + 20 },
  { label: "In Progress", value: Math.floor(Math.random() * 100) + 20 },
  { label: "Pending", value: Math.floor(Math.random() * 100) + 20 },
  { label: "Review", value: Math.floor(Math.random() * 80) + 10 }
];

// Chart Component Props
interface ChartProps {
  type: "bar" | "line" | "pie";
  data: DataPoint[];
  animated: boolean;
}

// Chart Component
function Chart({ type, data, animated }: ChartProps) {
  const canvasRef: { current: HTMLCanvasElement | null } = { current: null };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    const colors = ["#ec4899", "#3b82f6", "#10b981", "#f59e0b"];
    const hoverColors = ["#db2777", "#2563eb", "#059669", "#d97706"];

    if (type === "bar") {
      const padding = 60;
      const chartHeight = h - padding - 40;
      const barWidth = (w - padding * 2) / (data.length * 2);
      const maxValue = Math.max(...data.map((d: DataPoint) => d.value), 100);

      // Draw grid lines
      ctx.strokeStyle = "#e5e7eb";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(w - padding, y);
        ctx.stroke();
        
        ctx.fillStyle = "#6b7280";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(Math.round(maxValue * (1 - i / 5)).toString(), padding - 10, y + 4);
      }

      // Draw bars with gradient
      data.forEach((d: DataPoint, i: number) => {
        const x = padding + (i * (w - padding * 2)) / data.length + barWidth / 2;
        const barHeight = (d.value / maxValue) * chartHeight;
        const y = padding + chartHeight - barHeight;

        // Create gradient
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        gradient.addColorStop(0, colors[i % colors.length]);
        gradient.addColorStop(1, hoverColors[i % colors.length]);

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value on top
        ctx.fillStyle = "#1f2937";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(d.value.toString(), x + barWidth / 2, y - 5);

        // Draw label
        ctx.fillStyle = "#374151";
        ctx.font = "12px sans-serif";
        ctx.fillText(d.label, x + barWidth / 2, h - 15);
      });
    }

    if (type === "line") {
      const padding = 60;
      const chartHeight = h - padding - 40;
      const maxValue = Math.max(...data.map((d: DataPoint) => d.value), 100);

      // Draw grid
      ctx.strokeStyle = "#e5e7eb";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(w - padding, y);
        ctx.stroke();
        
        ctx.fillStyle = "#6b7280";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(Math.round(maxValue * (1 - i / 5)).toString(), padding - 10, y + 4);
      }

      // Draw line with gradient
      const gradient = ctx.createLinearGradient(0, padding, 0, h - 40);
      gradient.addColorStop(0, "#3b82f6");
      gradient.addColorStop(1, "#8b5cf6");

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 3;
      ctx.beginPath();

      data.forEach((d: DataPoint, i: number) => {
        const x = padding + (i * (w - padding * 2)) / (data.length - 1);
        const y = padding + chartHeight - (d.value / maxValue) * chartHeight;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Draw points and labels
      data.forEach((d: DataPoint, i: number) => {
        const x = padding + (i * (w - padding * 2)) / (data.length - 1);
        const y = padding + chartHeight - (d.value / maxValue) * chartHeight;

        // Point
        ctx.fillStyle = "#3b82f6";
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Value
        ctx.fillStyle = "#1f2937";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(d.value.toString(), x, y - 15);

        // Label
        ctx.fillStyle = "#374151";
        ctx.font = "12px sans-serif";
        ctx.fillText(d.label, x, h - 15);
      });
    }

    if (type === "pie") {
      const total = data.reduce((sum: number, d: DataPoint) => sum + d.value, 0);
      const centerX = w / 2;
      const centerY = h / 2 - 20;
      const radius = Math.min(w, h) / 3;
      let startAngle = -Math.PI / 2;

      // Draw slices
      data.forEach((d: DataPoint, i: number) => {
        const sliceAngle = (d.value / total) * Math.PI * 2;
        const endAngle = startAngle + sliceAngle;
        const midAngle = startAngle + sliceAngle / 2;

        // Draw slice
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, colors[i % colors.length]);
        gradient.addColorStop(1, hoverColors[i % colors.length]);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw border
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw percentage
        const textX = centerX + Math.cos(midAngle) * (radius * 0.7);
        const textY = centerY + Math.sin(midAngle) * (radius * 0.7);
        const percentage = Math.round((d.value / total) * 100);
        
        ctx.fillStyle = "#fff";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${percentage}%`, textX, textY);

        startAngle = endAngle;
      });

      // Draw legend
      const legendX = 20;
      let legendY = h - 80;
      
      data.forEach((d: DataPoint, i: number) => {
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(legendX, legendY, 15, 15);
        
        ctx.fillStyle = "#374151";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(`${d.label}: ${d.value}`, legendX + 20, legendY + 7);
        
        legendY += 20;
      });
    }
  };

  // Use setTimeout to ensure canvas is mounted
  setTimeout(draw, 10);

  return (
    <canvas
      ref={(el: HTMLCanvasElement) => (canvasRef.current = el)}
      width={600}
      height={400}
      style={{
        borderRadius: "8px",
        maxWidth: "100%",
        height: "auto",
        display: "block"
      }}
    />
  );
}

// Dashboard Component
export function Dashboard() {
  const [getData, setData] = useState<DataPoint[]>(generateData());
  const [getChartType, setChartType] = useState<"bar" | "line" | "pie">("bar");
  const [getIsPlaying, setIsPlaying] = useState<boolean>(true);
  const [getSpeed, setSpeed] = useState<number>(2000);

  const data = getData();
  const chartType = getChartType();
  const isPlaying = getIsPlaying();
  const speed = getSpeed();

  // Real-time data update effect
  useEffect(() => {
    if (!isPlaying) return undefined;

    const interval = setInterval(() => {
      setData(generateData());
    }, speed);

    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  const total = data.reduce((sum: number, d: DataPoint) => sum + d.value, 0);
  const average = Math.round(total / data.length);
  const highest = Math.max(...data.map((d: DataPoint) => d.value));

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(to bottom right, #fce7f3, #faf5ff, #dbeafe)",
      padding: "32px"
    }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{
            fontSize: "48px",
            fontWeight: "bold",
            background: "linear-gradient(to right, #db2777, #9333ea)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "8px"
          }}>
            📊 Dashboard
          </h1>
          <p style={{ color: "#4b5563" }}>Real-time data visualization with interactive controls</p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "32px"
        }}>
          {data.map((item: DataPoint, i: number) => (
            <div
              key={i}
              style={{
                backgroundColor: "white",
                borderRadius: "12px",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                padding: "24px",
                borderTop: `4px solid ${["#ec4899", "#3b82f6", "#10b981", "#f59e0b"][i]}`,
                transition: "transform 0.2s",
                cursor: "pointer"
              }}
              onmouseover={(e: MouseEvent) => {
                (e.currentTarget as HTMLElement).style.transform = "scale(1.05)";
              }}
              onmouseout={(e: MouseEvent) => {
                (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              }}
            >
              <div style={{ color: "#6b7280", fontSize: "14px", marginBottom: "8px" }}>{item.label}</div>
              <div style={{ fontSize: "36px", fontWeight: "bold", color: "#1f2937" }}>{item.value}</div>
              <div style={{ fontSize: "12px", color: "#9ca3af", marginTop: "8px" }}>
                {Math.round((item.value / total) * 100)}% of total
              </div>
            </div>
          ))}
        </div>

        {/* Main Chart */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "12px",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
          padding: "32px",
          marginBottom: "32px"
        }}>
          <div style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "24px",
            gap: "16px"
          }}>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>📈 Data Visualization</h2>
            
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
              {/* Chart Type Selector */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <label style={{ fontSize: "14px", color: "#4b5563", fontWeight: "500" }}>Chart Type:</label>
                <select
                  value={chartType}
                  onChange={(e: Event) => setChartType((e.target as HTMLSelectElement).value as "bar" | "line" | "pie")}
                  style={{
                    padding: "8px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    outline: "none",
                    cursor: "pointer"
                  }}
                >
                  <option value="bar">Bar Chart</option>
                  <option value="line">Line Chart</option>
                  <option value="pie">Pie Chart</option>
                </select>
              </div>

              {/* Speed Control */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <label style={{ fontSize: "14px", color: "#4b5563", fontWeight: "500" }}>Speed:</label>
                <select
                  value={speed.toString()}
                  onChange={(e: Event) => setSpeed(Number((e.target as HTMLSelectElement).value))}
                  style={{
                    padding: "8px 16px",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    outline: "none",
                    cursor: "pointer"
                  }}
                >
                  <option value="1000">Fast (1s)</option>
                  <option value="2000">Normal (2s)</option>
                  <option value="5000">Slow (5s)</option>
                </select>
              </div>

              {/* Play/Pause */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                style={{
                  padding: "8px 24px",
                  borderRadius: "8px",
                  fontWeight: "500",
                  border: "none",
                  cursor: "pointer",
                  backgroundColor: isPlaying ? "#ef4444" : "#22c55e",
                  color: "white",
                  transition: "background-color 0.2s"
                }}
              >
                {isPlaying ? "⏸ Pause" : "▶ Play"}
              </button>

              {/* Refresh */}
              <button
                onClick={() => setData(generateData())}
                style={{
                  padding: "8px 24px",
                  backgroundColor: "#9333ea",
                  color: "white",
                  borderRadius: "8px",
                  fontWeight: "500",
                  border: "none",
                  cursor: "pointer",
                  transition: "background-color 0.2s"
                }}
              >
                🔄 Refresh
              </button>
            </div>
          </div>

          <div style={{
            display: "flex",
            justifyContent: "center",
            backgroundColor: "#f9fafb",
            borderRadius: "8px",
            padding: "24px"
          }}>
            <Chart type={chartType} data={data} animated={true} />
          </div>

          {/* Summary Stats */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "16px",
            marginTop: "24px",
            paddingTop: "24px",
            borderTop: "1px solid #e5e7eb"
          }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#6b7280", fontSize: "14px", marginBottom: "4px" }}>Total</div>
              <div style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>{total}</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#6b7280", fontSize: "14px", marginBottom: "4px" }}>Average</div>
              <div style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>{average}</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#6b7280", fontSize: "14px", marginBottom: "4px" }}>Highest</div>
              <div style={{ fontSize: "24px", fontWeight: "bold", color: "#1f2937" }}>{highest}</div>
            </div>
          </div>
        </div>

        {/* Chart Type Previews */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "24px"
        }}>
          {(["bar", "line", "pie"] as const).map((type) => (
            <div
              key={type}
              onClick={() => setChartType(type)}
              style={{
                backgroundColor: "white",
                borderRadius: "12px",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                padding: "16px",
                cursor: "pointer",
                transition: "transform 0.2s",
                border: chartType === type ? "4px solid #9333ea" : "4px solid transparent"
              }}
              onmouseover={(e: MouseEvent) => {
                (e.currentTarget as HTMLElement).style.transform = "scale(1.05)";
              }}
              onmouseout={(e: MouseEvent) => {
                (e.currentTarget as HTMLElement).style.transform = "scale(1)";
              }}
            >
              <h3 style={{
                fontSize: "18px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "12px",
                textAlign: "center",
                textTransform: "capitalize"
              }}>
                {type} Chart
              </h3>
              <div style={{
                display: "flex",
                justifyContent: "center",
                transform: "scale(0.5)",
                transformOrigin: "center",
                height: "200px",
                overflow: "hidden"
              }}>
                <Chart type={type} data={data} animated={false} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}