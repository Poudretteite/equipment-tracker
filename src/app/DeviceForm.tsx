"use client";

import { useActionState, useEffect, useRef } from "react";
import { addDevice, type FormState } from "./actions";

export default function DeviceForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    addDevice,
    {},
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="device-form">
      <h2>Dodaj urządzenie</h2>
      <div className="row">
        <input name="name" placeholder="Nazwa" required />
        <input name="serial_number" placeholder="Numer seryjny" required />
        <input name="employee" placeholder="Pracownik" />
        <select name="status" defaultValue="in_stock">
          <option value="in_stock">W magazynie</option>
          <option value="issued">Wydany</option>
        </select>
        <button type="submit" disabled={pending}>
          {pending ? "Dodawanie…" : "Dodaj"}
        </button>
      </div>
      {state.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
