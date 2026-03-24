"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAuthClient } from "better-auth/react";
import Link from "next/link";

const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001",
});

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
        callbackURL: "/admin/dashboard",
      });
      if (error) {
        setError(error.message || "Erreur de connexion");
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9f9f9] px-4">
      <div className="kitika-form-card w-full max-w-md p-8">
        <h1 className="font-[var(--font-title)] text-2xl text-[#dba765] mb-2 text-center">
          Kitika Hotel
        </h1>
        <p className="text-gray-600 text-center mb-8">Administration</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="kitika-field w-full px-4 py-3 border border-gray-300 focus:border-[#dba765] outline-none"
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="kitika-field w-full px-4 py-3 border border-gray-300 focus:border-[#dba765] outline-none"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="kitika-field w-full py-3 bg-[#dba765] text-white font-medium hover:bg-[#c9944a] disabled:opacity-50"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          <Link href="/admin/signup" className="text-[#dba765] hover:underline">
            Créer un compte (sur autorisation Super Admin)
          </Link>
        </p>
      </div>
    </div>
  );
}
