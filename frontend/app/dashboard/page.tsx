"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import axios from "axios";
import AuthGuard from "@/components/AuthGuard";
import Modal from "@/components/ui/Modal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import TaskCard from "@/components/tasks/TaskCard";
import TaskForm from "@/components/tasks/TaskForm";
import { useAuthStore } from "@/lib/store";
import { useTaskStore } from "@/lib/taskStore";
import { authService } from "@/lib/authService";
import { Task } from "@/types";

type StatusFilter = "all" | "pending" | "completed";

export default function DashboardPage() {
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();
  const {
    tasks,
    total,
    totalPages,
    currentPage,
    isLoading,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
  } = useTaskStore();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);

  const loadTasks = useCallback(
    async (searchVal: string, status: StatusFilter, pageNum: number) => {
      await fetchTasks({
        page: pageNum,
        limit: 10,
        search: searchVal || undefined,
        status: status === "all" ? undefined : status,
      });
    },
    [fetchTasks],
  );

  useEffect(() => {
    loadTasks(search, statusFilter, page);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadTasks(search, statusFilter, 1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    loadTasks(search, statusFilter, page);
  }, [statusFilter, page]);

  const handleCreate = async (data: {
    title: string;
    description?: string;
  }) => {
    setIsSubmitting(true);
    try {
      await createTask(data);
      setIsCreateOpen(false);
      toast.success("Task created");
    } catch (error) {
      if (axios.isAxiosError(error))
        toast.error(error.response?.data?.message ?? "Failed to create task");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: {
    title: string;
    description?: string;
  }) => {
    if (!editingTask) return;
    setIsSubmitting(true);
    try {
      await updateTask(editingTask.id, data);
      setEditingTask(null);
      toast.success("Task updated");
    } catch (error) {
      if (axios.isAxiosError(error))
        toast.error(error.response?.data?.message ?? "Failed to update task");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingTaskId) return;
    setIsDeleting(true);
    try {
      await deleteTask(deletingTaskId);
      setDeletingTaskId(null);
      toast.success("Task deleted");
    } catch (error) {
      if (axios.isAxiosError(error))
        toast.error(error.response?.data?.message ?? "Failed to delete task");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggle = async (id: string) => {
    setTogglingIds((prev) => new Set(prev).add(id));
    try {
      await toggleTask(id);
    } catch (error) {
      if (axios.isAxiosError(error))
        toast.error(error.response?.data?.message ?? "Failed to update task");
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } finally {
      clearAuth();
      toast.success("Logged out");
      router.push("/login");
    }
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.filter((t) => !t.completed).length;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-50">
        {/* header */}
        <header className="bg-black border-b border-white sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <span className="font-semibold text-white tracking-tight">
                Taskflow
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-1.5">
                <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-xs font-semibold text-blue-700">
                    {user?.username?.[0]?.toUpperCase()}
                  </span>
                </div>
                <span className="text-sm text-white">{user?.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm text-white hover:text-red-700 transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-8">
          {/* stats row */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">
                Total
              </p>
              <p className="text-2xl font-bold text-gray-900">{total}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-amber-600 uppercase tracking-wide font-medium mb-1">
                Pending
              </p>
              <p className="text-2xl font-bold text-amber-600">
                {pendingCount}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-green-600 uppercase tracking-wide font-medium mb-1">
                Done
              </p>
              <p className="text-2xl font-bold text-green-600">
                {completedCount}
              </p>
            </div>
          </div>

          {/* search and filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"
                />
              </svg>
              <input
                type="text"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                           placeholder:text-gray-400 bg-white"
              />
            </div>
            <div className="flex rounded-lg border border-gray-300 overflow-hidden bg-white">
              {(["all", "pending", "completed"] as StatusFilter[]).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setStatusFilter(s);
                    setPage(1);
                  }}
                  className={`px-4 py-2.5 text-sm capitalize transition-colors border-r border-gray-300 last:border-0
                              ${
                                statusFilter === s
                                  ? "bg-blue-600 text-white"
                                  : "text-gray-600 hover:bg-gray-50"
                              }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {/* progress bar — only show when there are tasks */}
          {total > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-gray-500">Overall progress</span>
                <span className="text-xs font-medium text-gray-700">
                  {Math.round((completedCount / total) * 100)}%
                </span>
              </div>
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${(completedCount / total) * 100}%` }}
                />
              </div>
            </div>
          )}
          <div className="flex font-semibold text-lg text-gray-900 mb-4 items-center gap-5">
            Create a new task
            <button
              onClick={() => setIsCreateOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium
                           px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <span className="text-lg leading-none">+</span>
              New task
            </button>
          </div>
          {/* task list */}
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse"
                >
                  <div className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-gray-200 flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-2/3" />
                      <div className="h-3 bg-gray-100 rounded w-1/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-gray-300 py-16 text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <p className="text-gray-500 text-sm font-medium">
                {search || statusFilter !== "all"
                  ? "No tasks match your filters"
                  : "No tasks yet"}
              </p>
              <p className="text-gray-400 text-xs mt-1">
                {search || statusFilter !== "all"
                  ? "Try adjusting your search or filter"
                  : "Create your first task to get started"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={handleToggle}
                  onEdit={setEditingTask}
                  onDelete={setDeletingTaskId}
                  isToggling={togglingIds.has(task.id)}
                />
              ))}
            </div>
          )}

          {/* pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm text-gray-600 bg-white border border-gray-300
                           rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="text-sm text-gray-500 bg-white border border-gray-200 px-4 py-2 rounded-lg">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-sm text-gray-600 bg-white border border-gray-300
                           rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="New task"
      >
        <TaskForm
          onSubmit={handleCreate}
          onCancel={() => setIsCreateOpen(false)}
          isLoading={isSubmitting}
          submitLabel="Create task"
        />
      </Modal>

      <Modal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        title="Edit task"
      >
        <TaskForm
          onSubmit={handleUpdate}
          onCancel={() => setEditingTask(null)}
          initialData={editingTask ?? undefined}
          isLoading={isSubmitting}
          submitLabel="Save changes"
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingTaskId}
        onClose={() => setDeletingTaskId(null)}
        onConfirm={handleDelete}
        title="Delete task"
        message="Are you sure you want to delete this task? This cannot be undone."
        isLoading={isDeleting}
      />
    </AuthGuard>
  );
}
