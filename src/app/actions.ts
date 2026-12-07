"use server";

export type FormState = { error?: string; ok?: boolean };

// TODO: signInWithPassword, then redirect to "/".
export async function login(
  prev: FormState,
  formData: FormData,
): Promise<FormState> {
  void prev;
  void formData;
  return { error: "Logowanie nie jest jeszcze zaimplementowane." };
}

// TODO: signOut, then redirect to "/login".
export async function logout(): Promise<void> {}

// TODO: validate with zod, insert into "devices", revalidatePath("/").
export async function addDevice(
  prev: FormState,
  formData: FormData,
): Promise<FormState> {
  void prev;
  void formData;
  return { error: "Dodawanie nie jest jeszcze zaimplementowane." };
}
