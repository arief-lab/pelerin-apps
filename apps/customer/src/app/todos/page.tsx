"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@pèlerin-apps/ui/components/card";
import { Checkbox } from "@pèlerin-apps/ui/components/checkbox";
import { Input } from "@pèlerin-apps/ui/components/input";
import { Loader2, Trash2 } from "lucide-react";
import { type FormEvent, useCallback, useState } from "react";

interface TodoItem {
  completed: boolean;
  id: number;
  text: string;
}

let nextId = 1;

function TodoList({
  isLoading,
  todos,
  onToggle,
  onDelete,
}: {
  isLoading: boolean;
  todos: TodoItem[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (todos.length === 0) {
    return <p className="py-4 text-center">No todos yet. Add one above!</p>;
  }

  return (
    <ul className="space-y-2">
      {todos.map((todo) => (
        <TodoItemRow
          key={todo.id}
          onDelete={onDelete}
          onToggle={onToggle}
          todo={todo}
        />
      ))}
    </ul>
  );
}

function TodoItemRow({
  todo,
  onToggle,
  onDelete,
}: {
  todo: TodoItem;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  return (
    <li className="flex items-center justify-between rounded-md border p-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          checked={todo.completed}
          id={`todo-${todo.id}`}
          onCheckedChange={() => onToggle(todo.id)}
        />
        <label
          className={todo.completed ? "text-muted-foreground line-through" : ""}
          htmlFor={`todo-${todo.id}`}
        >
          {todo.text}
        </label>
      </div>
      <Button
        aria-label="Delete todo"
        onClick={() => onDelete(todo.id)}
        size="icon"
        variant="ghost"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </li>
  );
}

export default function TodosPage() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTodoText, setNewTodoText] = useState("");
  const [isLoading] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const addTodo = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!newTodoText.trim()) {
        return;
      }

      setIsPending(true);
      setTodos((prev) => [
        ...prev,
        { id: nextId++, text: newTodoText.trim(), completed: false },
      ]);
      setNewTodoText("");
      // Simulate network delay for realistic UX
      setTimeout(() => setIsPending(false), 300);
    },
    [newTodoText]
  );

  const toggleTodo = useCallback((id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const deleteTodo = useCallback((id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <div className="mx-auto w-full max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Todo List</CardTitle>
          <CardDescription>Manage your tasks efficiently</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="mb-6 flex items-center space-x-2" onSubmit={addTodo}>
            <Input
              disabled={isPending}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="Add a new task..."
              value={newTodoText}
            />
            <Button disabled={isPending || !newTodoText.trim()} type="submit">
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
            </Button>
          </form>

          <TodoList
            isLoading={isLoading}
            onDelete={deleteTodo}
            onToggle={toggleTodo}
            todos={todos}
          />
        </CardContent>
      </Card>
    </div>
  );
}
