import { Mail, ShieldCheck, UserPlus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useApiData } from "../hooks/useApiData";

export default function Team() {
  const { data } = useApiData("/users");

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Team access and performance"
        subtitle="Manage collaborators, roles, skills, and project access from one responsive view."
        action={<button className="primary-button"><UserPlus size={18} /> Invite member</button>}
      />
      <div className="team-grid">
        {data.users.map((member) => (
          <article className="member-card" key={member.id || member._id}>
            <img src={member.avatar} alt={member.name} />
            <h2>{member.name}</h2>
            <p>{member.title}</p>
            <div className="member-actions">
              <span><ShieldCheck size={15} /> {member.role}</span>
              <span><Mail size={15} /> {member.email}</span>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
