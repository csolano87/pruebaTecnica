<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class UserSession extends Model { public $timestamps=false; protected $guarded=['id']; protected $casts=['expires_at'=>'datetime','ended_at'=>'datetime']; }