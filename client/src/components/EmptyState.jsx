import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function EmptyState({
  title = "Nothing here yet",
  description = "Your efforts will appear here once you add them.",
  showAction = false,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Sparkles size={22} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {showAction && (
        <Link to="/add" className="text-link">
          Add your first effort
        </Link>
      )}
    </div>
  );
}
