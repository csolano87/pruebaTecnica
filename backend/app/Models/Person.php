<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Person extends Model { use \Illuminate\Database\Eloquent\SoftDeletes; protected $fillable=['first_name','middle_name','first_last_name','second_last_name','identification','birth_date']; public function user(){return $this->hasOne(User::class);} }