import { logout } from "./actions";
import DeviceForm from "./DeviceForm";
import { STATUS_LABELS, type Device } from "@/lib/types";

export default async function Home() {
  // TODO: check the user (redirect to /login) and load devices from Supabase.
  const devices: Device[] = [];

  return (
    <main>
      <header className="topbar">
        <h1>Ewidencja sprzętu</h1>
        <form action={logout}>
          <button type="submit">Wyloguj</button>
        </form>
      </header>

      {devices.length === 0 ? (
        <p className="muted">Brak urządzeń. Dodaj pierwsze poniżej.</p>
      ) : (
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
      )}

      <DeviceForm />
    </main>
  );
}
