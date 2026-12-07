"use client";

import { useRef, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const SEARCH_DELAY_MS = 300;

// Search box and status filter. State lives in the URL (?q=...&status=...),
// the server reads it and filters the query. Without JavaScript the form
// still works as a plain GET form.
export default function DeviceFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const formRef = useRef<HTMLFormElement>(null);

  const q = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? "";
  const active = q !== "" || status !== "";

  function update(name: "q" | "status", value: string) {
    const params = new URLSearchParams(searchParams);
    if (value.trim()) params.set(name, value.trim());
    else params.delete(name);
    const query = params.toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  function onSearch(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update("q", value), SEARCH_DELAY_MS);
  }

  return (
    <form
      ref={formRef}
      role="search"
      className="filters"
      onSubmit={(e) => {
        e.preventDefault();
        clearTimeout(timer.current);
        update("q", new FormData(e.currentTarget).get("q")?.toString() ?? "");
      }}
    >
      <label className="field search">
        <span>Szukaj</span>
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Nazwa, numer seryjny lub pracownik"
          maxLength={100}
          onChange={(e) => onSearch(e.target.value)}
        />
      </label>
      <label className="field">
        <span>Status</span>
        <select
          name="status"
          defaultValue={status}
          onChange={(e) => update("status", e.target.value)}
        >
          <option value="">Wszystkie</option>
          <option value="issued">Wydany</option>
          <option value="in_stock">W magazynie</option>
        </select>
      </label>
      {active && (
        <button
          type="button"
          onClick={() => {
            clearTimeout(timer.current);
            // Fields are uncontrolled, so empty them by hand.
            const form = formRef.current;
            if (form) {
              (form.elements.namedItem("q") as HTMLInputElement).value = "";
              (form.elements.namedItem("status") as HTMLSelectElement).value =
                "";
            }
            startTransition(() => router.replace(pathname, { scroll: false }));
          }}
        >
          Wyczyść
        </button>
      )}
      <span className="muted filters-status" aria-live="polite">
        {pending ? "Szukanie…" : ""}
      </span>
    </form>
  );
}
