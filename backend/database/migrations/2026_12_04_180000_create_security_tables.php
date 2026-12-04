<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void {
 foreach(['roles','permissions','menus'] as $name) Schema::create($name,function(Blueprint $t) use($name){$t->id();$t->string('name');$t->string('code')->unique();$t->boolean('active')->default(true);if($name==='menus'){$t->foreignId('parent_id')->nullable()->constrained('menus');$t->string('path')->nullable();$t->string('icon')->nullable();$t->unsignedInteger('sort_order')->default(0);}$t->timestamps();$t->softDeletes();});
 foreach(['role_user'=>['role','user'],'permission_role'=>['permission','role'],'menu_role'=>['menu','role']] as $name=>$cols) Schema::create($name,function(Blueprint $t) use($cols){foreach($cols as $c)$t->foreignId($c.'_id')->constrained()->cascadeOnDelete();$t->primary(array_map(fn($c)=>$c.'_id',$cols));$t->timestamps();});
 Schema::create('user_sessions',function(Blueprint $t){$t->id();$t->foreignId('user_id')->constrained();$t->unsignedBigInteger('token_id')->unique();$t->timestamp('started_at');$t->timestamp('expires_at');$t->timestamp('ended_at')->nullable();$t->index(['user_id','ended_at']);});
 Schema::create('login_attempts',function(Blueprint $t){$t->id();$t->foreignId('user_id')->nullable()->constrained();$t->string('result',30);$t->timestamps();$t->index(['user_id','created_at']);});
 Schema::create('audit_logs',function(Blueprint $t){$t->id();$t->foreignId('user_id')->nullable()->constrained();$t->string('action');$t->unsignedBigInteger('target_id')->nullable();$t->timestamps();});
 }
 public function down(): void {foreach(['audit_logs','login_attempts','user_sessions','menu_role','permission_role','role_user','menus','permissions','roles'] as $t) Schema::dropIfExists($t);}
};