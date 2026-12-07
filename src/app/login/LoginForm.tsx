"use client";

import { useActionState } from "react";
import { login, type FormState } from "../actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    login,
    {},
  );

  return (
    <form action={action} className="stack">
      <input name="email" type="email" placeholder="name@company.com" required />
      <input name="password" type="password" placeholder="Hasło" required />
      <button type="submit" disabled={pending}>
        {pending ? "Logowanie…" : "Zaloguj się"}
      </button>
      {state.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
