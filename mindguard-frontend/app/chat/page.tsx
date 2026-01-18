"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ChatPage() {
  const router = useRouter();

  const [mood, setMood] = useState("");
  const [text, setText] = useState("");
  const [risk, setRisk] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔐 Protect chat page: must be logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("http://localhost:5000/student/login-check", {
          credentials: "include",
        });
        
        if (!res.ok) {
          router.push("/student/login");
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        router.push("/student/login");
      }
    };
    
    checkAuth();
  }, [router]);

  const handleSubmit = async () => {
    setError("");
    setRisk(null);

    if (!text.trim()) {
      setError("Please enter how you are feeling.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/checkin", {
        method: "POST",
        credentials: "include", // 🚨 REQUIRED
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mood,
          text,
        }),
      });

      // 🚫 Admin trying to analyze text
      if (res.status === 401) {
        setError(
          "You are logged in as admin. Student analysis is not allowed."
        );
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError("Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      setRisk(data.risk);
    } catch (err) {
      setError("Backend not reachable.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 border rounded-lg">
      <h1 className="text-2xl font-bold mb-4 text-center">
        MindGuard – Daily Check-in
      </h1>

      <label className="block mb-2 font-medium">Mood</label>
      <select
        value={mood}
        onChange={(e) => setMood(e.target.value)}
        className="w-full p-2 border rounded mb-4"
      >
        <option value="">Select mood</option>
        <option value="happy">🙂 Happy</option>
        <option value="neutral">😐 Neutral</option>
        <option value="sad">😞 Sad</option>
      </select>

      <label className="block mb-2 font-medium">
        How are you feeling today?
      </label>
      <textarea
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full p-2 border rounded mb-4"
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full bg-black text-white p-2 rounded"
      >
        {loading ? "Analyzing..." : "Submit"}
      </button>

      {/* ❌ Error message */}
      {error && (
        <p className="text-red-600 text-sm mt-4 text-center">
          {error}
        </p>
      )}

      {/* ✅ Risk-based response */}
      {risk && (
        <div className="mt-6 text-center">
          {risk === "LOW" && (
            <p className="text-green-600">
              You seem to be doing okay. Take care 💚
            </p>
          )}

          {risk === "MEDIUM" && (
            <p className="text-orange-600">
              You may be feeling stressed or overwhelmed. Consider taking a
              break or talking to someone you trust.
            </p>
          )}

          {risk === "HIGH" && (
            <div className="text-red-600">
              <p>
                We’re concerned about you. Please seek immediate support.
              </p>
              <p className="font-bold mt-2">
                📞 Emergency Helpline (India): 9152987821
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
