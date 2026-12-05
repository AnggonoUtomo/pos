<?php

namespace App\Modules\Reporting\OperationalReports\Application\Queries;

use App\Modules\Inventory\Stock\Application\Contracts\MinimumStockAlerts;
use App\Modules\Sales\POS\Application\Contracts\InvoiceHistoryReader;
use App\Modules\Sales\POS\Application\Contracts\SalesReportReader;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class DashboardSummary
{
    public function __construct(private OperationalReport $report, private InvoiceHistoryReader $invoices, private MinimumStockAlerts $minimums, private SalesReportReader $sales) {}

    public function handle(bool $viewReports, bool $viewInvoices, ?int $invoiceActorId, bool $viewMinimums = false): array
    {
        $summary = null;
        if ($viewReports) {
            $today = CarbonImmutable::now('Asia/Jakarta')->startOfDay();
            $report = $this->report->handle(['from' => $today->toDateString(), 'to' => $today->toDateString()]);
            $summary = [
                'date' => $report['filters']['from'],
                'sales' => ['count' => $report['sales']['count'], 'total' => $report['sales']['total']],
                'sales_periods' => [
                    'week' => $this->salesPeriod($today->startOfWeek(CarbonInterface::MONDAY), $today->startOfWeek(CarbonInterface::MONDAY)->addWeek()),
                    'month' => $this->salesPeriod($today->startOfMonth(), $today->startOfMonth()->addMonth()),
                ],
                'purchases' => $report['purchases'],
                'sales_returns' => $report['sales_returns'],
                'purchase_returns' => $report['purchase_returns'],
                'payments' => $report['payments'],
                'stock' => ['count' => $report['stock']['count'], 'total_value' => $report['stock']['total_value']],
            ];
        }
        $recent = null;
        if ($viewInvoices) {
            $records = $this->invoices->paginate(1, ['search' => '', 'warehouse_id' => null, 'customer_id' => null,
                'from' => null, 'until' => null], $invoiceActorId);
            $recent = array_slice($records['data'], 0, 5);
        }

        return ['summary' => $summary, 'recent_sales' => $recent, 'low_stock' => $viewMinimums ? $this->minimums->summary() : null,
            'sales_scope' => $viewInvoices ? ($invoiceActorId === null ? 'all' : 'own') : null,
            'generated_at' => now()->toIso8601String()];
    }

    private function salesPeriod(CarbonImmutable $from, CarbonImmutable $until): array
    {
        $sales = $this->sales->summary(
            $from->setTimezone(config('app.timezone'))->toDateTimeString(),
            $until->setTimezone(config('app.timezone'))->toDateTimeString(),
            null,
        );

        return ['from' => $from->toDateString(), 'to' => $until->subDay()->toDateString(),
            'count' => $sales['count'], 'total' => $sales['total']];
    }
}
