type Listener = () => void;

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

class DataService {
  private todos: Todo[] = [];
  private listeners: Listener[] = [];

  subscribe(listener: Listener) {
    this.listeners.push(listener);
  }

  unsubscribe(listener: Listener) {
    this.listeners = this.listeners.filter((l) => l !== listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  getTodos() {
    return this.todos;
  }

  addTodo(text: string) {
    const newTodo = { id: Date.now(), text, completed: false };
    this.todos.push(newTodo);
    this.notify();
  }

  toggleTodo(id: number) {
    this.todos = this.todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    this.notify();
  }

  deleteTodo(id: number) {
    this.todos = this.todos.filter((t) => t.id !== id);
    this.notify();
  }
}

export const dataService = new DataService();
