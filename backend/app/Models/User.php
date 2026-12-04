<?php
namespace App\Models;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Laravel\Sanctum\HasApiTokens;
class User extends Authenticatable {
 use HasApiTokens,Notifiable,SoftDeletes;
 protected $fillable=['person_id','username','email','password']; protected $hidden=['password','remember_token']; protected $casts=['password'=>'hashed'];
 public function person(){return $this->belongsTo(Person::class);}
 public function roles(){return $this->belongsToMany(Role::class)->withTimestamps();}
 public function admin(){return $this->roles()->where('code','ADMIN')->where('active',true)->exists();}
}