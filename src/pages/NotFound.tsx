import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gray-50 px-6 text-center"
      style={{ fontFamily: "Poppins, sans-serif" }}
    >
      {/* Brand mark */}
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-white"
        style={{ background: "linear-gradient(135deg, var(--c-purple), var(--c-magenta))" }}
      >
        N
      </div>

      {/* 404 headline */}
      <div>
        <p
          className="text-8xl font-extrabold leading-none tracking-tight"
          style={{ color: "var(--c-purple)" }}
        >
          404
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-gray-800">
          Page not found
        </h1>
        <p className="mt-2 max-w-sm text-sm text-gray-500">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-center gap-3 sm:flex-row">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 active:scale-95"
        >
          <ArrowLeft size={15} />
          Go back
        </button>
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:opacity-90 active:scale-95"
          style={{ backgroundColor: "var(--c-purple)" }}
        >
          Go to dashboard
        </button>
      </div>
    </div>
  );
}
