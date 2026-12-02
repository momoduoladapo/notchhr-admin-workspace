import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { Button } from "./ui/button";

// The router numbers each in-app history entry, starting from 0 in a new tab.
const historyIndex = (): number => window.history.state?.idx ?? 0;

// Entries below this index are sign-in screens, which Back must not return to.
const FLOOR_KEY = "notchhr-history-floor";
const readFloor = () => Number(sessionStorage.getItem(FLOOR_KEY)) || 0;

// Keep the floor current. Runs on every route, including sign-in.
export function useBackHistoryFloor(isAuthRoute: boolean) {
  const location = useLocation();
  useEffect(() => {
    if (isAuthRoute) sessionStorage.setItem(FLOOR_KEY, String(historyIndex() + 1));
    else if (historyIndex() === 0) sessionStorage.removeItem(FLOOR_KEY);
  }, [isAuthRoute, location.key]);
}

// Where Back goes when the page was opened directly and has no in-app history.
function parentPath(path: string): string | null {
  const [section, id, child] = path.split("/").filter(Boolean);
  if (section === "dashboard") return null;
  if (!section || section === "employee" || section === "subscription") return "/dashboard";
  if (section === "attendance") return id && id !== "attendance-dashboard" ? "/attendance/attendance-dashboard" : "/dashboard";
  if (child) return `/${section}/${id}`;
  if (section === "departments") return "/department";
  if (id && section !== "employees") return `/${section}`;
  return "/employee";
}

export function BackButton({ showLabel = false, className = "" }: { showLabel?: boolean; className?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasHistory = historyIndex() > readFloor();
  const fallback = parentPath(location.pathname);

  return (
    <Button
      type="button"
      variant="soft"
      size={showLabel ? "sm" : "icon"}
      className={`flex-shrink-0 rounded-full font-['Poppins'] text-[11px] ${showLabel ? "px-3" : "size-8"} ${className}`}
      disabled={!hasHistory && !fallback}
      onClick={() => {
        if (hasHistory) navigate(-1);
        else if (fallback) navigate(fallback, { replace: true });
      }}
      aria-label="Go back to the previous page"
      title="Back"
    >
      <ArrowLeft /> {showLabel && "Back"}
    </Button>
  );
}
