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
import { useMutation, useQuery } from "@tanstack/react-query";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";

import { orpc } from "@/utils/orpc";

interface Todo {
  completed: boolean;
  id: string;
  text: string;
}

interface TodoListProps {
  errorMessage: string | null;
  isError: boolean;
  isLoading: boolean;
  onDelete: (id: string) => void;
  onRetry: () => void;
  onToggle: (id: string, completed: boolean) => void;
  todos: Todo[];
}

function TodoList({
  isLoading,
  isError,
  errorMessage,
  todos,
  onToggle,
  onDelete,
  onRetry,
}: TodoListProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-center text-muted-foreground text-sm">
          {errorMessage}
        </p>
        <Button onClick={onRetry} variant="outline">
          Retry
        </Button>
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

interface TodoItemRowProps {
  onDelete: (id: string) => void;
  onToggle: (id: string, completed: boolean) => void;
  todo: Todo;
}

function TodoItemRow({ todo, onToggle, onDelete }: TodoItemRowProps) {
  return (
    <li className="flex items-center justify-between rounded-md border p-2">
      <div className="flex items-center space-x-2">
        <Checkbox
          checked={todo.completed}
          id={`todo-${todo.id}`}
          onCheckedChange={() => onToggle(todo.id, !todo.completed)}
        />
        <label
          className={`${todo.completed ? "text-muted-foreground line-through" : ""}`}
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
  const [newTodoText, setNewTodoText] = useState("");

  const todos = useQuery(orpc.todo.getAll.queryOptions());
  const createMutation = useMutation(
    orpc.todo.create.mutationOptions({
      onSuccess: () => {
        todos.refetch();
        setNewTodoText("");
      },
    })
  );
  const toggleMutation = useMutation(
    orpc.todo.toggle.mutationOptions({
      onSuccess: () => {
        todos.refetch();
      },
    })
  );
  const deleteMutation = useMutation(
    orpc.todo.delete.mutationOptions({
      onSuccess: () => {
        todos.refetch();
      },
    })
  );

  const handleAddTodo = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newTodoText.trim()) {
      createMutation.mutate({ text: newTodoText });
    }
  };

  return (
    <div className="mx-auto w-full max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Todo List</CardTitle>
          <CardDescription>Manage your tasks efficiently</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="mb-6 flex items-center space-x-2"
            onSubmit={handleAddTodo}
          >
            <Input
              disabled={createMutation.isPending}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="Add a new task..."
              value={newTodoText}
            />
            <Button
              disabled={createMutation.isPending || !newTodoText.trim()}
              type="submit"
            >
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Add"
              )}
            </Button>
          </form>

          <TodoList
            errorMessage={todos.error?.message ?? "Failed to load todos."}
            isError={todos.isError}
            isLoading={todos.isPending}
            onDelete={(id) => deleteMutation.mutate({ id })}
            onRetry={() => todos.refetch()}
            onToggle={(id, completed) =>
              toggleMutation.mutate({ id, completed })
            }
            todos={todos.data ?? []}
          />
        </CardContent>
      </Card>
    </div>
  );
}
