import React, { useState } from "react";
import PasswordField from "../../components/PasswordField";
import { useAuth } from "../../contexts/AuthContext";
import { AuthService } from "../../services/authService";

const EMPTY = { current: "", next: "", confirm: "" };

export default function ChangePassword() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof EMPTY, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
    setSaved(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.next !== form.confirm) {
      setError("The two new passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await AuthService.changePassword(form.current, form.next);
      setForm(EMPTY);
      setSaved(true);
      await refreshUser();
    } catch (err) {
      setError((err as { message?: string })?.message ?? "Your password could not be changed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 sm:mt-8 bg-white rounded-xl border border-slate-100 shadow-sm p-6">
      <h2 className="text-base font-semibold text-brand-navy mb-1">Change password</h2>
      {user?.mustChangePassword && (
        <p role="alert" className="text-sm text-red-600 mb-2">
          The office set a temporary password for you. Choose your own to continue.
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-w-md">
        <PasswordField id="pw-current" label="Current password" autoComplete="current-password" value={form.current} onChange={(v) => set("current", v)} />
        <PasswordField id="pw-new" label="New password" autoComplete="new-password" value={form.next} onChange={(v) => set("next", v)}
          hint="At least 10 characters, with a small letter and a number." />
        <PasswordField id="pw-confirm" label="Confirm new password" autoComplete="new-password" value={form.confirm} onChange={(v) => set("confirm", v)} />
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {saved && <p role="status" className="text-sm text-green-700">Your password has been changed.</p>}
        <button
          type="submit"
          disabled={busy}
          className="px-5 min-h-[44px] bg-brand-navy text-white text-sm font-semibold rounded-lg hover:bg-brand-gold hover:text-brand-navy transition-colors disabled:opacity-40"
        >
          {busy ? "Saving..." : "Change password"}
        </button>
      </form>
    </div>
  );
}
