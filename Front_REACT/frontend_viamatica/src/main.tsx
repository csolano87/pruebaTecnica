import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createRootRoute, createRoute, createRouter, RouterProvider, Outlet, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { api, get, token, clearSession, errorText } from "./api";
import { isAdmin, type Profile, type Menu, type Dashboard, type LoginResponse } from "./types";
import { Users, People, ImportPage, ProfilePage } from "./records";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck, Menu as MenuIcon, LogOut, LayoutDashboard, UserRound, UsersRound, Upload, Contact } from "lucide-react";
import "./style.css";
import { useProfile, ErrorBox } from "./shared";
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 15000 } } });
function Root() {
  const nav = useNavigate();
  useEffect(() => {
    const fn = () => {
      qc.clear();
      void nav({ to: "/login", search: { expired: true } });
    };
    window.addEventListener("session-ended", fn);
    return () => window.removeEventListener("session-ended", fn);
  }, [nav]);
  return <Outlet />;
}
const loginSchema = z.object({ login: z.string().min(1, "Ingrese usuario o correo"), password: z.string().min(1, "Ingrese contraseña") });
function Login() {
  const nav = useNavigate();
  const search = loginRoute.useSearch();
  const f = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
  const m = useMutation({
    mutationFn: async (d: z.infer<typeof loginSchema>) => (await api.post<LoginResponse>("/auth/login", d)).data,
    onSuccess: (d) => {
      qc.clear();
      sessionStorage.setItem("token", d.token);
      void nav({ to: isAdmin(d.user) ? "/dashboard" : "/welcome" });
    },
  });
  return (
    <div className="auth">
      <div className="auth-brand">
        <ShieldCheck size={48} />
        <h1>VIAMATICA</h1>
        <p>Administración segura de identidades y accesos.</p>
      </div>
      <main className="auth-form">
        <form className="panel" onSubmit={f.handleSubmit((d) => m.mutate(d))}>
          <span className="eyebrow">PORTAL DE ACCESO</span>
          <h1>Iniciar sesión</h1>
          <p className="muted">Ingresa tus credenciales para continuar.</p>
          {search.expired && (
            <p role="alert" className="error">
              Tu sesión expiró o fue revocada.
            </p>
          )}
          <ErrorBox error={m.error} />
          <label>
            Usuario o correo
            <input autoComplete="username" {...f.register("login")} />
            <small>{f.formState.errors.login?.message}</small>
          </label>
          <label>
            Contraseña
            <input type="password" autoComplete="current-password" {...f.register("password")} />
            <small>{f.formState.errors.password?.message}</small>
          </label>
          <button disabled={m.isPending}>{m.isPending ? "Ingresando…" : "Ingresar"}</button>
          <Link to="/forgot">¿Olvidaste tu contraseña?</Link>
        </form>
      </main>
    </div>
  );
}
function Recovery({ reset = false }: { reset?: boolean }) {
  const params = new URLSearchParams(location.search);
  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const m = useMutation({
    mutationFn: async () =>
      (
        await api.post(
          reset ? "/auth/reset-password" : "/auth/forgot-password",
          reset ? { email, token: params.get("token"), password, password_confirmation: confirmation } : { email },
        )
      ).data as { message: string },
  });
  return (
    <main className="center">
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate();
        }}
      >
        <h1>{reset ? "Nueva contraseña" : "Recuperar contraseña"}</h1>
        <ErrorBox error={m.error} />
        {m.data && <p role="status">{m.data.message}</p>}
        <label>
          Correo
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {reset && (
          <>
            <label>
              Nueva contraseña
              <input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label>
              Confirmación
              <input type="password" required value={confirmation} onChange={(e) => setConfirmation(e.target.value)} />
            </label>
          </>
        )}
        <button disabled={m.isPending || (reset && (!params.get("token") || password !== confirmation))}>Enviar</button>
        <Link to="/login">Volver al login</Link>
      </form>
    </main>
  );
}
function Shell() {
  const nav = useNavigate();
  const p = useProfile();
  const [open, setOpen] = useState(false);
  const menus = useQuery({ queryKey: ["menus"], queryFn: () => get<Menu[]>("/menus"), enabled: !!p.data });
  const logout = useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSuccess: () => {
      sessionStorage.removeItem("token");
      qc.clear();
      void nav({ to: "/login" });
    },
  });
  useEffect(() => {
    if (!token()) void nav({ to: "/login" });
  }, [nav]);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [path]);
  if (!token()) return null;
  if (p.isPending) return <main className="center">Cargando sesión…</main>;
  if (p.isError)
    return (
      <main className="center">
        <ErrorBox error={p.error} />
        <button onClick={() => p.refetch()}>Reintentar</button>
      </main>
    );
  const allowed = ["/dashboard", "/welcome", "/users", "/persons", "/import", "/profile"];
  const icons: Record<string, React.ElementType> = {
    "/dashboard": LayoutDashboard,
    "/welcome": LayoutDashboard,
    "/users": UsersRound,
    "/persons": Contact,
    "/import": Upload,
    "/profile": UserRound,
  };
  return (
    <div className="shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="logo">
          <ShieldCheck /> VIAMATICA
        </div>
        <span className="eyebrow">NAVEGACIÓN</span>
        <nav>
          {menus.data
            ?.filter((m) => allowed.includes(m.path))
            .map((m) => {
              const Icon = icons[m.path] || UserRound;
              return (
                <Link key={m.id} to={m.path} activeProps={{ className: "active" }}>
                  <Icon size={19} />
                  {m.name}
                </Link>
              );
            })}
          <ErrorBox error={menus.error} />
          {menus.isPending && <p>Cargando menú…</p>}
        </nav>
        <div className="side-bottom">
          <button className="secondary" disabled={logout.isPending} onClick={() => logout.mutate()}>
            <LogOut size={17} /> Cerrar sesión
          </button>
          <ErrorBox error={logout.error} />
        </div>
      </aside>
      {open && <button className="overlay" aria-label="Cerrar menú" onClick={() => setOpen(false)} />}
      <div className="workspace">
        <header>
          <button className="mobile secondary" aria-label="Abrir menú" onClick={() => setOpen(!open)}>
            <MenuIcon />
          </button>
          <span>Gestión de accesos</span>
          <div className="identity">
            <UserRound size={18} />
            {p.data?.user.username}
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
function Admin({ children }: { children: React.ReactNode }) {
  const p = useProfile();
  return p.data && isAdmin(p.data.user) ? <>{children}</> : <div className="panel">No tienes permisos para esta sección.</div>;
}
function Welcome() {
  const p = useProfile();
  const d = p.data;
  return (
    <>
      <h1>Bienvenido, {d?.user.person?.first_name || d?.user.username}</h1>
      <p className="muted">Resumen de tu cuenta y actividad.</p>
      <div className="cards">
        <article className="panel">
          <span>Correo</span>
          <h3>{d?.user.email}</h3>
        </article>
        <article className="panel">
          <span>Última sesión registrada</span>
          <h3>{d?.last_session ? new Date(d.last_session.started_at).toLocaleString() : "Sin registro"}</h3>
        </article>
        <article className="panel">
          <span>Intentos fallidos registrados</span>
          <h2>{d?.failed_attempts ?? 0}</h2>
        </article>
      </div>
    </>
  );
}
function DashboardPage() {
  const q = useQuery({ queryKey: ["dashboard"], queryFn: () => get<Dashboard>("/dashboard") });
  return (
    <>
      <h1>Dashboard</h1>
      <p className="muted">Indicadores de seguridad y cuentas.</p>
      <ErrorBox error={q.error} />
      {q.isPending ? (
        <p>Cargando indicadores…</p>
      ) : (
        <div className="cards">
          {(
            [
              ["Cuentas", "accounts"],
              ["Bloqueadas", "blocked"],
              ["Sesiones activas", "active_sessions"],
              ["Intentos fallidos", "failed_attempts"],
            ] as const
          ).map(([label, key]) => (
            <article className="panel metric" key={key}>
              <span>{label}</span>
              <h2>{q.data?.[key] ?? "—"}</h2>
            </article>
          ))}
        </div>
      )}
      <Welcome />
    </>
  );
}
const root = createRootRoute({ component: Root });
const loginRoute = createRoute({
  getParentRoute: () => root,
  path: "/login",
  validateSearch: (s: Record<string, unknown>) => ({ expired: s.expired === true || s.expired === "true" }),
  component: Login,
});
const shell = createRoute({ getParentRoute: () => root, id: "secure", component: Shell });
const route = (path: string, component: () => React.JSX.Element) => createRoute({ getParentRoute: () => shell, path, component });
const tree = root.addChildren([
  loginRoute,
  createRoute({
    getParentRoute: () => root,
    path: "/",
    component: () => {
      const n = useNavigate();
      useEffect(() => {
        void n({ to: token() ? "/welcome" : "/login" });
      }, [n]);
      return null;
    },
  }),
  createRoute({ getParentRoute: () => root, path: "/forgot", component: () => <Recovery /> }),
  createRoute({ getParentRoute: () => root, path: "/reset-password", component: () => <Recovery reset /> }),
  shell.addChildren([
    route("/welcome", Welcome),
    route("/dashboard", () => (
      <Admin>
        <DashboardPage />
      </Admin>
    )),
    route("/users", () => (
      <Admin>
        <Users />
      </Admin>
    )),
    route("/persons", () => (
      <Admin>
        <People />
      </Admin>
    )),
    route("/import", () => (
      <Admin>
        <ImportPage />
      </Admin>
    )),
    route("/profile", ProfilePage),
  ]),
]);
const router = createRouter({ routeTree: tree });
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={qc}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
);
