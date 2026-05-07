import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { MessageSquare, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useApiData } from "../hooks/useApiData";

const columns = ["Todo", "In Progress", "Completed", "Blocked"];

export default function Tasks() {
  const { data, loading, error, setData } = useApiData("/tasks");
  const { data: projectData } = useApiData("/projects");
  const { data: userData } = useApiData("/users");
  const { isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const grouped = useMemo(() => Object.fromEntries(columns.map((column) => [column, data.tasks.filter((task) => task.status === column)])), [data.tasks]);

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const taskId = result.draggableId;
    const status = result.destination.droppableId;
    const previousTasks = data.tasks;
    setData({ tasks: data.tasks.map((task) => task._id === taskId ? { ...task, status } : task) });
    try {
      await api.patch(`/tasks/${taskId}`, { status });
      toast.success("Task status saved to MongoDB");
    } catch (requestError) {
      setData({ tasks: previousTasks });
      toast.error(requestError.response?.data?.message || "Could not update task");
    }
  };

  const createTask = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const payload = {
        title: form.get("title"),
        description: form.get("description"),
        project: form.get("project"),
        assignee: form.get("assignee") || undefined,
        priority: form.get("priority"),
        deadline: form.get("deadline")
      };
      const { data: response } = await api.post("/tasks", payload);
      setData({ tasks: [response.task, ...data.tasks] });
      toast.success("Task saved to MongoDB");
      setOpen(false);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Could not create task");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Kanban"
        title="Drag tasks through delivery"
        subtitle="Admin can assign and move any task. Members can update their own work and comment."
        action={isAdmin && <button className="primary-button" onClick={() => setOpen(true)}><Plus size={18} /> Add task</button>}
      />
      {error && <div className="notice error">{error}</div>}
      {loading && <div className="notice">Loading tasks from MongoDB...</div>}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban">
          {columns.map((column) => (
            <Droppable droppableId={column} key={column}>
              {(provided, snapshot) => (
                <section className={`kanban-column ${snapshot.isDraggingOver ? "drag-over" : ""}`} ref={provided.innerRef} {...provided.droppableProps}>
                  <div className="kanban-head"><h2>{column}</h2><span>{grouped[column].length}</span></div>
                  {grouped[column].map((task, index) => (
                    <Draggable draggableId={task._id} index={index} key={task._id}>
                      {(dragProvided) => (
                        <article className={`task-card ${new Date(task.deadline) < new Date() && task.status !== "Completed" ? "overdue" : ""}`} ref={dragProvided.innerRef} {...dragProvided.draggableProps} {...dragProvided.dragHandleProps}>
                          <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                          <h3>{task.title}</h3>
                          <p>{task.project?.title}</p>
                          <div className="task-foot">
                            <img src={task.assignee?.avatar} alt={task.assignee?.name} />
                            <small>{new Date(task.deadline).toLocaleDateString()}</small>
                            <MessageSquare size={15} />
                          </div>
                        </article>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </section>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
      <Modal open={open} title="Create task" onClose={() => setOpen(false)}>
        <form className="stack-form" onSubmit={createTask}>
          <label>Title<input name="title" required placeholder="Prepare sprint review" /></label>
          <label>Description<textarea name="description" placeholder="Acceptance criteria and context" /></label>
          <label>Project<select name="project" required>{projectData.projects.map((project) => <option key={project._id} value={project._id}>{project.title}</option>)}</select></label>
          <label>Assignee<select name="assignee"><option value="">Unassigned</option>{userData.users.map((user) => <option key={user._id || user.id} value={user._id || user.id}>{user.name}</option>)}</select></label>
          <label>Priority<select name="priority"><option>Medium</option><option>High</option><option>Critical</option><option>Low</option></select></label>
          <label>Deadline<input name="deadline" type="date" required /></label>
          <button className="primary-button" disabled={saving}>{saving ? "Saving..." : "Create task"}</button>
        </form>
      </Modal>
    </>
  );
}
