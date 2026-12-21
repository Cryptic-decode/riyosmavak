"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main className="admin-shell admin-error-page">
      <div className="admin-state admin-state--error">
        <p className="admin-kicker">Admin workspace</p>
        <h1>Something went wrong</h1>
        <p>The admin workspace could not be loaded. Please try again.</p>
        <button className="button button--dark" type="button" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
