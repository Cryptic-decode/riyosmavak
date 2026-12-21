"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { loginAdmin, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = { message: "" };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button className="button button--dark admin-login__submit" type="submit" disabled={pending}>
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

export function LoginForm() {
  const [state, action] = useActionState(loginAdmin, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form className="admin-login__form" action={action}>
      <label>
        Email address
        <input
          name="email"
          type="email"
          autoComplete="username"
          placeholder="admin@example.com"
          required
        />
      </label>

      <label>
        Password
        <span className="password-field">
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </span>
      </label>

      <SubmitButton />
      <p className="admin-form-status" role="status" aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}
