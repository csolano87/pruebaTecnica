<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void { Schema::create('people', function(Blueprint $t){ $t->id(); $t->string('first_name',60); $t->string('middle_name',60)->nullable(); $t->string('first_last_name',60); $t->string('second_last_name',60); $t->string('identification',10)->unique(); $t->date('birth_date')->nullable(); $t->timestamps(); $t->softDeletes(); }); }
 public function down(): void { Schema::dropIfExists('people'); }
};