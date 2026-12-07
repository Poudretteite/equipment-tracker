import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logout } from "./actions";
import DeviceForm from "./DeviceForm";
import { createClient } from "@/lib/supabase/server";
import { STATUS_LABELS, type Device } from "@/lib/types";

export default async function Home() {
  // TODO: load devices from Supabase.
  const devices: Device[] = [];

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
        <table>
          <thead>
            <tr>
              <th>Nazwa</th>
              <th>Numer seryjny</th>
              <th>Pracownik</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((d) => (
              <tr key={d.id}>
                <td>{d.name}</td>
                <td>{d.serial_number}</td>
                <td>{d.employee ?? "—"}</td>
                <td>
                  <span className={`badge ${d.status}`}>
                    {STATUS_LABELS[d.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <DeviceForm />
      </main>
    </>
  );
}

// Reads the session cookie, so it renders at request time inside Suspense.
async function CurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Second line of defence: proxy.ts already redirects anonymous users.
  if (!user) redirect("/login");

  return <span className="muted">{user.email}</span>;
}
