import { Link } from "react-router-dom";
import { Zap, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#FFF6ED] flex items-center justify-center p-6">
      <div className="clay-card bg-white p-10 max-w-md w-full text-center space-y-5">
        <div
          className="w-14 h-14 rounded-2xl bg-[#F3EFFF] flex items-center justify-center mx-auto"
          style={{
            boxShadow: "inset 2px 2px 5px rgba(255,255,255,0.8), 2px 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <Zap className="w-7 h-7 text-[#7C6FF7]" />
        </div>
        <h1 className="text-4xl font-black text-gray-800">404</h1>
        <p className="text-sm text-gray-500 font-medium">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="clay-btn inline-flex items-center gap-2 px-6 py-3 bg-[#7C6FF7] text-white text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
}
