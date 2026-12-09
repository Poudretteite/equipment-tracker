import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logout } from "./actions";
import DeviceFilters from "./DeviceFilters";
import DeviceForm from "./DeviceForm";
import EmployeeForm from "./EmployeeForm";
import { hasFilters, parseFilters } from "@/lib/filters";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABELS, type Device, type Employee } from "@/lib/types";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <header className="topbar">
        <h1>Ewidencja sprzętu</h1>
        <div className="user">
          <Suspense>
            <CurrentUser />
          </Suspense>
          <form action={logout}>
            <button type="submit">Wyloguj</button>
          </form>
        </div>
      </header>

      <main>
        {/* Native disclosure: keyboard accessible and works without JavaScript */}
        <details className="add-panel">
          <summary>Dodaj urządzenie</summary>
          <Suspense fallback={<p className="muted">Wczytywanie…</p>}>
            <AddDeviceForm />
          </Suspense>
        </details>

        <details className="add-panel">
          <summary>Dodaj pracownika</summary>
          <EmployeeForm />
        </details>

        <Suspense fallback={<div className="filters" aria-hidden />}>
          <DeviceFilters />
        </Suspense>

        <table className="devices">
          <thead>
            <tr>
              <th scope="col">Nazwa</th>
              <th scope="col">Numer seryjny</th>
              <th scope="col">Pracownik</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <Suspense fallback={<TableMessage>Wczytywanie…</TableMessage>}>
            <DeviceRows searchParams={searchParams} />
          </Suspense>
        </table>
      </main>
    </>
  );
}

// Reads the session cookie, so it renders at request time inside Suspense.
async function CurrentUser() {
  const supabase = await createClient();
  // Verifies the JWT locally (cached signing keys), no Auth server round trip.
  const { data } = await supabase.auth.getClaims();

  // Second line of defence: proxy.ts already redirects anonymous users.
  if (!data) redirect("/login");

  return <span className="muted user-email">{data.claims.email}</span>;
}

// Loads the employees for the form's list on the server.
async function AddDeviceForm() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("employees")
    .select("id, full_name")
    .order("full_name")
    .overrideTypes<Employee[], { merge: false }>();

  if (error) {
    console.error("Failed to load employees:", error.code, error.message);
    return <p className="error">Nie udało się wczytać listy pracowników.</p>;
  }

  return <DeviceForm employees={data} />;
}

async function DeviceRows({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const filters = parseFilters(await searchParams);
  const supabase = await createClient();

  let query = supabase
    // The view adds the employee's name, so search can match it too.
    .from("devices_with_employee")
    .select("id, name, serial_number, employee_id, employee, status, created_at")
    .order("created_at", { ascending: false });

  if (filters.q) {
    // Case-insensitive match in any text column. The value is sanitized in
    // parseFilters and quoted, so it cannot break the filter syntax.
    const pattern = `"%${filters.q}%"`;
    query = query.or(
      `name.ilike.${pattern},serial_number.ilike.${pattern},employee.ilike.${pattern}`,
    );
  }
  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  const { data, error } = await query.overrideTypes<
    Device[],
    { merge: false }
  >();

  if (error) {
    console.error("Failed to load devices:", error.code, error.message);
    return (
      <TableMessage className="error">
        Nie udało się wczytać urządzeń.
      </TableMessage>
    );
  }

  if (data.length === 0 && hasFilters(filters)) {
    return <TableMessage>Brak urządzeń spełniających kryteria.</TableMessage>;
  }

  return (
    <tbody>
      {data.map((d) => (
        <tr key={d.id}>
          <td className="cell-name">{d.name}</td>
          <td className="cell-serial mono">{d.serial_number}</td>
          <td className={`cell-employee${d.employee ? "" : " empty"}`}>
            {d.employee ?? "—"}
          </td>
          <td className="cell-status">
            <span className={`badge ${d.status}`}>
              {STATUS_LABELS[d.status]}
            </span>
          </td>
        </tr>
      ))}
    </tbody>
  );
}

function TableMessage({
  children,
  className = "muted",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <tbody>
      <tr>
        <td colSpan={4} className={className}>
          {children}
        </td>
      </tr>
    </tbody>
  );
}
