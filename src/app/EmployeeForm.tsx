"use client";

import { useActionState } from "react";
import { addEmployee, type EmployeeFormState } from "./actions";

export default function EmployeeForm() {
  const [state, action, pending] = useActionState<EmployeeFormState, FormData>(
    addEmployee,
    {},
  );

  return (
    <form action={action} className="add-form employee-form">
      <div className="row">
        <label className="field">
          <span>Imię i nazwisko</span>
          <input
            name="full_name"
            defaultValue={state.values?.full_name}
            required
            maxLength={200}
            autoComplete="off"
          />
        </label>
        <button type="submit" disabled={pending}>
          {pending ? "Dodawanie…" : "Dodaj"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
    </form>
  );
}
