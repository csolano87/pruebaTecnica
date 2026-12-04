<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Role extends Model { use \Illuminate\Database\Eloquent\SoftDeletes; protected $guarded=['id']; public function permissions(){return $this->belongsToMany(Permission::class)->withTimestamps();} public function menus(){return $this->belongsToMany(Menu::class)->withTimestamps();} }