<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Permission extends Model { use \Illuminate\Database\Eloquent\SoftDeletes; protected $guarded=['id']; }