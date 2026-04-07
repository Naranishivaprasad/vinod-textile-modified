import { Clock, CheckCircle, XCircle, CheckCheck } from "lucide-react";

const config = {
  pending:   { label: "Pending",   icon: Clock,        cls: "badge-pending" },
  accepted:  { label: "Accepted",  icon: CheckCircle,  cls: "badge-accepted" },
  rejected:  { label: "Rejected",  icon: XCircle,      cls: "badge-rejected" },
  completed: { label: "Completed", icon: CheckCheck,   cls: "badge-completed" },
};

export default function StatusBadge({ status }) {
  const { label, icon: Icon, cls } = config[status] || config.pending;
  return (
    <span className={`inline-flex items-center gap-1 ${cls}`}>
      <Icon size={11} />{label}
    </span>
  );
}
