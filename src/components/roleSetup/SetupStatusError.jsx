import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const SetupStatusError = ({ message, onRetry }) => (
  <div role="alert" className="text-center">
    <AlertCircle aria-hidden="true" className="mx-auto mb-3 h-8 w-8 text-red-500" />
    <p className="font-semibold text-foreground">{message}</p>
    <Button type="button" variant="outline" onClick={onRetry} className="mt-4">
      Try again
    </Button>
  </div>
);

export default SetupStatusError;
