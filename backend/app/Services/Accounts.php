<?php
namespace App\Services;
use App\Models\{User,Person,Role,UserSession,AuditLog};
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Database\UniqueConstraintViolationException;
class Accounts {
 public static function revoke(User $u): void {$u->tokens()->delete();UserSession::where('user_id',$u->id)->whereNull('ended_at')->update(['ended_at'=>now()]);}
 public function create(array $data,?int $actor=null): User {
 for($i=0;$i<100;$i++) {try{return DB::transaction(function() use($data,$actor,$i){$person=Person::whereKey($data['person_id'])->lockForUpdate()->firstOrFail();abort_if(User::withTrashed()->where('person_id',$person->id)->exists(),409,'Persona ya tiene cuenta');$base=Str::lower(Str::ascii(mb_substr($person->first_name,0,1).$person->first_last_name.mb_substr($person->second_last_name,0,1)));$base=substr(preg_replace('/[^a-z0-9]/','',$base),0,90);$email=$base.($i?:'').'@mail.com';$u=User::create(['person_id'=>$person->id,'username'=>$data['username'],'password'=>$data['password'],'email'=>$email]);$u->roles()->attach(Role::where('code','USER')->firstOrFail()->id);AuditLog::create(['user_id'=>$actor,'action'=>'user.create','target_id'=>$u->id]);return $u;},3);}catch(UniqueConstraintViolationException $e){if(User::withTrashed()->where('username',$data['username'])->exists())abort(409,'Usuario duplicado');if($i===99)abort(409,'No se pudo generar correo único');}}
 throw new \RuntimeException('No se pudo crear cuenta'); }
}