<?php

namespace App\Modules\Sales\POS\Presentation\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Finance\Payments\Application\Contracts\SalePaymentMethods;
use App\Modules\Platform\CompanySettings\Application\Contracts\CompanyBranding;
use App\Modules\Sales\POS\Application\Actions\PostInvoice;
use App\Modules\Sales\POS\Application\Contracts\CashierShiftRepository;
use App\Modules\Sales\POS\Application\Queries\GetInvoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Gate;

class InvoiceController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [new Middleware('can:sales.pos.invoices.create', only: ['store', 'methods']),
            new Middleware('can:sales.pos.invoices.post', only: ['store', 'methods'])];
    }

    public function store(Request $request, PostInvoice $action, CompanyBranding $branding): JsonResponse
    {
        $decoration = ['logo_url' => $branding->logoUrl(), 'receipt_logo_position' => $branding->receiptLogoPosition()];

        return response()->json([...$action->handle($request->except('_token'), (int) $request->user()->id), 'branding' => $decoration], 201);
    }

    public function show(string $id, Request $request, GetInvoice $query, CompanyBranding $branding): JsonResponse
    {
        $viewAll = Gate::allows('sales.pos.invoices.view');
        if (! $viewAll) {
            Gate::authorize('sales.pos.invoices.post');
        }

        return response()->json([...$query->handle($id, (int) $request->user()->id, $viewAll),
            'branding' => ['logo_url' => $branding->logoUrl(), 'receipt_logo_position' => $branding->receiptLogoPosition()]]);
    }

    public function methods(Request $request, SalePaymentMethods $methods, CashierShiftRepository $shifts): JsonResponse
    {
        $active = $shifts->active((int) $request->user()->id);

        return response()->json(['methods' => $active === null ? [] : $methods->forDrawer($active['account_id'])]);
    }
}
