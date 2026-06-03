import { Clock3, Pencil, Trash2 } from "lucide-react";
import CategoryBadge from "./CategoryBadge.jsx";
import { formatDuration } from "../utils/date.js";

export default function EffortItem({ effort, onEdit, onDelete }) {
  return (
    <article className="effort-item">
      <div className="effort-item-top">
        <h3>{effort.description}</h3>
        <CategoryBadge category={effort.category} />
      </div>
      {effort.notes && <p className="effort-notes">{effort.notes}</p>}
      <p className="effort-time">
        <Clock3 size={15} />
        {formatDuration(effort.durationMinutes)}
      </p>
      {(onEdit || onDelete) && (
        <div className="effort-actions">
          {onEdit && (
            <button type="button" onClick={() => onEdit(effort)}>
              <Pencil size={14} />
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="delete-action"
              onClick={() => onDelete(effort)}
            >
              <Trash2 size={14} />
              Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
