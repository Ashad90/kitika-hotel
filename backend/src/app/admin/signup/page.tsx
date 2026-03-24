"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAuthClient } from "better-auth/react";
import Link from "next/link";

const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001",
});

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        callbackURL: "/admin/login",
      });
      if (error) {
        setError(error.message || "Inscription refusée. Votre email doit être autorisé par le Super Admin.");
        return;
      }
      setSuccess(true);
    } catch {
      setError("Erreur d'inscription");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9f9f9] px-4">
        <div className="kitika-form-card w-full max-w-md p-8 text-center">
          <h2 className="font-[var(--font-title)] text-xl text-[#dba765] mb-4">
            Demande envoyée
          </h2>
          <p className="text-gray-600 mb-6">
            Votre demande d&apos;accès administrateur a été envoyée. Le Super Admin doit l&apos;autoriser.
          </p>
          <Link href="/admin/login" className="text-[#dba765] hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9f9f9] px-4">
      <div className="kitika-form-card w-full max-w-md p-8">
        <h1 className="font-[var(--font-title)] text-2xl text-[#dba765] mb-2 text-center">
          Demande d&apos;accès Admin
        </h1>
        <p className="text-gray-600 text-center mb-8 text-sm">
          Seul le Super Admin peut autoriser votre inscription.
        </p>
        <form onSubmit={handleSignup} className="space-y-4">
          <input
            type="text"
            placeholder="Nom"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="kitika-field w-full px-4 py-3 border border-gray-300 focus:border-[#dba765] outline-none"
          />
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
            minLength={8}
            className="kitika-field w-full px-4 py-3 border border-gray-300 focus:border-[#dba765] outline-none"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="kitika-field w-full py-3 bg-[#dba765] text-white font-medium hover:bg-[#c9944a] disabled:opacity-50"
          >
            {loading ? "Envoi..." : "Demander l&apos;accès"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          <Link href="/admin/login" className="text-[#dba765] hover:underline">
            Déjà un compte ? Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
