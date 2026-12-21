<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // 1. Categories (Flower, Gift Basket, Wine, Spa)
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name_en');
            $table->string('name_ja')->nullable();
            $table->string('name_de')->nullable();
            $table->string('name_fr')->nullable();
            $table->string('name_it')->nullable();
            $table->string('name_es')->nullable();
            $table->string('slug')->unique();
            $table->string('image')->nullable();
            $table->timestamps();
        });

        // 2. Products
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('agent_name')->default('Default Agent');
            $table->string('name_en');
            $table->text('description_en')->nullable();
            $table->string('slug')->unique();
            $table->decimal('price_usd', 10, 2); // শুধুমাত্র বেস প্রাইস (USD)
            $table->string('image')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 3. Exchange Rates টেবিল
        Schema::create('exchange_rates', function (Blueprint $table) {
            $table->id();
            $table->string('currency_code', 3)->unique(); // USD, EUR, JPY
            $table->string('symbol', 5);                  // $, €, ¥
            $table->decimal('rate_from_usd', 12, 4);      // 1 USD সমান কত
            $table->timestamps();
        });

        // 4. Dynamic Shipping Rules (Country + Agent/Product + Day wise)
        Schema::create('shipping_rules', function (Blueprint $table) {
            $table->id();
            $table->string('country_code', 2); // US, JP, DE, FR, IT, ES
            $table->string('agent_name')->default('Default Agent');
            $table->decimal('weekday_fee', 10, 2)->default(15.00);
            $table->decimal('saturday_fee', 10, 2)->default(25.00);
            $table->decimal('sunday_fee', 10, 2)->default(35.00);
            $table->string('allowed_zip_prefix')->nullable(); // ফাঁকা থাকলে সব zipcode
            $table->timestamps();
        });

        // 5 Magic Link Login Tokens
        Schema::create('magic_links', function (Blueprint $table) {
            $table->id();
            $table->string('email')->index();
            $table->string('token')->unique();
            $table->timestamp('expires_at');
            $table->timestamps();
        });

        // 6. Orders
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('email');
            $table->string('country_code', 2);
            $table->string('currency', 3);
            $table->json('billing_address');
            $table->decimal('subtotal', 10, 2);
            $table->decimal('shipping_total', 10, 2);
            $table->decimal('grand_total', 10, 2);
            $table->string('payment_method')->default('demo_card'); // razorpay, paypal, demo_card
            $table->string('payment_status')->default('paid'); // pending, paid, failed
            $table->timestamps();
        });

        // 7. Order Items / Multiple Shipping Addresses per Order
        Schema::create('order_shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained();
            $table->integer('quantity')->default(1);
            $table->string('recipient_name');
            $table->string('address_line');
            $table->string('city');
            $table->string('zipcode');
            $table->string('country_code', 2); // Must match order country
            $table->date('delivery_date');
            $table->text('card_message')->nullable();
            $table->decimal('item_price', 10, 2);
            $table->decimal('shipping_fee', 10, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_shipments');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('magic_links');
        Schema::dropIfExists('shipping_rules');
        Schema::dropIfExists('products');
        Schema::dropIfExists('categories');
    }
};