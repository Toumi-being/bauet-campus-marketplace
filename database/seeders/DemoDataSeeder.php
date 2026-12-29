<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\BuyRequest;
use App\Models\Category;
use App\Models\ExchangeRequest;
use App\Models\Favorite;
use App\Models\Message;
use App\Models\Notification;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Report;
use App\Models\Review;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DemoDataSeeder extends Seeder
{
    private function createDemoSvg(string $filename, string $title, string $subtitle, string $bg1, string $bg2, string $emoji): string
    {
        $safeTitle = htmlspecialchars(Str::limit($title, 28, '...'), ENT_XML1, 'UTF-8');
        $safeSub = htmlspecialchars($subtitle, ENT_XML1, 'UTF-8');

        $svg = <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{$bg1}"/>
      <stop offset="100%" stop-color="{$bg2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#g)"/>
  <circle cx="680" cy="110" r="140" fill="#ffffff" fill-opacity="0.10"/>
  <circle cx="120" cy="510" r="170" fill="#ffffff" fill-opacity="0.08"/>
  <rect x="64" y="64" width="210" height="36" rx="18" fill="#ffffff" fill-opacity="0.22"/>
  <text x="169" y="88" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" fill="#ffffff" text-anchor="middle">BAUET CAMPUS</text>
  <text x="400" y="295" font-family="Segoe UI Emoji, Apple Color Emoji, sans-serif" font-size="112" text-anchor="middle">{$emoji}</text>
  <text x="400" y="420" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="800" fill="#ffffff" text-anchor="middle">{$safeTitle}</text>
  <text x="400" y="462" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="600" fill="#ffffff" fill-opacity="0.88" text-anchor="middle">{$safeSub}</text>
</svg>
SVG;

        $demoDir = public_path('demo-images');
        if (! is_dir($demoDir)) {
            @mkdir($demoDir, 0775, true);
        }
        @file_put_contents($demoDir.'/'.$filename, $svg);

        return '/demo-images/'.$filename;
    }

    public function run(): void
    {
        $this->call(DatabaseSeeder::class);

        $categories = Category::all()->keyBy('slug');
        $admin = User::where('role', 'admin')->first();

        // 1. Seed Demo BAUET Students
        $studentSpecs = [
            ['full_name' => 'Rafiul Hasan', 'email' => 'rafi.cse@bauet.ac.bd', 'student_id' => '21104012', 'department' => 'CSE', 'batch' => '14th', 'phone' => '01712000101', 'hall_or_address' => 'Boral Hall, Room 304', 'bio' => 'CSE 14th batch student. Usually available near Central Library after 2 PM.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Nusrat Jahan', 'email' => 'nusrat.eee@bauet.ac.bd', 'student_id' => '21105008', 'department' => 'EEE', 'batch' => '14th', 'phone' => '01712000102', 'hall_or_address' => 'Bonolota Hall, Room 212', 'bio' => 'EEE student trading lab gear & semester textbooks.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Fahim Chowdhury', 'email' => 'fahim.ce@bauet.ac.bd', 'student_id' => '22103019', 'department' => 'CE', 'batch' => '15th', 'phone' => '01712000103', 'hall_or_address' => 'Boral Hall, Room 118', 'bio' => 'Civil Engineering 15th batch. Fast meetup at Academic Lobby.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Maliha Mim', 'email' => 'mim.bba@bauet.ac.bd', 'student_id' => '22108011', 'department' => 'BBA', 'batch' => '15th', 'phone' => '01712000104', 'hall_or_address' => 'Bonolota Hall, Room 405', 'bio' => 'BBA student sharing notes, books & dorm essentials.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Sadia Afrin', 'email' => 'sadia.ice@bauet.ac.bd', 'student_id' => '21106021', 'department' => 'ICE', 'batch' => '14th', 'phone' => '01712000105', 'hall_or_address' => 'Bonolota Hall, Room 109', 'bio' => 'ICE student — electronics, headphones & study guides.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Rakibul Islam', 'email' => 'rakib.me@bauet.ac.bd', 'student_id' => '20102005', 'department' => 'ME', 'batch' => '13th', 'phone' => '01712000106', 'hall_or_address' => 'Boral Hall, Room 410', 'bio' => 'Graduating ME senior selling & giving away campus items.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Tanjim Rahman', 'email' => 'tanjim.eng@bauet.ac.bd', 'student_id' => '23107014', 'department' => 'ENG', 'batch' => '16th', 'phone' => '01712000107', 'hall_or_address' => 'Day Scholar (Qadirabad)', 'bio' => 'English Dept fresher looking for books & sports gear.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Farhana Yasmin', 'email' => 'farhana.llb@bauet.ac.bd', 'student_id' => '22109007', 'department' => 'LLB', 'batch' => '15th', 'phone' => '01712000108', 'hall_or_address' => 'Bonolota Hall, Room 302', 'bio' => 'LLB student. Meetups at BAUET Cafeteria.', 'is_verified' => true, 'status' => 'active'],
            ['full_name' => 'Mehedi Hasan (Pending)', 'email' => 'pending.student@bauet.ac.bd', 'student_id' => '24104099', 'department' => 'CSE', 'batch' => '17th', 'phone' => '01712000109', 'hall_or_address' => 'Boral Hall', 'bio' => 'Awaiting email verification.', 'is_verified' => false, 'status' => 'active'],
            ['full_name' => 'Suspended Demo User', 'email' => 'spammer.test@bauet.ac.bd', 'student_id' => '20109999', 'department' => 'BBA', 'batch' => '13th', 'phone' => '01712000110', 'hall_or_address' => 'Off Campus', 'bio' => 'Demo suspended account for admin panel testing.', 'is_verified' => true, 'status' => 'suspended', 'suspended_reason' => 'Repeated duplicate spam listings reported by students.'],
        ];

        $students = [];
        foreach ($studentSpecs as $spec) {
            $students[$spec['email']] = User::updateOrCreate(
                ['email' => $spec['email']],
                [
                    'full_name' => $spec['full_name'],
                    'student_id' => $spec['student_id'],
                    'department' => $spec['department'],
                    'batch' => $spec['batch'],
                    'phone' => $spec['phone'],
                    'hall_or_address' => $spec['hall_or_address'],
                    'bio' => $spec['bio'],
                    'password' => Hash::make('Bauet@123'),
                    'role' => 'student',
                    'is_verified' => $spec['is_verified'],
                    'email_verified_at' => $spec['is_verified'] ? now() : null,
                    'status' => $spec['status'],
                    'suspended_reason' => $spec['suspended_reason'] ?? null,
                ]
            );
        }

        $rafi = $students['rafi.cse@bauet.ac.bd'];
        $nusrat = $students['nusrat.eee@bauet.ac.bd'];
        $fahim = $students['fahim.ce@bauet.ac.bd'];
        $mim = $students['mim.bba@bauet.ac.bd'];
        $sadia = $students['sadia.ice@bauet.ac.bd'];
        $rakib = $students['rakib.me@bauet.ac.bd'];
        $tanjim = $students['tanjim.eng@bauet.ac.bd'];
        $farhana = $students['farhana.llb@bauet.ac.bd'];

        // 2. Seed 28 Realistic Campus Listings across all 8 categories & 4 types
        $items = [
            // For Sale (16)
            ['seller' => $rafi, 'cat' => 'electronics-gadgets', 'title' => 'Casio fx-991EX ClassWiz Scientific Calculator', 'type' => 'sell', 'price' => 1450, 'cond' => 'like_new', 'spot' => 'BAUET Central Library', 'desc' => 'Original Casio ClassWiz fx-991EX with hard slide cover. Used for 1 semester, battery fresh. Perfect for CSE/EEE/CE exams.', 'emoji' => '🧮', 'c1' => '#6537EB', 'c2' => '#B033DB'],
            ['seller' => $nusrat, 'cat' => 'lab-engineering-gear', 'title' => 'Arduino Uno R3 Complete Sensor Starter Kit', 'type' => 'sell', 'price' => 1850, 'cond' => 'like_new', 'spot' => 'Academic Building Lobby', 'desc' => 'Includes Arduino Uno R3, breadboard, ultrasonic sensor, LCD 16x2, servo motor, jumper wires, and organizer box.', 'emoji' => '🤖', 'c1' => '#4F46E5', 'c2' => '#7C3AED'],
            ['seller' => $fahim, 'cat' => 'lab-engineering-gear', 'title' => 'Engineering Drawing Board + T-Square Set', 'type' => 'sell', 'price' => 950, 'cond' => 'good', 'spot' => 'Boral Hall Gate', 'desc' => 'Standard A2 drawing board with acrylic T-square, set squares, and carrying bag. Ideal for 1st year CE/ME students.', 'emoji' => '📐', 'c1' => '#0EA5E9', 'c2' => '#6537EB'],
            ['seller' => $mim, 'cat' => 'academic-books-notes', 'title' => 'Principles of Accounting & Finance (BBA Bundle)', 'type' => 'sell', 'price' => 550, 'cond' => 'good', 'spot' => 'BAUET Cafeteria', 'desc' => '3 clean textbooks + printed mid/final suggestion sheets for BBA 2nd and 3rd semester.', 'emoji' => '📚', 'c1' => '#E84852', 'c2' => '#FA5A39'],
            ['seller' => $sadia, 'cat' => 'electronics-gadgets', 'title' => 'Sony WH-CH520 Wireless Bluetooth Headphones', 'type' => 'sell', 'price' => 3600, 'cond' => 'like_new', 'spot' => 'Bonolota Hall Gate', 'desc' => '50-hour battery life, USB-C fast charging, crystal clear mic for online viva and coding sessions. Comes with box.', 'emoji' => '🎧', 'c1' => '#7C3AED', 'c2' => '#D34478'],
            ['seller' => $rakib, 'cat' => 'bicycles-transport', 'title' => 'Phoenix 26-inch Mountain Bicycle (Campus Ready)', 'type' => 'sell', 'price' => 6800, 'cond' => 'good', 'spot' => 'BAUET Main Gate (Qadirabad)', 'desc' => 'Well-maintained campus cycle with fresh brake pads, bell, mudguard, and heavy-duty chain lock included.', 'emoji' => '🚲', 'c1' => '#059669', 'c2' => '#0D9488'],
            ['seller' => $rafi, 'cat' => 'academic-books-notes', 'title' => 'Introduction to Algorithms (CLRS 3rd Ed) Hardcover', 'type' => 'sell', 'price' => 480, 'cond' => 'good', 'spot' => 'BAUET Central Library', 'desc' => 'Clean copy with zero torn pages. Essential for CSE Algorithms & Competitive Programming courses.', 'emoji' => '📖', 'c1' => '#6537EB', 'c2' => '#D34478'],
            ['seller' => $farhana, 'cat' => 'hall-dorm-essentials', 'title' => 'Miyako 1.8L Stainless Steel Electric Kettle', 'type' => 'sell', 'price' => 850, 'cond' => 'like_new', 'spot' => 'Bonolota Hall Gate', 'desc' => 'Boils water in 2 minutes for late-night coffee and noodles during exam weeks. Auto shut-off working perfectly.', 'emoji' => '☕', 'c1' => '#FA5A39', 'c2' => '#FC7152'],
            ['seller' => $tanjim, 'cat' => 'musical-creative', 'title' => 'Signature Acoustic Guitar + Padded Gig Bag', 'type' => 'sell', 'price' => 4200, 'cond' => 'good', 'spot' => 'BAUET Cafeteria', 'desc' => 'Warm tone acoustic guitar with new D-Addario strings, 3 picks, capo, and waterproof padded bag.', 'emoji' => '🎸', 'c1' => '#D97706', 'c2' => '#FA5A39'],
            ['seller' => $nusrat, 'cat' => 'lab-engineering-gear', 'title' => 'Digital Multimeter (UNI-T UT33D+) with Probes', 'type' => 'sell', 'price' => 1100, 'cond' => 'new', 'spot' => 'Academic Building Lobby', 'desc' => 'Brand new backlit digital multimeter for EEE/ICE electronics lab courses. Includes fresh AAA batteries.', 'emoji' => '⚡', 'c1' => '#6537EB', 'c2' => '#4F46E5'],
            ['seller' => $fahim, 'cat' => 'hall-dorm-essentials', 'title' => 'Foldable Wooden Bed Study Table with Cup Holder', 'type' => 'sell', 'price' => 650, 'cond' => 'good', 'spot' => 'Boral Hall Gate', 'desc' => 'Sturdy foldable laptop & study desk for hostel beds. Includes tablet slot and anti-slip legs.', 'emoji' => '🪑', 'c1' => '#EA580C', 'c2' => '#FC7152'],
            ['seller' => $sadia, 'cat' => 'electronics-gadgets', 'title' => 'Logitech K380 Multi-Device Bluetooth Keyboard', 'type' => 'sell', 'price' => 2300, 'cond' => 'like_new', 'spot' => 'BAUET Central Library', 'desc' => 'Compact silent wireless keyboard — pairs with laptop, tablet, and phone simultaneously.', 'emoji' => '⌨️', 'c1' => '#6537EB', 'c2' => '#9333EA'],
            ['seller' => $rakib, 'cat' => 'sports-fitness', 'title' => 'Yonex Carbonex Badminton Racket Pair + Shuttlecocks', 'type' => 'sell', 'price' => 1400, 'cond' => 'good', 'spot' => 'Boral Hall Gate', 'desc' => '2 lightweight badminton rackets with fresh grip tape and half tube of feather shuttlecocks for winter campus games.', 'emoji' => '🏸', 'c1' => '#0284C7', 'c2' => '#6537EB'],
            ['seller' => $mim, 'cat' => 'fashion-accessories', 'title' => 'Waterproof 15.6" Laptop Backpack (USB Port)', 'type' => 'sell', 'price' => 1150, 'cond' => 'like_new', 'spot' => 'BAUET Cafeteria', 'desc' => 'Minimalist charcoal backpack with padded laptop compartment and external USB charging pass-through.', 'emoji' => '🎒', 'c1' => '#334155', 'c2' => '#6537EB'],
            ['seller' => $farhana, 'cat' => 'academic-books-notes', 'title' => 'Constitutional Law & Jurisprudence Complete Set', 'type' => 'sell', 'price' => 620, 'cond' => 'good', 'spot' => 'Academic Building Lobby', 'desc' => '4 essential LLB reference volumes with neat sticky-note tabs for quick exam revision.', 'emoji' => '⚖️', 'c1' => '#B033DB', 'c2' => '#E84852'],
            ['seller' => $tanjim, 'cat' => 'hall-dorm-essentials', 'title' => 'Rechargeable LED Study Desk Lamp (3 Brightness Modes)', 'type' => 'sell', 'price' => 520, 'cond' => 'like_new', 'spot' => 'BAUET Central Library', 'desc' => 'Eye-care warm/cool LED lamp that runs 6 hours during load-shedding. USB rechargeable.', 'emoji' => '💡', 'c1' => '#F59E0B', 'c2' => '#FA5A39'],

            // Exchange / Swap (5)
            ['seller' => $nusrat, 'cat' => 'electronics-gadgets', 'title' => 'ESP32 WiFi + Bluetooth IoT Dev Board Bundle', 'type' => 'exchange', 'price' => 0, 'cond' => 'like_new', 'spot' => 'Academic Building Lobby', 'desc' => '2x ESP32 boards + OLED display + relay module. Looking to swap for CSE/EEE reference books or a USB-C hub.', 'ex_pref' => 'USB-C Hub, Power Bank, or Digital Electronics Textbook', 'emoji' => '🔌', 'c1' => '#6537EB', 'c2' => '#B033DB'],
            ['seller' => $rafi, 'cat' => 'electronics-gadgets', 'title' => 'Baseus 10000mAh 20W Fast Charging Power Bank', 'type' => 'exchange', 'price' => 0, 'cond' => 'good', 'spot' => 'BAUET Central Library', 'desc' => 'Slim digital-display power bank in great condition. Happy to exchange for a good mechanical keyboard or Arduino kit.', 'ex_pref' => 'Arduino Kit, Headphones, or Lab Gear', 'emoji' => '🔋', 'c1' => '#7C3AED', 'c2' => '#FA5A39'],
            ['seller' => $fahim, 'cat' => 'sports-fitness', 'title' => 'Nivia Shining Star Size-5 Football (Barely Used)', 'type' => 'exchange', 'price' => 0, 'cond' => 'like_new', 'spot' => 'Boral Hall Gate', 'desc' => 'Used twice on BAUET central field. Looking to swap for a cricket bat or badminton racket.', 'ex_pref' => 'Cricket Bat or Badminton Racket', 'emoji' => '⚽', 'c1' => '#059669', 'c2' => '#6537EB'],
            ['seller' => $sadia, 'cat' => 'academic-books-notes', 'title' => 'Computer Networking (Kurose & Ross) + Lab Manual', 'type' => 'exchange', 'price' => 0, 'cond' => 'good', 'spot' => 'Bonolota Hall Gate', 'desc' => 'Clean textbook + printed Wireshark lab manual. Want to swap for Database Management Systems or OS textbook.', 'ex_pref' => 'Operating Systems or DBMS Textbook', 'emoji' => '🌐', 'c1' => '#6537EB', 'c2' => '#0EA5E9'],
            ['seller' => $tanjim, 'cat' => 'musical-creative', 'title' => 'Beginner Sketching & Watercolor Art Kit (36 Pcs)', 'type' => 'exchange', 'price' => 0, 'cond' => 'new', 'spot' => 'BAUET Cafeteria', 'desc' => 'Unused graphite pencils, watercolor cakes, and A4 sketch pad. Open to swap for classic English novels.', 'ex_pref' => 'English Literature Novels or Study Lamp', 'emoji' => '🎨', 'c1' => '#D34478', 'c2' => '#FC7152'],

            // Free Giveaways (4)
            ['seller' => $rakib, 'cat' => 'lab-engineering-gear', 'title' => 'White Cotton Engineering Lab Coat (Size L) — Free', 'type' => 'giveaway', 'price' => 0, 'cond' => 'good', 'spot' => 'Boral Hall Gate', 'desc' => 'Graduating senior giving away clean white lab coat for any 1st-year BAUET student who needs it.', 'emoji' => '🥼', 'c1' => '#FA5A39', 'c2' => '#F59E0B'],
            ['seller' => $mim, 'cat' => 'academic-books-notes', 'title' => '1st Year Calculus & Physics Handwritten Notes Bundle', 'type' => 'giveaway', 'price' => 0, 'cond' => 'good', 'spot' => 'BAUET Central Library', 'desc' => 'Complete spiral-bound lecture notes + past semester question bank. Free for 16th/17th batch freshers!', 'emoji' => '📝', 'c1' => '#E84852', 'c2' => '#FC7152'],
            ['seller' => $farhana, 'cat' => 'hall-dorm-essentials', 'title' => 'Plastic Desk Pen & Book Organizer Rack — Free', 'type' => 'giveaway', 'price' => 0, 'cond' => 'fair', 'spot' => 'Bonolota Hall Gate', 'desc' => 'Moving rooms, giving away a clean 3-tier desk organizer for free. Pickup at Bonolota Hall gate.', 'emoji' => '🗂️', 'c1' => '#D34478', 'c2' => '#FA5A39'],
            ['seller' => $rafi, 'cat' => 'academic-books-notes', 'title' => 'C Programming & Discrete Math Lab Sheets (Free)', 'type' => 'giveaway', 'price' => 0, 'cond' => 'good', 'spot' => 'Academic Building Lobby', 'desc' => 'Printed CSE 1st & 2nd semester solved lab problems and quiz prep sheets. Free pickup on campus.', 'emoji' => '💻', 'c1' => '#6537EB', 'c2' => '#FA5A39'],

            // Wanted Posts (3)
            ['seller' => $tanjim, 'cat' => 'electronics-gadgets', 'title' => 'Wanted: Used 1080p Monitor (22-24 inch) for Dorm', 'type' => 'wanted', 'price' => 6500, 'cond' => 'good', 'spot' => 'BAUET Main Gate (Qadirabad)', 'desc' => 'Looking for a clean 22" or 24" IPS monitor with HDMI cable for coding and study. Budget around ৳6,500.', 'emoji' => '🖥️', 'c1' => '#6537EB', 'c2' => '#0284C7'],
            ['seller' => $fahim, 'cat' => 'bicycles-transport', 'title' => 'Wanted: Second-Hand Campus Bicycle under ৳5,000', 'type' => 'wanted', 'price' => 5000, 'cond' => 'used', 'spot' => 'Boral Hall Gate', 'desc' => 'Need a working single-speed or geared bicycle for commuting between Qadirabad and BAUET campus.', 'emoji' => '🔍', 'c1' => '#0EA5E9', 'c2' => '#6537EB'],
            ['seller' => $sadia, 'cat' => 'academic-books-notes', 'title' => 'Wanted: Signals & Systems (Oppenheim) Textbook', 'type' => 'wanted', 'price' => 400, 'cond' => 'good', 'spot' => 'BAUET Central Library', 'desc' => 'Looking to buy or borrow Oppenheim Signals & Systems for this semester. Can meet at Central Library.', 'emoji' => '📘', 'c1' => '#4F46E5', 'c2' => '#B033DB'],
        ];

        $createdProducts = [];
        foreach ($items as $idx => $item) {
            $slug = Str::slug(Str::limit($item['title'], 60, '')).'-demo-'.($idx + 1);
            $category = $categories[$item['cat']] ?? $categories->first();

            $product = Product::updateOrCreate(
                ['slug' => $slug],
                [
                    'seller_id' => $item['seller']->id,
                    'category_id' => $category->id,
                    'title' => $item['title'],
                    'description' => $item['desc'],
                    'listing_type' => $item['type'],
                    'price' => $item['price'],
                    'is_negotiable' => true,
                    'item_condition' => $item['cond'],
                    'meetup_location' => $item['spot'],
                    'exchange_preference' => $item['ex_pref'] ?? null,
                    'status' => 'available',
                    'views_count' => rand(12, 145),
                ]
            );

            if ($product->images()->count() === 0) {
                $imgPath = $this->createDemoSvg(
                    'demo-item-'.($idx + 1).'.svg',
                    $item['title'],
                    $category->name.' • '.$item['spot'],
                    $item['c1'],
                    $item['c2'],
                    $item['emoji']
                );
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $imgPath,
                    'is_primary' => true,
                    'sort_order' => 0,
                ]);
            }

            $createdProducts[$idx] = $product;
        }

        // 3. Seed Interactive Demo Data for Rafi (Demo Student) & Admin
        if (BuyRequest::count() < 3) {
            // Incoming buy requests on Rafi's calculator (#0) & CLRS book (#6)
            BuyRequest::create([
                'product_id' => $createdProducts[0]->id,
                'buyer_id' => $fahim->id,
                'offered_price' => 1400,
                'proposed_meetup' => 'BAUET Central Library',
                'message' => 'Bhai, 1400 taka-te ajke 3tar dike library-r shamne nite parbo?',
                'status' => 'pending',
            ]);
            BuyRequest::create([
                'product_id' => $createdProducts[6]->id,
                'buyer_id' => $tanjim->id,
                'offered_price' => 450,
                'proposed_meetup' => 'BAUET Cafeteria',
                'message' => 'Need CLRS for CSE 2101! Can meet after lunch break.',
                'status' => 'pending',
            ]);
            // Outgoing buy request from Rafi on Nusrat's Arduino kit (#1)
            BuyRequest::create([
                'product_id' => $createdProducts[1]->id,
                'buyer_id' => $rafi->id,
                'offered_price' => 1750,
                'proposed_meetup' => 'Academic Building Lobby',
                'message' => 'Apu, Arduino kit-er shathe ki jumper wire shob thik ache? 1750-e nibo.',
                'status' => 'pending',
            ]);
        }

        if (ExchangeRequest::count() < 2) {
            // Incoming exchange proposal on Rafi's Power Bank (#17)
            ExchangeRequest::create([
                'target_product_id' => $createdProducts[17]->id,
                'offered_product_id' => $createdProducts[16]->id,
                'requester_id' => $nusrat->id,
                'owner_id' => $rafi->id,
                'proposed_meetup' => 'Academic Building Lobby',
                'message' => 'Swap my ESP32 IoT bundle for your Baseus power bank?',
                'status' => 'pending',
            ]);
            // Outgoing exchange proposal from Rafi on Sadia's Networking Book (#19)
            ExchangeRequest::create([
                'target_product_id' => $createdProducts[19]->id,
                'offered_product_id' => $createdProducts[6]->id,
                'requester_id' => $rafi->id,
                'owner_id' => $sadia->id,
                'proposed_meetup' => 'BAUET Central Library',
                'message' => 'Want to swap my CLRS hardcover for your Computer Networking book?',
                'status' => 'pending',
            ]);
        }

        // Seed 2 Demo Transactions (1 in_progress ready to confirm, 1 completed ready to review)
        if (Transaction::count() === 0) {
            // Transaction 1: In Progress (Rafi buying Kettle from Farhana -> ready to confirm!)
            $tx1 = Transaction::create([
                'transaction_code' => 'BAUET-DEMO101',
                'transaction_type' => 'buy',
                'initiator_id' => $rafi->id,
                'counterparty_id' => $farhana->id,
                'agreed_amount' => 800,
                'meetup_location' => 'Bonolota Hall Gate',
                'initiator_confirmed' => false,
                'counterparty_confirmed' => true,
                'status' => 'in_progress',
            ]);
            TransactionItem::create([
                'transaction_id' => $tx1->id,
                'product_id' => $createdProducts[7]->id,
                'from_user_id' => $farhana->id,
                'to_user_id' => $rafi->id,
                'item_role' => 'primary',
                'agreed_price' => 800,
            ]);
            $createdProducts[7]->update(['status' => 'reserved']);

            // Transaction 2: Completed (Rafi bought Study Lamp from Tanjim -> ready for Rafi to leave a review!)
            $tx2 = Transaction::create([
                'transaction_code' => 'BAUET-DEMO102',
                'transaction_type' => 'buy',
                'initiator_id' => $rafi->id,
                'counterparty_id' => $tanjim->id,
                'agreed_amount' => 500,
                'meetup_location' => 'BAUET Central Library',
                'initiator_confirmed' => true,
                'counterparty_confirmed' => true,
                'status' => 'completed',
                'completed_at' => now()->subDay(),
            ]);
            TransactionItem::create([
                'transaction_id' => $tx2->id,
                'product_id' => $createdProducts[15]->id,
                'from_user_id' => $tanjim->id,
                'to_user_id' => $rafi->id,
                'item_role' => 'primary',
                'agreed_price' => 500,
            ]);
            $createdProducts[15]->update(['status' => 'sold']);

            // Review from Tanjim to Rafi (so Rafi has a 5-star rating on dashboard!)
            Review::create([
                'transaction_id' => $tx2->id,
                'reviewer_id' => $tanjim->id,
                'reviewee_id' => $rafi->id,
                'rating' => 5,
                'comment' => 'Super punctual meetup at Central Library! Smooth and friendly campus deal.',
            ]);
        }

        // Seed Demo Messages for Rafi
        if (Message::count() === 0) {
            Message::create(['sender_id' => $fahim->id, 'receiver_id' => $rafi->id, 'product_id' => $createdProducts[0]->id, 'body' => 'Assalamu Alaikum Rafi bhai! Casio fx-991EX calculator ta ki ekhono available ache?', 'is_read' => false]);
            Message::create(['sender_id' => $rafi->id, 'receiver_id' => $fahim->id, 'product_id' => $createdProducts[0]->id, 'body' => 'Walaikum Assalam Fahim! Ha available ache, 1400-e nite parba.', 'is_read' => true]);
            Message::create(['sender_id' => $nusrat->id, 'receiver_id' => $rafi->id, 'product_id' => $createdProducts[17]->id, 'body' => 'Hi Rafi, I sent an exchange proposal for your Baseus power bank. Let me know if we can meet at Academic Lobby!', 'is_read' => false]);
            Message::create(['sender_id' => $farhana->id, 'receiver_id' => $rafi->id, 'product_id' => $createdProducts[7]->id, 'body' => 'I confirmed handoff on my side for the electric kettle (BAUET-DEMO101). Please confirm from your Transactions tab!', 'is_read' => false]);
        }

        // Seed Demo Wishlist Favorites for Rafi
        foreach ([$createdProducts[1], $createdProducts[4], $createdProducts[5], $createdProducts[8]] as $favProd) {
            Favorite::firstOrCreate(['user_id' => $rafi->id, 'product_id' => $favProd->id]);
        }

        // Seed Demo Notifications for Rafi
        if (Notification::where('user_id', $rafi->id)->count() === 0) {
            Notification::create(['user_id' => $rafi->id, 'type' => 'buy_request', 'title' => 'New Buy Request Received', 'body' => 'Fahim Chowdhury offered ৳1,400 for Casio fx-991EX ClassWiz Scientific Calculator.', 'link_url' => '/requests', 'is_read' => false]);
            Notification::create(['user_id' => $rafi->id, 'type' => 'exchange_request', 'title' => 'New Exchange Proposal', 'body' => 'Nusrat Jahan proposed swapping ESP32 IoT Bundle for your Baseus Power Bank.', 'link_url' => '/requests', 'is_read' => false]);
            Notification::create(['user_id' => $rafi->id, 'type' => 'handoff_confirmed', 'title' => 'Partner Confirmed Handoff', 'body' => 'Farhana Yasmin confirmed handoff for BAUET-DEMO101. Confirm on your side to finish.', 'link_url' => '/transactions', 'is_read' => false]);
            Notification::create(['user_id' => $rafi->id, 'type' => 'new_review', 'title' => 'You Received a 5-Star Review!', 'body' => 'Tanjim Rahman rated your campus transaction (BAUET-DEMO102).', 'link_url' => '/dashboard', 'is_read' => true]);
        }

        // Seed Demo Moderation Reports for Admin Panel
        if (Report::count() === 0) {
            Report::create([
                'reporter_id' => $rafi->id,
                'reported_user_id' => $rakib->id,
                'reported_product_id' => $createdProducts[5]->id,
                'reason' => 'Misleading Price or Condition',
                'details' => 'Demo report for Admin testing: please check whether bicycle gear shifter condition is clearly stated.',
                'status' => 'open',
            ]);
            Report::create([
                'reporter_id' => $mim->id,
                'reported_user_id' => $tanjim->id,
                'reported_product_id' => $createdProducts[8]->id,
                'reason' => 'Duplicate or Spam',
                'details' => 'Demo report for Admin testing: student posted a similar guitar listing earlier.',
                'status' => 'open',
            ]);
            Report::create([
                'reporter_id' => $nusrat->id,
                'reported_user_id' => $students['spammer.test@bauet.ac.bd']->id,
                'reported_product_id' => null,
                'reason' => 'Harassment / Misconduct',
                'details' => 'Off-campus spammer account flagged by multiple students.',
                'status' => 'resolved',
                'admin_notes' => 'Account suspended by BAUET campus moderation.',
                'resolved_by' => $admin?->id,
            ]);
        }

        // Seed Sample Activity Logs
        ActivityLog::create([
            'user_id' => $admin?->id,
            'action' => 'demo_data_seeded',
            'entity_type' => 'System',
            'entity_id' => null,
            'ip_address' => '127.0.0.1',
            'details' => 'Seeded 28 BAUET demo listings, 10 demo students, requests, transactions, messages, reviews, and moderation reports.',
        ]);
    }
}
