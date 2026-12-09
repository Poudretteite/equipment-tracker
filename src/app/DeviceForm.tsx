"use client";

import { useActionState, useState } from "react";
import { addDevice, type DeviceFormState } from "./actions";
import type { DeviceStatus, Employee } from "@/lib/types";

export default function DeviceForm({ employees }: { employees: Employee[] }) {
  const [state, action, pending] = useActionState<DeviceFormState, FormData>(
    addDevice,
    {},
  );
  const defaults = state.values;
  const defaultStatus: DeviceStatus = defaults?.status ?? "in_stock";

  // Only used to enable the employee field; the status select is uncontrolled.
  const [status, setStatus] = useState<DeviceStatus>(defaultStatus);
  const inStock = status === "in_stock";

  return (
    <form
      action={action}
      // React resets the form after each action: keep the status in sync
      // with the restored default (submitted value on error, "in stock" on success).
      onReset={() => setStatus(defaultStatus)}
      className="device-form"
    >
      <div className="row">
        <label className="field">
          <span>Nazwa</span>
          <input name="name" defaultValue={defaults?.name} required maxLength={200} />
        </label>
        <label className="field">
          <span>Numer seryjny</span>
          <input
            name="serial_number"
            defaultValue={defaults?.serial_number}
            required
            maxLength={100}
          />
        </label>
        <label className="field">
          <span>Status</span>
          <select
            name="status"
            defaultValue={defaultStatus}
            onChange={(e) => setStatus(e.target.value as DeviceStatus)}
          >
            <option value="in_stock">W magazynie</option>
            <option value="issued">Wydany</option>
          </select>
        </label>
        <label className="field">
          <span>Pracownik</span>
          <select
            name="employee_id"
            defaultValue={defaults?.employee_id ?? ""}
            disabled={inStock}
            required={!inStock}
          >
            <option value="">{inStock ? "—" : "Wybierz pracownika"}</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.full_name}
              </option>
            ))}
          </select>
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
