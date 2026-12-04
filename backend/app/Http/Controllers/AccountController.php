<?php

namespace App\Http\Controllers;

use App\Models\{Person, User, AuditLog, LoginAttempt, UserSession, Menu};
use App\Services\Accounts;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AccountController extends Controller
{
    private function admin(Request $r)
    {
        abort_unless($r->user()->admin(), 403);
    }
    private function target(Request $r, User $user)
    {
        abort_unless($r->user()->id === $user->id || ($r->user()->admin() && !$user->admin()), 403);
    }
    private function personRules(?Person $p = null)
    {
        return ['first_name' => 'required|string|max:60', 'middle_name' => 'nullable|string|max:60', 'first_last_name' => 'required|string|max:60', 'second_last_name' => 'required|string|max:60', 'identification' => ['required', 'regex:/^\d{10}$/', 'not_regex:/(\d)\1{3}/', Rule::unique('people')->ignore($p?->id)], 'birth_date' => 'nullable|date|before_or_equal:today'];
    }
    private function userRules(?User $u = null)
    {
        return ['username' => ['required', 'regex:/^(?=.*[A-Z])(?=.*\d)[a-zA-Z0-9]{8,20}$/', Rule::unique('users')->ignore($u?->id)], 'password' => [$u ? 'sometimes' : 'required', 'string', 'min:8', 'max:72', 'regex:/[A-Z]/', 'regex:/[^a-zA-Z0-9\s]/', 'not_regex:/\s/']];
    }
    private function page($q, Request $r, array $sort)
    {
        $d = $r->validate(['sort' => ['sometimes', Rule::in($sort)], 'direction' => 'sometimes|in:asc,desc', 'per_page' => 'sometimes|integer|min:1|max:100', 'search' => 'sometimes|string|max:120']);
        return $q->orderBy($d['sort'] ?? 'id', $d['direction'] ?? 'asc')->paginate($d['per_page'] ?? 15);
    }
    private function audit(Request $r, string $action, int $id)
    {
        AuditLog::create(['user_id' => $r->user()->id, 'action' => $action, 'target_id' => $id]);
    }
    public function people(Request $r)
    {
        $this->admin($r);
        $q = Person::query();
        if ($r->filled('search')) $q->where(fn($q) => $q->where('first_name', 'like', '%' . $r->search . '%')->orWhere('identification', 'like', '%' . $r->search . '%'));
        return $this->page($q, $r, ['id', 'first_name', 'identification']);
    }
    public function person(Request $r, Person $person)
    {
        $this->admin($r);
        return $person;
    }
    public function createPerson(Request $r)
    {
        $this->admin($r);
        $d = $r->validate($this->personRules());
        return DB::transaction(function () use ($r, $d) {
            $p = Person::create($d);
            $this->audit($r, 'person.create', $p->id);
            return response()->json($p, 201);
        });
    }
    public function updatePerson(Request $r, Person $person)
    {
        $this->admin($r);
        $d = $r->validate($this->personRules($person));
        return DB::transaction(function () use ($r, $person, $d) {
            $p = Person::lockForUpdate()->findOrFail($person->id);
            abort_if($p->user()->first()?->admin(), 403);
            $p->update($d);
            $this->audit($r, 'person.update', $p->id);
            return $p;
        });
    }
    public function deletePerson(Request $r, Person $person)
    {
        $this->admin($r);
        DB::transaction(function () use ($r, $person) {
            $p = Person::lockForUpdate()->findOrFail($person->id);
            abort_if(User::withTrashed()->where('person_id', $p->id)->exists(), 409, 'Persona vinculada a cuenta');
            $p->delete();
            $this->audit($r, 'person.delete', $p->id);
        });
        return response()->noContent();
    }
    public function users(Request $r)
    {
        $this->admin($r);
        $q = User::with('person', 'roles');
        if ($r->filled('search')) $q->where(fn($q) => $q->where('username', 'like', '%' . $r->search . '%')->orWhere('email', 'like', '%' . $r->search . '%'));
        if ($r->filled('status')) $q->where('status', $r->validate(['status' => 'in:ACTIVE,INACTIVE,BLOCKED'])['status']);
        return $this->page($q, $r, ['id', 'username', 'email', 'status']);
    }
    public function user(Request $r, User $user)
    {
        $this->target($r, $user);
        return $user->load('person', 'roles');
    }
    public function createUser(Request $r, Accounts $service)
    {
        $this->admin($r);
        $d = $r->validate($this->userRules() + ['person_id' => 'required|integer|exists:people,id']);
        return response()->json($service->create($d, $r->user()->id)->load('person', 'roles'), 201);
    }
    public function updateUser(Request $r, User $user)
    {
        $this->target($r, $user);
        $d = $r->validate($this->userRules($user));
        return DB::transaction(function () use ($r, $user, $d) {
            $u = User::lockForUpdate()->findOrFail($user->id);
            $this->target($r, $u);
            $u->update($d);
            if (isset($d['password'])) Accounts::revoke($u);
            $this->audit($r, 'user.update', $u->id);
            return $u;
        });
    }
    public function deleteUser(Request $r, User $user)
    {
        $this->admin($r);
        abort_if($user->admin(), 403);
        DB::transaction(function () use ($r, $user) {
            $u = User::lockForUpdate()->findOrFail($user->id);
            Accounts::revoke($u);
            $u->delete();
            $this->audit($r, 'user.delete', $u->id);
        });
        return response()->noContent();
    }
    public function unlock(Request $r, User $user)
    {
        $this->admin($r);
        abort_if($user->admin(), 403);
        return DB::transaction(function () use ($r, $user) {
            $u = User::lockForUpdate()->findOrFail($user->id);
            $u->forceFill(['status' => 'ACTIVE', 'failed_attempts' => 0, 'blocked_at' => null])->save();
            $this->audit($r, 'user.unlock', $u->id);
            return $u;
        });
    }
    public function menus(Request $r)
    {
        $ids = $r->user()->roles()->where('active', true)->with(['menus' => fn($q) => $q->where('active', true)])->get()->flatMap(fn($role) => $role->menus)->unique('id')->sortBy('sort_order')->values();
        return $ids;
    }
    public function dashboard(Request $r)
    {
        $this->admin($r);
        return ['accounts' => User::count(), 'blocked' => User::where('status', 'BLOCKED')->count(), 'active_sessions' => UserSession::whereNull('ended_at')->where('expires_at', '>', now())->count(), 'failed_attempts' => LoginAttempt::where('result', 'FAILED')->count()];
    }
    public function import(Request $r, Accounts $service)
    {
       $this->admin($r);

        $r->validate([
            'file' => 'required|file|mimes:csv,txt|max:2048'
        ]);

        $f = fopen(
            $r->file('file')->getRealPath(),
            'r'
        );

        if ($f === false) {
            throw ValidationException::withMessages([
                'file' => 'No se pudo abrir el archivo.'
            ]);
        }

        $results = [];
        $line = 1;

        try {

            $header = fgetcsv($f, 0, ',', '"', '');

            if (!$header || $header === [null]) {
                throw ValidationException::withMessages([
                    'file' => 'El archivo está vacío.'
                ]);
            }

            // Normalizar encabezados.

            $header = array_map(
                fn($value) => strtolower(trim((string) $value)),
                $header
            );

            // Eliminar BOM generado por Excel.

            $header[0] = preg_replace(
                '/^\xEF\xBB\xBF/',
                '',
                $header[0]
            );

            $expected = [
                'identification',
                'username',
                'password'
            ];

            if ($header !== $expected) {
                throw ValidationException::withMessages([
                    'file' => 'Las columnas deben ser: identification, username, password.'
                ]);
            }

            while (($row = fgetcsv($f, 0, ',', '"', '')) !== false) {

                $line++;

                // Ignorar filas vacías.

                if ($row === [null]) {
                    continue;
                }

                $identification = null;
                $username = null;

                try {

                    if (count($row) !== count($header)) {
                        throw ValidationException::withMessages([
                            'row' => 'Cantidad de columnas inválida.'
                        ]);
                    }

                    $data = array_combine($header, $row);

                    $data['identification'] = trim(
                        (string) $data['identification']
                    );

                    $data['username'] = trim(
                        (string) $data['username']
                    );

                    $identification = $data['identification'];
                    $username = $data['username'];

                    // Validar datos.

                    $d = validator(
                        $data,
                        $this->userRules() + [
                            'identification' => [
                                'required',
                                'string',
                                'regex:/^\d{10}$/',
                                'not_regex:/(\d)\1{3}/'
                            ]
                        ]
                    )->validate();

                    // Buscar persona por identificación.

                    $person = Person::where(
                        'identification',
                        $d['identification']
                    )->first();

                    if (!$person) {
                        throw ValidationException::withMessages([
                            'identification' =>
                                'La persona no se encuentra registrada.'
                        ]);
                    }

                    // Validar que no tenga una cuenta.

                    if (User::withTrashed()
                        ->where('person_id', $person->id)
                        ->exists()) {

                        throw ValidationException::withMessages([
                            'identification' =>
                                'La persona ya tiene una cuenta asociada.'
                        ]);
                    }

                    // Crear cuenta mediante el servicio.

                    $user = $service->create([
                        'person_id' => $person->id,
                        'username' => $d['username'],
                        'password' => $d['password']
                    ], $r->user()->id);

                    $results[] = [
                        'line' => $line,
                        'ok' => true,
                        'identification' => $person->identification,
                        'username' => $user->username,
                        'message' => 'Cuenta creada correctamente.'
                    ];

                } catch (ValidationException $e) {

                    $results[] = [
                        'line' => $line,
                        'ok' => false,
                        'identification' => $identification,
                        'username' => $username,
                        'message' => collect($e->errors())
                            ->flatten()
                            ->implode(' ')
                    ];

                } catch (\Throwable $e) {

                    // No exponer detalles internos ni contraseñas.

                    $results[] = [
                        'line' => $line,
                        'ok' => false,
                        'identification' => $identification,
                        'username' => $username,
                        'message' => 'No se pudo crear la cuenta.'
                    ];
                }
            }

        } finally {

            fclose($f);
        }

        $success = collect($results)
            ->where('ok', true)
            ->count();

        $failed = collect($results)
            ->where('ok', false)
            ->count();

        return [
            'total' => count($results),
            'success' => $success,
            'failed' => $failed,
            'rows' => $results
        ];
    
    }


    public function availablePeople(Request $r)
{
    $this->admin($r);

    return Person::query()
        ->whereNotIn(
            'id',
            User::withTrashed()->select('person_id')
        )
        ->orderBy('first_last_name')
        ->orderBy('first_name')
        ->get([
            'id',
            'first_name',
            'middle_name',
            'first_last_name',
            'second_last_name',
            'identification'
        ]);
}
}
