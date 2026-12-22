<?php

namespace Tests\Feature;

use App\Models\BuyRequest;
use App\Models\Category;
use App\Models\ExchangeRequest;
use App\Models\Product;
use App\Models\Report;
use App\Models\Transaction;
use App\Models\User;
use App\Models\VerificationToken;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MarketplaceFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function makeVerifiedStudent(string $email, string $studentId, string $name = 'BAUET Student'): User
    {
        return User::create([
            'full_name' => $name,
            'email' => $email,
            'student_id' => $studentId,
            'department' => 'CSE',
            'batch' => '14th',
            'password' => 'Password123!',
            'role' => 'student',
            'is_verified' => true,
            'email_verified_at' => now(),
            'status' => 'active',
        ]);
    }

    public function test_bauet_email_registration_and_verification_gate(): void
    {
        // Reject non-BAUET email
        $this->post('/register', [
            'full_name' => 'Outsider User',
            'email' => 'outsider@gmail.com',
            'student_id' => '99999999',
            'department' => 'CSE',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ])->assertSessionHasErrors('email');

        // Accept BAUET email
        $this->post('/register', [
            'full_name' => 'Tanvir Ahmed',
            'email' => 'tanvir@bauet.ac.bd',
            'student_id' => '21104015',
            'department' => 'CSE',
            'batch' => '14th',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ])->assertRedirect('/verify-notice');

        // Unverified student cannot access marketplace
        $this->get('/marketplace')->assertRedirect('/verify-notice');

        // Verify via token
        $token = VerificationToken::firstOrFail();
        $this->get("/verify-email/{$token->token}")->assertRedirect('/marketplace');

        // Verified student can now access marketplace
        $this->get('/marketplace')->assertOk();
    }

    public function test_atomic_buy_request_reservation_dual_confirmation_and_review(): void
    {
        $seller = $this->makeVerifiedStudent('seller@bauet.ac.bd', '20104001', 'Seller One');
        $buyer1 = $this->makeVerifiedStudent('buyer1@bauet.ac.bd', '21104002', 'Buyer One');
        $buyer2 = $this->makeVerifiedStudent('buyer2@bauet.ac.bd', '21104003', 'Buyer Two');
        $cat = Category::firstOrFail();

        // Seller creates listing
        $this->actingAs($seller)->post('/products', [
            'title' => 'Casio fx-991EX Calculator',
            'category_id' => $cat->id,
            'listing_type' => 'sell',
            'price' => 1450,
            'is_negotiable' => true,
            'item_condition' => 'like_new',
            'meetup_location' => 'BAUET Central Library',
            'description' => 'Original Casio scientific calculator used for 1 semester.',
        ])->assertRedirect();

        $product = Product::firstOrFail();

        // Seller cannot buy own product
        $this->actingAs($seller)->post("/products/{$product->id}/buy-request", [
            'offered_price' => 1400,
            'proposed_meetup' => 'BAUET Central Library',
        ]);
        $this->assertEquals(0, BuyRequest::count());

        // Buyer1 and Buyer2 both send buy requests
        $this->actingAs($buyer1)->post("/products/{$product->id}/buy-request", [
            'offered_price' => 1400,
            'proposed_meetup' => 'BAUET Central Library',
        ]);
        $this->actingAs($buyer2)->post("/products/{$product->id}/buy-request", [
            'offered_price' => 1450,
            'proposed_meetup' => 'BAUET Cafeteria',
        ]);
        $this->assertEquals(2, BuyRequest::count());

        // Seller accepts Buyer1 -> product becomes reserved, Buyer2 auto-rejected
        $req1 = BuyRequest::where('buyer_id', $buyer1->id)->firstOrFail();
        $req2 = BuyRequest::where('buyer_id', $buyer2->id)->firstOrFail();

        $this->actingAs($seller)->post("/buy-requests/{$req1->id}/accept")->assertRedirect('/transactions');

        $this->assertEquals('reserved', $product->fresh()->status);
        $this->assertEquals('accepted', $req1->fresh()->status);
        $this->assertEquals('rejected', $req2->fresh()->status);

        // Second accept on same product fails with 409
        $this->actingAs($seller)->post("/buy-requests/{$req2->id}/accept")->assertStatus(409);

        $tx = Transaction::firstOrFail();
        $this->assertEquals('in_progress', $tx->status);

        // Review blocked before completion
        $this->actingAs($buyer1)->post("/transactions/{$tx->id}/review", ['rating' => 5, 'comment' => 'Early']);
        $this->assertEquals(0, $tx->reviews()->count());

        // Both parties confirm handoff
        $this->actingAs($buyer1)->post("/transactions/{$tx->id}/confirm");
        $this->assertEquals('in_progress', $tx->fresh()->status);

        $this->actingAs($seller)->post("/transactions/{$tx->id}/confirm");
        $this->assertEquals('completed', $tx->fresh()->status);
        $this->assertEquals('sold', $product->fresh()->status);

        // Verified review now succeeds once
        $this->actingAs($buyer1)->post("/transactions/{$tx->id}/review", ['rating' => 5, 'comment' => 'Great campus handoff!']);
        $this->assertEquals(1, $tx->reviews()->count());

        // Duplicate review blocked
        $this->actingAs($buyer1)->post("/transactions/{$tx->id}/review", ['rating' => 4, 'comment' => 'Duplicate']);
        $this->assertEquals(1, $tx->reviews()->count());
    }

    public function test_exchange_workflow_and_admin_rbac(): void
    {
        $studentA = $this->makeVerifiedStudent('a@bauet.ac.bd', '21104010', 'Student A');
        $studentB = $this->makeVerifiedStudent('b@bauet.ac.bd', '21104011', 'Student B');
        $admin = User::where('role', 'admin')->firstOrFail();
        $cat = Category::firstOrFail();

        $prodA = Product::create([
            'seller_id' => $studentA->id,
            'category_id' => $cat->id,
            'title' => 'Arduino Uno Kit',
            'slug' => 'arduino-uno-kit-test',
            'description' => 'Complete Arduino Uno starter kit with sensors.',
            'listing_type' => 'exchange',
            'price' => 0,
            'item_condition' => 'good',
            'meetup_location' => 'Academic Building Lobby',
            'status' => 'available',
        ]);

        $prodB = Product::create([
            'seller_id' => $studentB->id,
            'category_id' => $cat->id,
            'title' => 'Data Structures Textbook',
            'slug' => 'dsa-book-test',
            'description' => 'Clean hardcover textbook.',
            'listing_type' => 'exchange',
            'price' => 0,
            'item_condition' => 'like_new',
            'meetup_location' => 'BAUET Central Library',
            'status' => 'available',
        ]);

        // Student B proposes exchange of prodB for prodA
        $this->actingAs($studentB)->post("/products/{$prodA->id}/exchange-request", [
            'offered_product_id' => $prodB->id,
            'proposed_meetup' => 'BAUET Central Library',
            'message' => 'Let us swap after 2pm class.',
        ]);

        $ex = ExchangeRequest::firstOrFail();
        $this->actingAs($studentA)->post("/exchange-requests/{$ex->id}/accept")->assertRedirect('/transactions');

        $this->assertEquals('reserved', $prodA->fresh()->status);
        $this->assertEquals('reserved', $prodB->fresh()->status);

        $tx = Transaction::firstOrFail();
        $this->actingAs($studentA)->post("/transactions/{$tx->id}/confirm");
        $this->actingAs($studentB)->post("/transactions/{$tx->id}/confirm");

        $this->assertEquals('completed', $tx->fresh()->status);
        $this->assertEquals('exchanged', $prodA->fresh()->status);
        $this->assertEquals('exchanged', $prodB->fresh()->status);

        // Non-admin blocked from admin panel (403)
        $this->actingAs($studentA)->get('/admin')->assertStatus(403);

        // Student reports listing; Admin resolves & removes listing
        $this->actingAs($studentA)->post('/reports', [
            'reported_product_id' => $prodB->id,
            'reported_user_id' => $studentB->id,
            'reason' => 'Test Report',
            'details' => 'Checking moderation pipeline.',
        ]);

        $report = Report::firstOrFail();
        $this->actingAs($admin)->post("/admin/reports/{$report->id}/resolve", [
            'action' => 'remove_listing',
            'admin_notes' => 'Removed in test.',
        ])->assertRedirect();

        $this->assertEquals('resolved', $report->fresh()->status);
        $this->assertEquals('removed', $prodB->fresh()->status);
    }
}
