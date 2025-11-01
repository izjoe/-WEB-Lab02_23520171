/** @jsx createElement */
import { createElement, useState } from "./jsx-runtime";
import { dataService } from "./data-service";
import { Dashboard } from "./dashboard";

export const TodoApp = () => {
  const [getText, setText] = useState("");

  const addTodo = (e?: Event) => {
    if (e) e.preventDefault();
    const text = getText().trim();
    if (!text) return;
    dataService.addTodo(text);
    setText("");
  };

  return (
    <div>
      <form onSubmit={addTodo} style={{ display: "flex", gap: "6px" }}>
        <input
          value={getText()}
          onInput={(e: any) => setText(e.target.value)}
          placeholder="Add something cute..."
          style={{
            flex: 1,
            padding: "6px",
            borderRadius: "6px",
            border: "1px solid #ddd",
          }}
        />
        <button
          type="submit"
          style={{
            backgroundColor: "#ad1457",
            color: "white",
            border: "none",
            padding: "8px 16px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Add
        </button>
      </form>

      <ul style={{ listStyle: "none", padding: "0", marginTop: "10px" }}>
        {dataService.getTodos().map((t) => (
          <li
            key={t.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "4px 0",
            }}
          >
            <input
              type="checkbox"
              checked={t.completed}
              onChange={() => dataService.toggleTodo(t.id)}
            />
            <span
              style={{
                flex: 1,
                textDecoration: t.completed ? "line-through" : "none",
                opacity: t.completed ? 0.6 : 1,
              }}
            >
              {t.text}
            </span>
            <button
              onClick={() => dataService.deleteTodo(t.id)}
              style={{
                backgroundColor: "#dc3545",
                color: "white",
                border: "none",
                padding: "4px 12px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              🗑 Delete
            </button>
          </li>
        ))}
      </ul>

      <Dashboard />
    </div>
  );
};
