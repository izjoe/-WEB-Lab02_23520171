/** @jsx createElement */
import { createElement, mount } from "./jsx-runtime";
import { Counter } from "./counter";
import { TodoApp } from "./todo-app";
import { Dashboard } from "./dashboard";

const App = () => (
  <div
    style={{
      backgroundColor: "#fde4ec",
      minHeight: "100vh",
      padding: "40px",
      textAlign: "center",
      fontFamily: "Poppins, sans-serif",
    }}
  >
    <h1 style={{ color: "#ad1457" }}>🌸 Nguyen Bao Chau 🌸</h1>
    <p style={{ color: "#4a148c" }}>LAB02_23520171</p>

    <div style={{ marginTop: "40px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "20px" }}>
      <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", minWidth: "300px" }}>
        <h3 style={{ color: "#ad1457" }}>Counter</h3>
        <Counter />
      </div>

      <div style={{ backgroundColor: "white", padding: "20px", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", minWidth: "300px" }}>
        <h3 style={{ color: "#ad1457" }}>Todo List</h3>
        <TodoApp />
      </div>
<div
  style={{
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    minWidth: "300px",
  }}
>
  <dashboard />
</div>
    </div>
  </div>
);
const root = document.getElementById("app");
if (root) mount(<App />, root);
