import { useState, useRef, useEffect, useCallback, useMemo } from "react";

const PRIORITY_COLORS = {
  high:   "danger",
  medium: "warning",
  low:    "success",
};

const COLUMNS = [
  { key: "todo",       label: "To Do" },
  { key: "inProgress", label: "In Progress" },
  { key: "done",       label: "Done" },
];

const DEFAULT_TASKS = {
  todo:       [{ id: 1, title: "Design new logo",       priority: "high" }],
  inProgress: [{ id: 2, title: "Prepare presentation",  priority: "medium" }],
  done:       [{ id: 3, title: "Update documentation",  priority: "low" }],
};

const STORAGE_KEY = 'kanban_tasks'

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : DEFAULT_TASKS
  } catch {
    return DEFAULT_TASKS
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

/* ── Composants réutilisables ── */

function PrioritySelect({ value, onChange }) {
  return (
    <select className="form-select form-select-sm" value={value} onChange={onChange}>
      <option value="low">Low Priority</option>
      <option value="medium">Medium Priority</option>
      <option value="high">High Priority</option>
    </select>
  )
}

function Toast({ message, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [message, onClose])

  if (!message) return null

  return (
    <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 9999 }}>
      <div className="toast show align-items-center text-bg-dark border-0">
        <div className="d-flex">
          <div className="toast-body">{message}</div>
          <button type="button" className="btn-close btn-close-white me-2 m-auto" onClick={onClose} />
        </div>
      </div>
    </div>
  )
}

function TaskCard({ task, colKey, onEdit, onDelete }) {
  return (
    <div className="d-flex justify-content-between align-items-center">
      <div>
        <span className={`badge bg-${PRIORITY_COLORS[task.priority]} me-2`}>{task.priority}</span>
        <span style={{ fontSize: "0.9rem" }}>{task.title}</span>
      </div>
      <div className="d-flex gap-1">
        <button className="btn btn-sm btn-primary"  aria-label={`Modifier "${task.title}"`}  onClick={onEdit}>✎</button>
        <button className="btn btn-sm btn-danger"   aria-label={`Supprimer "${task.title}"`} onClick={onDelete}>✕</button>
      </div>
    </div>
  )
}

function EditForm({ edit, setEdit, onSave, onCancel }) {
  return (
    <div className="mt-1">
      <input
        className="form-control form-control-sm mb-2"
        value={edit.title}
        onChange={(e) => setEdit({ ...edit, title: e.target.value })}
        onKeyDown={(e) => e.key === "Enter" && onSave()}
        aria-label="Modifier le titre"
        autoFocus
      />
      <PrioritySelect
        value={edit.priority}
        onChange={(e) => setEdit({ ...edit, priority: e.target.value })}
      />
      <select
        className="form-select form-select-sm mt-2 mb-2"
        value={edit.col}
        onChange={(e) => setEdit({ ...edit, col: e.target.value })}
        aria-label="Déplacer vers la colonne"
      >
        {COLUMNS.map((c) => (
          <option key={c.key} value={c.key}>{c.label}</option>
        ))}
      </select>
      <div className="d-flex gap-1">
        <button className="btn btn-sm btn-success flex-fill" onClick={onSave}>✓ Valider</button>
        <button className="btn btn-sm btn-outline-secondary" onClick={onCancel}>✕</button>
      </div>
    </div>
  )
}

function AddTaskForm({ newTask, setNewTask, onAdd }) {
  return (
    <div className="mt-2">
      <input
        type="text"
        className="form-control form-control-sm mb-2"
        placeholder="New task title"
        value={newTask.title}
        onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
        onKeyDown={(e) => e.key === "Enter" && onAdd()}
      />
      <PrioritySelect
        value={newTask.priority}
        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
      />
      <button className="btn btn-primary btn-sm w-100 mt-2" onClick={onAdd}>
        Add Task
      </button>
    </div>
  )
}

/* ── Board principal ── */

export default function KanbanBoard() {
  const [tasks, setTasks]     = useState(loadTasks)
  const [newTask, setNewTask] = useState({ title: "", priority: "low" })
  const [edit, setEdit]       = useState(null)
  const [filter, setFilter]   = useState("all")
  const [toast, setToast]     = useState("")

  const dragging = useRef(null)
  const colRefs  = useRef({})

  const closeToast = useCallback(() => setToast(""), [])

  const updateTasks = (updater) => {
    setTasks((prev) => {
      const next = updater(prev)
      saveTasks(next)
      return next
    })
  }

  const highlight = (col, active) => {
    const el = colRefs.current[col]
    if (el) el.style.background = active ? "#b8d4f0" : "#dce8f8"
  }

  /* ── DnD ── */
  const onDragStart = (id, sourceCol) => { dragging.current = { id, sourceCol } }
  const onDragOver  = (e, col) => { e.preventDefault(); highlight(col, true) }
  const onDragLeave = (col) => highlight(col, false)

  const onDrop = (targetCol) => {
    highlight(targetCol, false)
    const { id, sourceCol } = dragging.current ?? {}
    if (!id || sourceCol === targetCol) return
    updateTasks((prev) => {
      const task = prev[sourceCol].find((t) => t.id === id)
      return {
        ...prev,
        [sourceCol]: prev[sourceCol].filter((t) => t.id !== id),
        [targetCol]: [...prev[targetCol], task],
      }
    })
    dragging.current = null
  }

  /* ── CRUD ── */
  const deleteTask = (col, id) => {
    updateTasks((prev) => ({ ...prev, [col]: prev[col].filter((t) => t.id !== id) }))
    setToast("Tâche supprimée 🗑️")
  }

  const addTask = () => {
    if (!newTask.title.trim()) return
    updateTasks((prev) => ({
      ...prev,
      todo: [...prev.todo, { id: Date.now(), title: newTask.title.trim(), priority: newTask.priority }],
    }))
    setNewTask({ title: "", priority: "low" })
    setToast("Tâche ajoutée ✓")
  }

  // title + priorité + déplacement de colonne en un seul updateTasks
  const saveEdit = (currentCol) => {
    updateTasks((prev) => {
      const updatedTask = { ...prev[currentCol].find((t) => t.id === edit.id), title: edit.title, priority: edit.priority }
      const withoutTask = (col) => prev[col].filter((t) => t.id !== edit.id)

      return edit.col === currentCol
        ? { ...prev, [currentCol]: prev[currentCol].map((t) => t.id === edit.id ? updatedTask : t) }
        : { ...prev, [currentCol]: withoutTask(currentCol), [edit.col]: [...prev[edit.col], updatedTask] }
    })
    setEdit(null)
    setToast("Tâche modifiée ✏️")
  }

  // Dérivé mémoïsé — recalculé uniquement si tasks ou filter changent
  const filteredTasks = useMemo(() =>
    Object.fromEntries(
      COLUMNS.map(({ key }) => [
        key,
        filter === "all" ? tasks[key] : tasks[key].filter((t) => t.priority === filter),
      ])
    ),
    [tasks, filter]
  )

  console.log("render")

  return (
    <div className="container py-4">
      <h2 className="text-center mb-3">Kanban Task Board</h2>

      {/* Filtres */}
      <div className="d-flex justify-content-center gap-2 mb-4">
        {["all", "low", "medium", "high"].map((p) => (
          <button
            key={p}
            className={`btn btn-sm ${
              filter === p
                ? p === "all" ? "btn-dark" : `btn-${PRIORITY_COLORS[p]}`
                : p === "all" ? "btn-outline-dark" : `btn-outline-${PRIORITY_COLORS[p]}`
            }`}
            onClick={() => setFilter(p)}
          >
            {p === "all" ? "Toutes" : p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      <div className="row g-3">
        {COLUMNS.map((col) => (
          <div
            className="col-12 col-md-4"
            key={col.key}
            onDragOver={(e) => onDragOver(e, col.key)}
            onDragLeave={() => onDragLeave(col.key)}
            onDrop={() => onDrop(col.key)}
          >
            <div
              ref={(el) => (colRefs.current[col.key] = el)}
              className="rounded p-3"
              style={{ background: "#dce8f8", minHeight: 120, transition: "background 0.15s" }}
            >
              <div className="d-flex justify-content-center align-items-center gap-2 mb-3">
                <h5 className="mb-0">{col.label}</h5>
                <span className="badge bg-secondary">{tasks[col.key].length}</span>
              </div>

              {filteredTasks[col.key].length === 0 && (
                <p className="text-center text-muted small fst-italic">Aucune tâche</p>
              )}

              {filteredTasks[col.key].map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded p-2 mb-2 shadow-sm"
                  draggable
                  onDragStart={() => onDragStart(task.id, col.key)}
                  style={{ cursor: "grab" }}
                >
                  {edit?.id === task.id ? (
                    <EditForm
                      edit={edit}
                      setEdit={setEdit}
                      onSave={() => saveEdit(col.key)}
                      onCancel={() => setEdit(null)}
                    />
                  ) : (
                    <TaskCard
                      task={task}
                      colKey={col.key}
                      onEdit={() => setEdit({ id: task.id, title: task.title, priority: task.priority, col: col.key })}
                      onDelete={() => deleteTask(col.key, task.id)}
                    />
                  )}
                </div>
              ))}

              {col.key === "todo" && (
                <AddTaskForm newTask={newTask} setNewTask={setNewTask} onAdd={addTask} />
              )}
            </div>
          </div>
        ))}
      </div>

      <Toast message={toast} onClose={closeToast} />
    </div>
  )
}