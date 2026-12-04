import { Autocomplete } from '@/components/shared/autocomplete';
import { Label } from '@/components/ui/label';
import { Users, Warehouse } from 'lucide-react';
import type { CustomerOption, WarehouseOption } from '../types';
import { CustomerAutocomplete } from './customer-autocomplete';

export function SaleContextBar({
    warehouses,
    customers,
    warehouseId,
    customerId,
    onWarehouseChange,
    onCustomerChange,
    activeCustomer,
    disabled = false,
}: {
    warehouses: WarehouseOption[];
    customers: CustomerOption[];
    warehouseId: string;
    customerId: string;
    onWarehouseChange: (id: string) => void;
    onCustomerChange: (id: string) => void;
    activeCustomer?: CustomerOption;
    disabled?: boolean;
}) {
    const customer = activeCustomer?.id === customerId ? activeCustomer : customers.find((row) => row.id === customerId);
    return (
        <div className="grid grid-cols-2 items-end gap-3 bg-[var(--app-panel)] px-4 py-2">
            <div className="min-w-0 space-y-1.5">
                <Label htmlFor="pos-warehouse" className="flex items-center gap-1.5">
                    <Warehouse className="size-4 text-emerald-600 dark:text-emerald-300" />
                    Gudang
                </Label>
                <Autocomplete
                    value={warehouseId}
                    onValueChange={onWarehouseChange}
                    id="pos-warehouse"
                    className="w-full min-w-0 [&>span]:truncate"
                    placeholder="Pilih gudang"
                    options={[
                        warehouses.map((row) => ({
                            value: row.id,
                            label: <>{row.name}</>,
                        })),
                    ]}
                />
            </div>
            <div className="min-w-0 space-y-1.5">
                <div className="flex min-w-0 items-center justify-between gap-2">
                    <Label htmlFor="pos-customer" className="flex items-center gap-1.5">
                        <Users className="size-4 text-sky-600 dark:text-sky-300" />
                        Pelanggan
                    </Label>
                    {customer && <span className="truncate text-xs text-violet-600 dark:text-violet-300">{customer.levelName}</span>}
                </div>
                <CustomerAutocomplete customers={customers} customer={customer} disabled={disabled} onChange={onCustomerChange} />
            </div>
            {warehouses.length === 0 && (
                <p role="status" className="text-destructive text-sm">
                    Belum ada gudang aktif.
                </p>
            )}
            {customers.length === 0 && (
                <p role="status" className="text-destructive text-sm">
                    Belum ada pelanggan aktif.
                </p>
            )}
        </div>
    );
}
