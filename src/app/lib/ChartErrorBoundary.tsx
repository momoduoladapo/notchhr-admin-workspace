import React from "react";

interface State { error: boolean }

export class ChartErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  state: State = { error: false };

  static getDerivedStateFromError(): State {
    return { error: true };
  }

  render() {
    if (this.state.error) {
      return this.props.fallback ?? (
        <div className="w-full h-full flex items-center justify-center opacity-30 text-xs text-muted-foreground select-none">
          Chart unavailable in preview
        </div>
      );
    }
    return this.props.children;
  }
}
