import { AlertCircle, CheckCircle2 } from "lucide-react";

/** A form's success or error line, from a useActionStatus status. */
const StatusMessage = ({ status, spacing = "mt-3" }) => (
  <>
    {status.message && (
      <p role="status" className={`${spacing} inline-flex items-center gap-1 text-xs text-green-600`}>
        <CheckCircle2 size={14} />
        {status.message}
      </p>
    )}
    {status.error && (
      <p role="alert" className={`${spacing} inline-flex items-center gap-1 text-xs text-red-600`}>
        <AlertCircle size={14} />
        {status.error}
      </p>
    )}
  </>
);

export default StatusMessage;
