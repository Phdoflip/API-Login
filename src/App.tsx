import React, { useState, useEffect } from "react";
import "./App.css";

type AuthResponse = {
  accessToken: string;
  refreshToken?: string;
  firstName: string;
  lastName: string;
  username?: string;
  email?: string;
  image?: string;
};

export default function App(): JSX.Element {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<AuthResponse | null>(null);

  useEffect(() => {
    // tenta recuperar sessão existente
    const firstName = localStorage.getItem("firstName");
    const lastName = localStorage.getItem("lastName");
    const accessToken = localStorage.getItem("accessToken");
    if (firstName && lastName && accessToken) {
      setUser({
        firstName,
        lastName,
        accessToken,
        refreshToken: localStorage.getItem("refreshToken") || undefined,
      });
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      alert("Preencha usuário e senha.");
      return;
    }

    setLoading(true);
    try {
      const resp = await fetch("https://dummyjson.com/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, expiresInMins: 60 }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        alert("❌ Falha no login: " + (data.message || "Usuário ou senha inválidos"));
      } else {
        // salva apenas os campos solicitados
        localStorage.setItem("accessToken", data.accessToken);
        if (data.refreshToken) localStorage.setItem("refreshToken", data.refreshToken);
        localStorage.setItem("firstName", data.firstName);
        localStorage.setItem("lastName", data.lastName);

        setUser({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          firstName: data.firstName,
          lastName: data.lastName,
        });

        alert(`✅ Login bem-sucedido! Bem-vindo ${data.firstName} ${data.lastName}`);
      }
    } catch (err) {
      console.error(err);
      alert("Erro de rede ao tentar login!");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("firstName");
    localStorage.removeItem("lastName");
    setUser(null);
    setUsername("");
    setPassword("");
  };

  // NOTE: wrapper usa className="app-root" (não id)
  return (
    <div className="app-root background-animated">
      <div className="card">
        {!user ? (
          <>
            <h1>Login</h1>
            <form onSubmit={handleLogin} className="form">
              <label>Usuário</label>
              <input
                type="text"
                value={username}
                placeholder="Digite seu usuário"
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />

              <label>Senha</label>
              <input
                type="password"
                value={password}
                placeholder="Digite sua senha"
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />

              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 8 }}>
                <button type="submit" disabled={loading}>
                  {loading ? "Entrando..." : "Entrar"}
                </button>
              </div>
            </form>

            <p className="read-the-docs">
              Teste: <code>kminchelle</code> / <code>0lelplR</code>
            </p>
          </>
        ) : (
          <>
            <h2>Bem-vindo!</h2>
            <p>
              {user.firstName} {user.lastName}
            </p>
            <div style={{ marginTop: "1rem" }}>
              <button className="secondary" onClick={handleLogout}>
                Sair
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
