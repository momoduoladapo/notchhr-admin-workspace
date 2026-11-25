import { AlertCircle, RefreshCw } from "lucide-react";
import { clsx } from "clsx";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message = "An error occurred while loading data. Please try again.",
  onRetry,
  compact = false,
  className,
}: ErrorStateProps) {
  if (compact) {
    return (
      <div className={clsx("flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700", className)}>
        <AlertCircle size={16} className="shrink-0" />
        <span className="flex-1">{message}</span>
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1 font-medium underline-offset-2 hover:underline"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={clsx("flex flex-col items-center justify-center gap-4 rounded-xl border border-red-100 bg-red-50 px-6 py-12 text-center", className)}>
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
        <AlertCircle size={28} className="text-red-500" />
      </div>
      <div>
        <p className="text-base font-semibold text-gray-800">{title}</p>
        <p className="mt-1 text-sm text-gray-500">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 active:scale-95"
          style={{ backgroundColor: "var(--c-purple)" }}
        >
          <RefreshCw size={15} />
          Try again
        </button>
      )}
    </div>
  );
}
