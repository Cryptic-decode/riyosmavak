"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { signOutAdmin } from "@/app/admin/actions";

function ConfirmButton() {
  const { pending } = useFormStatus();

  return (
    <button className="admin-dialog__confirm" type="submit" disabled={pending}>
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}

export function SignOutButton() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button className="admin-sign-out" type="button" onClick={() => dialogRef.current?.showModal()}>
        Sign out
      </button>

      <dialog className="admin-dialog admin-dialog--confirm" ref={dialogRef} aria-labelledby="sign-out-title" aria-describedby="sign-out-description">
        <form action={signOutAdmin}>
          <p className="admin-kicker">Confirm sign out</p>
          <h2 id="sign-out-title">Leave the admin workspace?</h2>
          <p id="sign-out-description">You will need to enter your account details to return.</p>
          <div className="admin-dialog__actions">
            <button type="button" onClick={() => dialogRef.current?.close()}>
              Cancel
            </button>
            <ConfirmButton />
          </div>
        </form>
      </dialog>
    </>
  );
}
