import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="narrow">
      <h1>Ewidencja sprzętu</h1>
      <p className="muted">Zaloguj się, aby zobaczyć listę urządzeń.</p>
      <LoginForm />
    </main>
  );
}
