<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Carbon\Carbon;

// 1. Homepage / Storefront Data (Menus + Banners + Categories + Products with Exchange Rate)
Route::get('/storefront', function (Request $request) {
    $currency = strtoupper($request->query('currency', 'USD'));
    $exchange = DB::table('exchange_rates')->where('currency_code', $currency)->first();
    $rate = $exchange ? (float) $exchange->rate_from_usd : 1.0;
    $symbol = $exchange ? $exchange->symbol : '$';

    $products = DB::table('products')
        ->join('categories', 'products.category_id', '=', 'categories.id')
        ->select('products.*', 'categories.name_en as category_name', 'categories.slug as category_slug')
        ->where('products.is_active', true)
        ->get()
        ->map(function ($p) use ($rate, $currency, $symbol) {
            $p->price = $currency === 'JPY' ? round($p->price_usd * $rate) : round($p->price_usd * $rate, 2);
            $p->symbol = $symbol;
            return $p;
        });

    return response()->json([
        'menus' => DB::table('menus')->where('is_active', true)->orderBy('sort_order')->get(),
        'banners' => DB::table('banners')->where('is_active', true)->get(),
        'categories' => DB::table('categories')->get(),
        'products' => $products,
        'currency' => $currency,
        'symbol' => $symbol,
    ]);
});

// 2. Single Product Detail
Route::get('/product/{slug}', function (Request $request, $slug) {
    $currency = strtoupper($request->query('currency', 'USD'));
    $exchange = DB::table('exchange_rates')->where('currency_code', $currency)->first();
    $rate = $exchange ? (float) $exchange->rate_from_usd : 1.0;
    $symbol = $exchange ? $exchange->symbol : '$';

    $product = DB::table('products')
        ->join('categories', 'products.category_id', '=', 'categories.id')
        ->select('products.*', 'categories.name_en as category_name')
        ->where('products.slug', $slug)
        ->first();

    if (!$product) {
        return response()->json(['error' => 'Not found'], 404);
    }

    $product->price = $currency === 'JPY' ? round($product->price_usd * $rate) : round($product->price_usd * $rate, 2);
    $product->symbol = $symbol;

    return response()->json($product);
});

// 3. Calculate Dynamic Shipping (Zipcode + Delivery Date: Sat/Sun check)
Route::post('/calculate-shipping', function (Request $request) {
    $request->validate([
        'country_code' => 'required|string|size:2',
        'agent_name' => 'required|string',
        'delivery_date' => 'required|date',
        'zipcode' => 'required|string',
    ]);

    $date = Carbon::parse($request->delivery_date);
    $rule = DB::table('shipping_rules')
        ->where('country_code', strtoupper($request->country_code))
        ->where('agent_name', $request->agent_name)
        ->first();

    if (!$rule) {
        return response()->json(['shipping_fee' => 15.00, 'day_type' => 'Standard Delivery']);
    }

    if ($date->isSunday()) {
        $fee = $rule->sunday_fee;
        $dayType = 'Sunday Delivery';
    } elseif ($date->isSaturday()) {
        $fee = $rule->saturday_fee;
        $dayType = 'Saturday Delivery';
    } else {
        $fee = $rule->weekday_fee;
        $dayType = 'Weekday Delivery';
    }

    return response()->json([
        'available' => true,
        'shipping_fee' => (float) $fee,
        'day_type' => $dayType,
        'zipcode' => $request->zipcode,
    ]);
});

// 4. Magic Link Login Request (Demo mode)
Route::post('/auth/magic-link', function (Request $request) {
    $request->validate(['email' => 'required|email']);
    $token = Str::random(40);

    DB::table('magic_links')->insert([
        'email' => $request->email,
        'token' => $token,
        'expires_at' => now()->addMinutes(15),
        'created_at' => now(),
    ]);

    return response()->json([
        'message' => 'Magic link generated!',
        'demo_token' => $token,
        'email' => $request->email,
    ]);
});

// 5. Checkout (Multiple Shipping Addresses - Same Country Validation)
Route::post('/checkout', function (Request $request) {
    $data = $request->validate([
        'email' => 'required|email',
        'country_code' => 'required|string|size:2',
        'currency' => 'required|string|size:3',
        'billing_address' => 'required|array',
        'shipments' => 'required|array|min:1',
        'payment_method' => 'required|string',
    ]);

    foreach ($data['shipments'] as $ship) {
        if (strtoupper($ship['country_code']) !== strtoupper($data['country_code'])) {
            return response()->json(['error' => 'All shipping addresses must be within ' . $data['country_code']], 422);
        }
    }

    $subtotal = collect($data['shipments'])->sum(fn($s) => $s['item_price'] * $s['quantity']);
    $shippingTotal = collect($data['shipments'])->sum('shipping_fee');
    $orderNo = 'FLB-' . strtoupper(Str::random(8));

    $orderId = DB::table('orders')->insertGetId([
        'order_number' => $orderNo,
        'email' => $data['email'],
        'country_code' => $data['country_code'],
        'currency' => $data['currency'],
        'billing_address' => json_encode($data['billing_address']),
        'subtotal' => $subtotal,
        'shipping_total' => $shippingTotal,
        'grand_total' => $subtotal + $shippingTotal,
        'payment_method' => $data['payment_method'],
        'payment_status' => 'paid',
        'created_at' => now(),
    ]);

    foreach ($data['shipments'] as $s) {
        DB::table('order_shipments')->insert([
            'order_id' => $orderId,
            'product_id' => $s['product_id'],
            'quantity' => $s['quantity'],
            'recipient_name' => $s['recipient_name'],
            'address_line' => $s['address_line'],
            'city' => $s['city'],
            'zipcode' => $s['zipcode'],
            'country_code' => $data['country_code'],
            'delivery_date' => $s['delivery_date'],
            'card_message' => $s['card_message'] ?? '',
            'item_price' => $s['item_price'],
            'shipping_fee' => $s['shipping_fee'],
            'created_at' => now(),
        ]);
    }

    return response()->json([
        'success' => true,
        'order_number' => $orderNo,
        'grand_total' => $subtotal + $shippingTotal,
    ]);
});
