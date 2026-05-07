import { Home, SearchX } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="not-found">
      <div className="empty-illustration"><SearchX size={42} /></div>
      <h1>404</h1>
      <p>This workspace view does not exist.</p>
      <Link className="primary-button" to="/dashboard"><Home size={18} /> Back to dashboard</Link>
    </main>
  );
}
