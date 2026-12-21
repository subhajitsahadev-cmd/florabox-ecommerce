<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FloraboxSeeder extends Seeder
{
    public function run(): void
    {
        // Categories
        $categories = [
            ['name_en' => 'Flowers', 'name_ja' => 'フラワー', 'name_de' => 'Blumen', 'name_fr' => 'Fleurs', 'name_it' => 'Fiori', 'name_es' => 'Flores', 'slug' => 'flowers'],
            ['name_en' => 'Gift Baskets', 'name_ja' => 'ギフトバスケット', 'name_de' => 'Geschenkkörbe', 'name_fr' => 'Paniers Cadeaux', 'name_it' => 'Cesti Regalo', 'name_es' => 'Cestas de Regalo', 'slug' => 'gift-baskets'],
            ['name_en' => 'Wine & Champagne', 'name_ja' => 'ワイン', 'name_de' => 'Wein', 'name_fr' => 'Vin', 'name_it' => 'Vino', 'name_es' => 'Vino', 'slug' => 'wine'],
            ['name_en' => 'Spa & Wellness', 'name_ja' => 'スパセット', 'name_de' => 'Spa', 'name_fr' => 'Spa', 'name_it' => 'Spa', 'name_es' => 'Spa', 'slug' => 'spa'],
        ];
        DB::table('categories')->insert($categories);

        // Exchange Rates
        DB::table('exchange_rates')->insert([
            ['currency_code' => 'USD', 'symbol' => '$', 'rate_from_usd' => 1.0000],
            ['currency_code' => 'EUR', 'symbol' => '€', 'rate_from_usd' => 0.9200],
            ['currency_code' => 'JPY', 'symbol' => '¥', 'rate_from_usd' => 155.0000],
        ]);

        // Products
        $products = [
            [
                'category_id' => 1,
                'agent_name' => 'GlobalFlora Express',
                'name_en' => 'Royal Red Rose Bouquet (24 Stems)',
                'description_en' => 'Fresh hand-tied red roses delivered directly by local florists.',
                'slug' => 'royal-red-roses',
                'price_usd' => 65.00,
                'image' => 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600'
            ],
            [
                'category_id' => 2,
                'agent_name' => 'ArtisanGourmet Co',
                'name_en' => 'Luxury Chocolate & Fruit Basket',
                'description_en' => 'Assorted Belgian chocolates with seasonal gourmet fruits.',
                'slug' => 'luxury-chocolate-basket',
                'price_usd' => 85.00,
                'image' => 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=600'
            ],
            [
                'category_id' => 3,
                'agent_name' => 'EuroVintners',
                'name_en' => 'Reserve Cabernet & Cheese Box',
                'description_en' => 'Fine vintage red wine paired with artisan crackers and cheese.',
                'slug' => 'reserve-wine-box',
                'price_usd' => 110.00,
                'image' => 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600'
            ],
            [
                'category_id' => 4,
                'agent_name' => 'ZenSpa Direct',
                'name_en' => 'Lavender Aromatherapy Spa Box',
                'description_en' => 'Bath bombs, essential oils, soy candle, and plush towel.',
                'slug' => 'lavender-spa-box',
                'price_usd' => 75.00,
                'image' => 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600'
            ],
        ];
        DB::table('products')->insert($products);

        // Shipping Rules per Country & Agent (Weekday vs Sat vs Sun)
        $countries = ['US', 'JP', 'DE', 'FR', 'IT', 'ES'];
        foreach ($countries as $country) {
            DB::table('shipping_rules')->insert([
                [
                    'country_code' => $country,
                    'agent_name' => 'GlobalFlora Express',
                    'weekday_fee' => $country === 'JP' ? 1500 : 12.00,
                    'saturday_fee' => $country === 'JP' ? 2500 : 20.00,
                    'sunday_fee' => $country === 'JP' ? 3500 : 28.00,
                ],
                [
                    'country_code' => $country,
                    'agent_name' => 'ArtisanGourmet Co',
                    'weekday_fee' => $country === 'JP' ? 1800 : 15.00,
                    'saturday_fee' => $country === 'JP' ? 2800 : 25.00,
                    'sunday_fee' => $country === 'JP' ? 4000 : 35.00,
                ],
            ]);
        }
    }
}