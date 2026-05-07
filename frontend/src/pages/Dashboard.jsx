import { BarChart3, CheckCircle2, Clock3, FolderKanban } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useApiData } from "../hooks/useApiData";

const colors = ["#2f8cff", "#37d5a7", "#f7b955", "#ff6b6b"];

export default function Dashboard() {
  const { data } = useApiData("/analytics");

  return (
    <>
      <PageHeader
        eyebrow="Command center"
        title="Recruiter-ready project intelligence"
        subtitle="A polished real-time view of delivery health, priorities, and team performance."
      />
      <div className="stats-grid">
        <StatCard icon={FolderKanban} label="Total projects" value={data.stats.totalProjects} delta="+18% this sprint" />
        <StatCard icon={CheckCircle2} label="Completed tasks" value={data.stats.completedTasks} tone="green" delta="Quality trend up" />
        <StatCard icon={Clock3} label="Pending tasks" value={data.stats.pendingTasks} tone="amber" delta="6 due soon" />
        <StatCard icon={BarChart3} label="Overdue tasks" value={data.stats.overdueTasks} tone="red" delta="Needs attention" />
      </div>
      <section className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-head"><h2>Team Performance</h2><span>Live velocity</span></div>
          <ResponsiveContainer width="100%" height={310}>
            <BarChart data={data.productivity}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="completed" radius={[8, 8, 0, 0]} fill="#2f8cff" />
              <Bar dataKey="active" radius={[8, 8, 0, 0]} fill="#37d5a7" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <div className="panel-head"><h2>Task Mix</h2><span>Status split</span></div>
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie data={data.statusCounts} innerRadius={64} outerRadius={98} paddingAngle={4} dataKey="value">
                {data.statusCounts.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="legend-row">
            {data.statusCounts.map((item, index) => <span key={item.name}><i style={{ background: colors[index] }} />{item.name}</span>)}
          </div>
        </div>
      </section>
      <section className="panel activity-panel">
        <div className="panel-head"><h2>Recent Activity</h2><span>Audit trail</span></div>
        {data.activities.map((activity) => (
          <div className="activity-item" key={activity._id}>
            <img src={activity.actor?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${activity.actor?.name}`} alt="" />
            <div><strong>{activity.message}</strong><small>{new Date(activity.createdAt).toLocaleString()}</small></div>
          </div>
        ))}
      </section>
    </>
  );
}
