<?php

namespace Database\Seeders;

use App\Models\Announcement;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Academic Books & Notes', 'slug' => 'academic-books-notes', 'icon' => 'BookOpen', 'description' => 'Textbooks, lecture sheets, reference books, and semester guides.'],
            ['name' => 'Electronics & Gadgets', 'slug' => 'electronics-gadgets', 'icon' => 'Laptop', 'description' => 'Laptops, calculators, headphones, power banks, and accessories.'],
            ['name' => 'Lab & Engineering Gear', 'slug' => 'lab-engineering-gear', 'icon' => 'Cpu', 'description' => 'Arduino kits, multimeters, lab coats, drawing boards, and sensors.'],
            ['name' => 'Hall & Dorm Essentials', 'slug' => 'hall-dorm-essentials', 'icon' => 'Lamp', 'description' => 'Study lamps, fans, kettles, organizers, and hostel furniture.'],
            ['name' => 'Bicycles & Campus Transport', 'slug' => 'bicycles-transport', 'icon' => 'Bike', 'description' => 'Campus bicycles, helmets, locks, and cycling accessories.'],
            ['name' => 'Fashion & Accessories', 'slug' => 'fashion-accessories', 'icon' => 'Shirt', 'description' => 'Backpacks, watches, apparel, and everyday campus gear.'],
            ['name' => 'Sports & Fitness', 'slug' => 'sports-fitness', 'icon' => 'Dumbbell', 'description' => 'Cricket bats, badminton rackets, footballs, and gym gear.'],
            ['name' => 'Musical & Creative', 'slug' => 'musical-creative', 'icon' => 'Music', 'description' => 'Guitars, sketchbooks, cameras, and creative club items.'],
        ];

        foreach ($categories as $cat) {
            Category::updateOrCreate(
                ['slug' => $cat['slug']],
                [
                    'name' => $cat['name'],
                    'icon' => $cat['icon'],
                    'description' => $cat['description'],
                    'is_active' => true,
                ]
            );
        }

        // Default BAUET Admin account (credentials configurable via env)
        User::updateOrCreate(
            ['email' => env('ADMIN_EMAIL', 'admin@bauet.ac.bd')],
            [
                'full_name' => 'BAUET Marketplace Admin',
                'student_id' => 'ADMIN-0001',
                'department' => 'Administration',
                'batch' => 'Staff',
                'phone' => '+8801700000000',
                'hall_or_address' => 'BAUET Admin Building, Qadirabad Cantonment',
                'password' => Hash::make(env('ADMIN_PASSWORD', 'BauetAdmin@2026')),
                'role' => 'admin',
                'is_verified' => true,
                'email_verified_at' => now(),
                'status' => 'active',
            ]
        );

        // Seed default campus promo coupons
        Coupon::firstOrCreate(
            ['code' => 'BAUET10'],
            [
                'description' => '10% campus student discount on orders ৳300+',
                'discount_type' => 'percent',
                'discount_value' => 10,
                'min_order' => 300,
                'is_active' => true,
            ]
        );

        Coupon::firstOrCreate(
            ['code' => 'FRESHERS50'],
            [
                'description' => 'Flat ৳50 off for BAUET students on orders ৳500+',
                'discount_type' => 'fixed',
                'discount_value' => 50,
                'min_order' => 500,
                'is_active' => true,
            ]
        );

        if (Announcement::count() === 0) {
            Announcement::create([
                'title' => 'Semester Kickoff Campus Deals',
                'message' => 'Use code BAUET10 for 10% off or FRESHERS50 for ৳50 off at cart checkout! Always meet at verified BAUET campus spots.',
                'type' => 'promo',
                'is_active' => true,
            ]);
        }
    }
}
