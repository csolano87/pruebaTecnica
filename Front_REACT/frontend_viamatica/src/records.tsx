import { useState, type FormEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useReactTable, getCoreRowModel, flexRender, type ColumnDef } from "@tanstack/react-table";
import { api, get } from "./api";
import { ErrorBox, useProfile } from "./shared";
import { isAdmin, type User, type Person, type Page, type ImportRow } from "./types";
import { Plus, Search } from "lucide-react";
const usernamePattern = "(?=.*[A-Z])(?=.*[0-9])[a-zA-Z0-9]{8,20}";
const passwordPattern = "(?=.*[A-Z])(?=.*[^a-zA-Z0-9\\s])\\S{8,72}";
function Records<T extends { id: number }>({
  endpoint,
  title,
  columns,
  extra,
  sorts,
}: {
  endpoint: string;
  title: string;
  columns: ColumnDef<T>[];
  extra?: React.ReactNode;
  sorts: string[];
}) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("id");
  const [direction, setDirection] = useState("asc");
  const [status, setStatus] = useState("");
  const q = useQuery({
     queryKey: [endpoint, page, term, sort, direction, status],
  queryFn: () =>
    get<Page<T>>(endpoint, {
      page,
      per_page: 10,
      sort,
      direction,
      ...(term.trim() ? { search: term.trim() } : {}),
      ...(status ? { status } : {}),
    }),
  });
  const table = useReactTable({ data: q.data?.data || [], columns, getCoreRowModel: getCoreRowModel(), manualPagination: true, manualSorting: true, manualFiltering: true });
  return (
    <>
      <div className="page-title">
        <h1>{title}</h1>
        {extra}
      </div>
      <section className="panel">
        <form
          className="filters"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setTerm(search);
          }}
        >
          <label>
            Buscar
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar registros" />
          </label>
          <button>
            <Search size={16} /> Buscar
          </button>
          {endpoint === "/users" && (
            <label>
              Estado
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Todos</option>
                <option>ACTIVE</option>
                <option>BLOCKED</option>
                <option>INACTIVE</option>
              </select>
            </label>
          )}
          <label>
            Orden
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              {sorts.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Dirección
            <select
              value={direction}
              onChange={(e) => {
                setDirection(e.target.value);
                setPage(1);
              }}
            >
              <option value="asc">Ascendente</option>
              <option value="desc">Descendente</option>
            </select>
          </label>
        </form>
        <ErrorBox error={q.error} />
        {q.isPending ? (
          <p>Cargando registros…</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                {table.getHeaderGroups().map((g) => (
                  <tr key={g.id}>
                    {g.headers.map((h) => (
                      <th key={h.id}>{flexRender(h.column.columnDef.header, h.getContext())}</th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((r) => (
                  <tr key={r.id}>
                    {r.getVisibleCells().map((c) => (
                      <td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {!q.data?.data.length && !q.isError && <p className="empty">No hay registros.</p>}
          </div>
        )}
        <div className="pagination">
          <span>
            {q.data?.total ?? 0} registros · Página {page} de {q.data?.last_page ?? 1}
          </span>
          <button className="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Anterior
          </button>
          <button className="secondary" disabled={page >= (q.data?.last_page ?? 1)} onClick={() => setPage((p) => p + 1)}>
            Siguiente
          </button>
        </div>
      </section>
    </>
  );
}
function UserForm({ user, onDone }: { user?: User; onDone: () => void }) {
  const qc = useQueryClient();
  const [username, setUsername] = useState(user?.username || "");
  const [password, setPassword] = useState("");
  const [person, setPerson] = useState("");


const peopleQuery = useQuery({
  queryKey: ['/persons', 'available'],
  queryFn: () => get<Person[]>('/persons/available'),
  enabled: !user,
  staleTime: 0,
});



  const m = useMutation({
    mutationFn: () =>
      user ? api.put(`/users/${user.id}`, { username, ...(password ? { password } : {}) }) : api.post("/users", { username, password, person_id: Number(person) }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["/users"] });
      void qc.invalidateQueries({ queryKey: ["me"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      onDone();
    },
  });
  return (
    <form
      className="panel editor"
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate();
      }}
    >
      <h2>{user ? "Editar cuenta" : "Nueva cuenta"}</h2>
      <ErrorBox error={m.error} />
 {/*      {!user && (
        <label>
          ID de persona (consultar Personas)
          <input type="number" min={1} required value={person} onChange={(e) => setPerson(e.target.value)} />
        </label>
      )} */}


      {!user && (
  <label>
    Persona

    <select
      required
      value={person}
      disabled={
        peopleQuery.isPending || peopleQuery.isError
      }
      onChange={e => setPerson(e.target.value)}
    >
      <option value="">
        {peopleQuery.isPending
          ? 'Cargando personas...'
          : 'Seleccione una persona'}
      </option>

      {peopleQuery.data?.map(p => (
        <option key={p.id} value={p.id}>
          {[
            p.first_name,
            p.middle_name,
            p.first_last_name,
            p.second_last_name
          ].filter(Boolean).join(' ')}
          {' - '}
          {p.identification}
        </option>
      ))}
    </select>

    <ErrorBox error={peopleQuery.error} />

    {peopleQuery.isSuccess &&
      peopleQuery.data.length === 0 && (
        <small>
          No existen personas disponibles para crear cuentas.
        </small>
      )}
  </label>
)}
      <label>
        Usuario
        <input required pattern={usernamePattern} title="8–20 caracteres, mayúscula y número" value={username} onChange={(e) => setUsername(e.target.value)} />
      </label>
      <label>
        {user ? "Nueva contraseña (opcional)" : "Contraseña"}
        <input
          type="password"
          autoComplete="new-password"
          required={!user}
          pattern={passwordPattern}
          title="Mínimo 8, mayúscula, símbolo, sin espacios"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
   <p className="muted">
  El correo se genera en el servidor. Cambiar la contraseña revoca las sesiones.
</p>

<div className="actions">
  <button
    type="submit"
    disabled={
      m.isPending ||
      (!user &&
        (!person ||
          peopleQuery.isPending ||
          peopleQuery.isError))
    }
  >
    {m.isPending ? "Guardando..." : "Guardar"}
  </button>

  <button
    type="button"
    className="secondary"
    onClick={onDone}
  >
    Cancelar
  </button>
</div>
    </form>
  );
}
export function Users() {
  const qc = useQueryClient();
  const p = useProfile();
  const [edit, setEdit] = useState<User | "new" | null>(null);
  const m = useMutation({
    mutationFn: ({ id, unlock }: { id: number; unlock: boolean }) => (unlock ? api.patch(`/users/${id}/unlock`) : api.delete(`/users/${id}`)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["/users"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
       void qc.invalidateQueries({
    queryKey: ["/persons", "available"]
  });
      
    },
  });
  const cols: ColumnDef<User>[] = [
    { accessorKey: "id", header: "ID" },
    { accessorKey: "username", header: "Usuario" },
    { accessorKey: "email", header: "Correo" },
    { header: "Persona", cell: ({ row }) => `${row.original.person?.first_name || ""} ${row.original.person?.first_last_name || ""}` },
    { header: "Estado", cell: ({ row }) => <span className={"status " + row.original.status.toLowerCase()}>{row.original.status}</span> },
    {
      header: "Acciones",
      cell: ({ row }) => {
        const u = row.original;
        return (
          <div className="actions">
            {(!isAdmin(u) || u.id === p.data?.user.id) && (
              <button className="secondary" onClick={() => setEdit(u)}>
                Editar
              </button>
            )}
            {!isAdmin(u) && (
              <>
                {u.status === "BLOCKED" && (
                  <button className="secondary" disabled={m.isPending} onClick={() => m.mutate({ id: u.id, unlock: true })}>
                    Desbloquear
                  </button>
                )}
                <button
                  className="danger"
                  disabled={m.isPending}
                  onClick={() => {
                    if (confirm("¿Eliminar esta cuenta?")) m.mutate({ id: u.id, unlock: false });
                  }}
                >
                  Eliminar
                </button>
              </>
            )}
          </div>
        );
      },
    },
  ];
  return (
    <>
      <ErrorBox error={m.error} />
      {edit && <UserForm key={edit === "new" ? "new" : edit.id} user={edit === "new" ? undefined : edit} onDone={() => setEdit(null)} />}
      <Records
        endpoint="/users"
        title="Usuarios"
        columns={cols}
        sorts={["id", "username", "email", "status"]}
        extra={
          <button onClick={() => setEdit("new")}>
            <Plus size={17} /> Nuevo usuario
          </button>
        }
      />
    </>
  );
}
const fields = [
  ["first_name", "Primer nombre"],
  ["middle_name", "Segundo nombre"],
  ["first_last_name", "Primer apellido"],
  ["second_last_name", "Segundo apellido"],
  ["identification", "Identificación"],
  ["birth_date", "Fecha de nacimiento"],
] as const;
function PersonForm({ person, onDone }: { person?: Person; onDone: () => void }) {
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: (data: Record<string, FormDataEntryValue | null>) => (person ? api.put(`/persons/${person.id}`, data) : api.post("/persons", data)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["/persons"] });
      onDone();
    },
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    m.mutate({ ...d, middle_name: d.middle_name || null, birth_date: d.birth_date || null });
  }
  return (
    <form className="panel editor" onSubmit={submit}>
      <h2>{person ? "Editar persona" : "Nueva persona"}</h2>
      <ErrorBox error={m.error} />
      <div className="form-grid">
        {fields.map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              name={key}
              defaultValue={person?.[key] || ""}
              required={!["middle_name", "birth_date"].includes(key)}
              type={key === "birth_date" ? "date" : "text"}
              pattern={key === "identification" ? "(?!.*([0-9])\\1{3})[0-9]{10}" : undefined}
              maxLength={key === "identification" ? 10 : 60}
            />
          </label>
        ))}
      </div>
      <div className="actions">
        <button disabled={m.isPending}>Guardar</button>
        <button type="button" className="secondary" onClick={onDone}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
export function People() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState<Person | "new" | null>(null);
  const m = useMutation({ mutationFn: (id: number) => api.delete(`/persons/${id}`), onSuccess: () => void qc.invalidateQueries({ queryKey: ["/persons"] }) });
  const cols: ColumnDef<Person>[] = [
    { accessorKey: "id", header: "ID" },
    { accessorKey: "identification", header: "Identificación" },
    { accessorKey: "first_name", header: "Nombre" },
    { accessorKey: "first_last_name", header: "Apellido" },
    { accessorKey: "second_last_name", header: "Segundo apellido" },
    {
      header: "Acciones",
      cell: ({ row }) => (
        <div className="actions">
          <button className="secondary" onClick={() => setEdit(row.original)}>
            Editar
          </button>
          <button
            className="danger"
            disabled={m.isPending}
            onClick={() => {
              if (confirm("¿Eliminar persona?")) m.mutate(row.original.id);
            }}
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ];
  return (
    <>
      <ErrorBox error={m.error} />
      {edit && <PersonForm key={edit === "new" ? "new" : edit.id} person={edit === "new" ? undefined : edit} onDone={() => setEdit(null)} />}
      <Records
        endpoint="/persons"
        title="Personas"
        columns={cols}
        sorts={["id", "first_name", "identification"]}
        extra={
          <button onClick={() => setEdit("new")}>
            <Plus size={17} /> Nueva persona
          </button>
        }
      />
    </>
  );
}
export function ProfilePage() {
  const p = useProfile();
  const [editing, setEditing] = useState(false);
  return (
    <>
      <h1>Mi perfil</h1>
      <div className="panel">
        <p>{p.data?.user.email}</p>
        <p>{p.data?.user.username}</p>
        <button onClick={() => setEditing(true)}>Editar credenciales</button>
      </div>
      {editing && p.data && <UserForm user={p.data.user} onDone={() => setEditing(false)} />}
    </>
  );
}
export function ImportPage() {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const m = useMutation({
    mutationFn: async () => {
      const data = new FormData();
      if (file) data.append("file", file);
      return (await api.post<{ rows: ImportRow[] }>("/users/import", data)).data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["/users"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
  return (
    <>
      <h1>Carga masiva</h1>
      <form
        className="panel editor"
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate();
        }}
      >
        <p>CSV UTF-8 con encabezados person_id,username,password. Las personas deben existir previamente. Máximo 2 MB.</p>
        <a download="plantilla.csv" href={"data:text/csv;charset=utf-8," +   encodeURIComponent("identification,username,password\n")
  }>
          Descargar plantilla CSV
        </a>
        <label>
          Archivo CSV
          <input type="file" accept=".csv,text/csv" required onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </label>
        <button disabled={!file || file.size > 2097152 || !file.name.toLowerCase().endsWith(".csv") || m.isPending}>Importar</button>
        <ErrorBox error={m.error} />
      </form>
      {m.data && (
        <section className="panel">
          <h2>Resultado</h2>
          <p>
            {m.data.rows.filter((r) => r.ok).length} correctas de {m.data.rows.length}
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Fila</th>
                  <th>Resultado</th>
                  <th>Detalle</th>
                </tr>
              </thead>
              <tbody>
                {m.data.rows.map((r) => (
                  <tr key={r.line}>
                    <td>{r.line}</td>
                    <td>{r.ok ? "Correcta" : "Error"}</td>
                    <td>{r.message || "Cuenta creada"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
