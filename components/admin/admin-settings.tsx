"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateAdminProfile, type AdminProfileState } from "@/app/admin/actions";

type AdminSettingsProps = {
  adminName: string;
  adminEmail: string;
};

const initialState: AdminProfileState = {
  success: false,
  message: "",
};

function SaveButton() {
  const { pending } = useFormStatus();

  return (
    <button className="admin-primary-button" type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save changes"}
    </button>
  );
}

export function AdminSettings({ adminName, adminEmail }: AdminSettingsProps) {
  const [state, formAction] = useActionState(updateAdminProfile, initialState);

  return (
    <section className="portal-view" aria-labelledby="settings-heading">
      <div className="view-actions">
        <div>
          <h2 id="settings-heading">Settings</h2>
          <p>Manage the name shown across your admin workspace.</p>
        </div>
      </div>

      <div className="settings-grid">
        <form className="admin-panel settings-card" action={formAction}>
          <div className="settings-card__heading">
            <p>Administrator profile</p>
            <h3>Your account details</h3>
          </div>

          <label>
            Display name
            <input
              name="display_name"
              type="text"
              defaultValue={adminName}
              minLength={2}
              maxLength={80}
              autoComplete="name"
              required
            />
          </label>

          <label>
            Email address
            <input type="email" value={adminEmail} disabled readOnly />
            <small>Your sign-in email is managed in Supabase Authentication.</small>
          </label>

          <div className="settings-card__actions">
            <SaveButton />
            <p
              className={`settings-message${state.message && !state.success ? " settings-message--error" : ""}`}
              role="status"
              aria-live="polite"
            >
              {state.message}
            </p>
          </div>
        </form>

        <aside className="admin-panel settings-note">
          <p>Business information</p>
          <h3>Public contact details</h3>
          <p>
            Phone numbers, email and address remain code-managed while the final business contact
            details are being confirmed.
          </p>
        </aside>
      </div>
    </section>
  );
}
