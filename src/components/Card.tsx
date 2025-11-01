/** @jsx createElement */
import { createElement } from "../jsx-runtime";

interface CardProps {
  title: string;
  children?: any;
}

export function Card({ title, children }: CardProps) {
  return (
    <div
      style={{
        backgroundColor: "white",
        borderRadius: "10px",
        padding: "16px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        width: "300px",
        margin: "12px",
      }}
    >
      <h3 style={{ color: "#ad1457" }}>{title}</h3>
      <div>{children}</div>
    </div>
  );
}
