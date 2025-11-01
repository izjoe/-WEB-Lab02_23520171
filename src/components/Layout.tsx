/** @jsx createElement */
import { createElement } from "../jsx-runtime";

export interface LayoutProps {
  children?: any;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "flex-start",
        gap: "20px",
        marginTop: "30px",
      }}
    >
      {children}
    </div>
  );
}
