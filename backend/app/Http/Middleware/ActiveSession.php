<?php
namespace App\Http\Middleware;
use Closure;
use App\Models\UserSession;
class ActiveSession {public function handle($r,Closure $next){$u=$r->user();abort_unless($u && $u->status==='ACTIVE' && UserSession::where('user_id',$u->id)->where('token_id',$u->currentAccessToken()->id ?? 0)->whereNull('ended_at')->where('expires_at','>',now())->exists(),401,'Sesión inválida o expirada');return $next($r);}}