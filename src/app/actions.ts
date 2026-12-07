"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: boolean };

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

// TODO: validate with zod, insert into "devices", revalidatePath("/").
export async function addDevice(
  prev: FormState,
  formData: FormData,
): Promise<FormState> {
  void prev;
  void formData;
  return { error: "Dodawanie nie jest jeszcze zaimplementowane." };
}
