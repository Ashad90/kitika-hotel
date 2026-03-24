"use client";

import { useState } from "react";
import { createAuthClient } from "better-auth/react";
import { adminToastError, adminToastSuccess } from "@/lib/admin-toast";

const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001",
});

export default function ComptePage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      adminToastError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (newPassword.length < 8) {
      adminToastError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
      });
      if (error) {
        adminToastError(error.message || "Erreur lors du changement.");
        return;
      }
      adminToastSuccess("Mot de passe modifié avec succès.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      adminToastError("Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-[var(--font-title)] text-2xl text-[#dba765] mb-6">
        Changer le mot de passe
      </h2>
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Mot de passe actuel</label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 focus:border-[#dba765] outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Nouveau mot de passe</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
            className="w-full px-4 py-2 border border-gray-300 focus:border-[#dba765] outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Confirmer le nouveau mot de passe</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={8}
            className="w-full px-4 py-2 border border-gray-300 focus:border-[#dba765] outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-[#dba765] text-white font-medium hover:bg-[#c9944a] disabled:opacity-50"
        >
          {loading ? "Enregistrement..." : "Changer le mot de passe"}
        </button>
      </form>
    </div>
  );
}
