import { motion } from "framer-motion";
import { Filter, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useApiData } from "../hooks/useApiData";

export default function Projects() {
  const { data, loading, error, setData } = useApiData("/projects");
  const { isAdmin } = useAuth();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const projects = useMemo(() => data.projects.filter((project) => project.title.toLowerCase().includes(query.toLowerCase())), [data.projects, query]);

  const addProject = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);

    try {
      const payload = {
        title: form.get("title"),
        description: form.get("description"),
        priority: form.get("priority"),
        dueDate: form.get("dueDate")
      };
      const { data: response } = await api.post("/projects", payload);
      setData({ projects: [response.project, ...data.projects] });
      toast.success("Project saved to MongoDB");
      setOpen(false);
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Could not create project");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects with momentum"
        subtitle="Search, filter, create, and scan delivery health from an elegant project cockpit."
        action={isAdmin && <button className="primary-button" onClick={() => setOpen(true)}><Plus size={18} /> New project</button>}
      />
      <div className="toolbar">
        <label className="search-box wide"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects..." /></label>
        <button className="secondary-button"><Filter size={17} /> Filter</button>
      </div>
      {error && <div className="notice error">{error}</div>}
      {loading ? <div className="skeleton-grid"><span /><span /><span /></div> : projects.length ? (
        <div className="project-grid">
          {projects.map((project, index) => (
            <motion.article className="project-card" key={project._id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }}>
              <div className="project-card-head">
                <span className={`priority ${project.priority.toLowerCase()}`}>{project.priority}</span>
                <span>{project.status}</span>
              </div>
              <h2>{project.title}</h2>
              <p>{project.description}</p>
              <div className="progress-wrap"><span style={{ width: `${project.progress}%` }} /></div>
              <div className="project-meta">
                <strong>{project.progress}% complete</strong>
                <small>Due {new Date(project.dueDate).toLocaleDateString()}</small>
              </div>
              <div className="avatar-row">
                {project.teamMembers?.slice(0, 4).map((member) => <img key={member.id || member._id} src={member.avatar} alt={member.name} />)}
              </div>
            </motion.article>
          ))}
        </div>
      ) : <EmptyState title="No projects found" text="Adjust search terms or create a fresh initiative." />}
      <Modal open={open} title="Create project" onClose={() => setOpen(false)}>
        <form className="stack-form" onSubmit={addProject}>
          <label>Title<input name="title" required placeholder="Mobile onboarding polish" /></label>
          <label>Description<textarea name="description" required placeholder="What does success look like?" /></label>
          <label>Priority<select name="priority"><option>Medium</option><option>High</option><option>Critical</option><option>Low</option></select></label>
          <label>Due date<input name="dueDate" type="date" required /></label>
          <button className="primary-button" disabled={saving}>{saving ? "Saving..." : "Create project"}</button>
        </form>
      </Modal>
    </>
  );
}
