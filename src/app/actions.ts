"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { DeviceStatus } from "@/lib/types";

export type FormState = { error?: string; ok?: boolean };

// Submitted values are returned on error, because React resets the form
// after every action and the user would otherwise lose what they typed.
export type DeviceFormValues = {
  name: string;
  serial_number: string;
  employee: string;
  status: DeviceStatus;
};
export type DeviceFormState = FormState & { values?: DeviceFormValues };

const loginSchema = z.object({
  email: z.email("Podaj poprawny adres e-mail."),
  password: z.string().min(1, "Podaj hasło."),
});

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  // Same message for unknown e-mail and wrong password,
  // so the form does not reveal which accounts exist.
  if (error) return { error: "Nieprawidłowy e-mail lub hasło." };

  redirect("/");
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// Mirrors the CHECK constraints in the devices migration, so the user gets
// a clear message instead of a database error.
const deviceSchema = z
  .object({
    name: z.string().trim().min(1, "Podaj nazwę urządzenia.").max(200),
    serial_number: z.string().trim().min(1, "Podaj numer seryjny.").max(100),
    employee: z
      .string()
      .trim()
      .max(200)
      .transform((v) => (v === "" ? null : v)),
    status: z.enum(["issued", "in_stock"], "Wybierz status."),
  })
  .refine((d) => d.status !== "issued" || d.employee !== null, {
    message: "Wydane urządzenie musi mieć przypisanego pracownika.",
  })
  .transform((d) =>
    // A device in stock has no employee (also enforced by the database).
    d.status === "in_stock" ? { ...d, employee: null } : d,
  );

export async function addDevice(
  _prev: DeviceFormState,
  formData: FormData,
): Promise<DeviceFormState> {
  const values: DeviceFormValues = {
    name: String(formData.get("name") ?? ""),
    serial_number: String(formData.get("serial_number") ?? ""),
    // The employee field is disabled (and not submitted) for "in stock".
    employee: String(formData.get("employee") ?? ""),
    status: formData.get("status") === "issued" ? "issued" : "in_stock",
  };

  const parsed = deviceSchema.safeParse({
    ...values,
    status: formData.get("status"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("devices").insert(parsed.data);

  if (error) {
    if (error.code === "23505") {
      return {
        error: "Urządzenie o tym numerze seryjnym już istnieje.",
        values,
      };
    }
    console.error("Failed to add device:", error);
    return { error: "Nie udało się zapisać urządzenia.", values };
  }

  revalidatePath("/");
  return { ok: true };
}
