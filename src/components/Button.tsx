/** @jsx createElement */
import { createElement } from "../jsx-runtime";

interface ButtonProps {
  onClick?: (e?: any) => void;
  children?: any;
  color?: string;
  type?: "button" | "submit" | "reset";
}

export function Button({ onClick, children, color = "#ad1457", type = "button" }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      type={type}
      style={{
        backgroundColor: color,
        border: "none",
        padding: "8px 16px",
        borderRadius: "6px",
        color: "white",
        cursor: "pointer",
        fontWeight: 600,
      }}
    >
      {children}
    </button>
  );
}
