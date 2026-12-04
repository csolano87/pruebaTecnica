<?php
namespace Tests\Feature;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
class AuthenticationTest extends TestCase {use RefreshDatabase; public function test_login_and_single_session():void{$this->seed();$data=['login'=>'Admin2026','password'=>'Demo!2026'];$this->postJson('/api/auth/login',$data)->assertOk()->assertJsonStructure(['token']);$this->postJson('/api/auth/login',$data)->assertStatus(409);}public function test_block():void{$this->seed();for($i=0;$i<3;$i++)$this->postJson('/api/auth/login',['login'=>'Usuario2026','password'=>'wrong'])->assertUnauthorized();$this->assertDatabaseHas('users',['username'=>'Usuario2026','status'=>'BLOCKED']);}}