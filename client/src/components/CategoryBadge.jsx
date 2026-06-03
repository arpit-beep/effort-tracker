export default function CategoryBadge({ category }) {
  return (
    <span className={`category-badge category-${category.toLowerCase()}`}>
      <span className="category-dot" />
      {category}
    </span>
  );
}
