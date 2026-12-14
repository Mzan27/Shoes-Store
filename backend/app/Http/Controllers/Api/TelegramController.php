<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\TelegramLog;
use Illuminate\Support\Facades\Http;

class TelegramController extends Controller
{
    public function logs()
    {
        return response()->json([
            'success' => true,
            'data' => TelegramLog::orderBy('created_at', 'desc')->get()
        ]);
    }

    public function test()
    {
        $contactEmail = Setting::where('setting_key', 'contactEmail')->value('setting_value') ?? 'chhoyyeanseou5@gmail.com';
        $botToken = trim((string) (Setting::where('setting_key', 'telegramBotToken')->value('setting_value') ?: env('TELEGRAM_BOT_TOKEN', '')));
        $chatId = trim((string) (Setting::where('setting_key', 'telegramChatId')->value('setting_value') ?: env('TELEGRAM_CHAT_ID', '')));

        $logId = 'tg-' . round(microtime(true) * 1000);
        $testOrderId = 'TEST-' . substr((string)round(microtime(true) * 1000), -4);
        $message = "✅ [TEST DISPATCH - StepUp Shoes]\nBot Status: Connected\nTest ID: #{$testOrderId}\nTime: " . date('Y-m-d H:i:s');

        $delivered = false;
        $status = 'Not Configured (Missing Bot Token / Chat ID)';
        $responseMessage = 'Please configure Telegram Bot Token and Chat ID in Admin Settings first.';

        if ($botToken !== '' && $chatId !== '') {
            try {
                $response = Http::timeout(10)->post("https://api.telegram.org/bot{$botToken}/sendMessage", [
                    'chat_id' => $chatId,
                    'text' => $message,
                    'disable_web_page_preview' => true,
                ]);
                if ($response->successful() && ($response->json('ok') === true)) {
                    $delivered = true;
                    $status = 'Delivered (Telegram Bot API)';
                    $responseMessage = 'Test notification delivered to Telegram successfully.';
                } else {
                    $desc = $response->json('description') ?? ('HTTP ' . $response->status());
                    $status = "Failed ({$desc})";
                    $responseMessage = "Telegram API error: {$desc}";
                }
            } catch (\Throwable $e) {
                $status = 'Failed (' . $e->getMessage() . ')';
                $responseMessage = 'Telegram connection error: ' . $e->getMessage();
            }
        }

        $log = TelegramLog::create([
            'id' => $logId,
            'order_id' => $testOrderId,
            'recipient' => $chatId !== '' ? $chatId : $contactEmail,
            'message' => $message,
            'status' => $status,
            'timestamp' => now()
        ]);

        return response()->json([
            'success' => $delivered,
            'delivered' => $delivered,
            'message' => $responseMessage,
            'log' => $log
        ]);
    }
}
