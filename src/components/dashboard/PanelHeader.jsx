import { Link } from "react-router-dom";

/** A dashboard panel's title, an optional badge, and a link to see everything. */
export default function PanelHeader({ id, title, Icon, badge, linkTo, linkLabel }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-primary" aria-hidden="true" />}
        <h2 id={id} className="text-base font-bold text-foreground">
          {title}
        </h2>
        {badge}
      </div>
      {linkTo && (
        <Link to={linkTo} className="shrink-0 text-sm font-medium text-primary hover:underline">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
