"use client";

import { useState } from "react";
import { adminToastError, adminToastSuccess } from "@/lib/admin-toast";

const API_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001";

export default function AutoriserPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/authorize`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        adminToastError(data.error || "Erreur.");
        return;
      }
      adminToastSuccess(`${email} est maintenant autorisé à créer un compte admin.`);
      setEmail("");
    } catch {
      adminToastError("Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-[var(--font-title)] text-2xl text-[#dba765] mb-6">
        Autoriser un nouvel administrateur
      </h2>
      <p className="text-gray-600 mb-6 max-w-xl">
        En tant que Super Admin, vous pouvez autoriser de nouvelles inscriptions. La personne pourra
        ensuite créer son compte sur la page d&apos;inscription.
      </p>
      <form onSubmit={handleSubmit} className="max-w-md">
        <input
          type="email"
          placeholder="email@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full px-4 py-3 border border-gray-300 mb-4 focus:border-[#dba765] outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-[#dba765] text-white font-medium hover:bg-[#c9944a] disabled:opacity-50"
        >
          {loading ? "Autorisation..." : "Autoriser"}
        </button>
      </form>
    </div>
  );
}
