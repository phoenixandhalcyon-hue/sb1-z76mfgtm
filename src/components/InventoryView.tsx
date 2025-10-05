import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Warehouse, AlertTriangle, Plus } from 'lucide-react';

interface InventoryItem {
  id: string;
  sku_id: string;
  warehouse_id: string;
  batch_number: string;
  quantity_on_hand: number;
  unit_cost: number;
  manufacture_date: string;
  expiry_date: string;
  skus: {
    sku_code: string;
    products: {
      fragrance_name: string;
      brand: string;
    };
  };
  warehouses: {
    name: string;
    code: string;
  };
}

export function InventoryView() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedWarehouse]);

  const loadData = async () => {
    try {
      const [inventoryData, warehousesData] = await Promise.all([
        supabase
          .from('inventory_batches')
          .select(`
            *,
            skus (
              sku_code,
              products (fragrance_name, brand)
            ),
            warehouses (name, code)
          `)
          .then((res) => {
            if (selectedWarehouse !== 'all' && res.data) {
              return {
                ...res,
                data: res.data.filter((item) => item.warehouse_id === selectedWarehouse),
              };
            }
            return res;
          }),
        supabase.from('warehouses').select('*').eq('is_active', true),
      ]);

      if (inventoryData.error) throw inventoryData.error;
      if (warehousesData.error) throw warehousesData.error;

      setInventory(inventoryData.data || []);
      setWarehouses(warehousesData.data || []);
    } catch (error) {
      console.error('Error loading inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalValue = inventory.reduce(
    (sum, item) => sum + item.quantity_on_hand * item.unit_cost,
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventory Management</h1>
          <p className="text-slate-600 mt-1">Track stock levels across all warehouses</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition">
          <Plus className="w-5 h-5" />
          Receive Stock
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-slate-600">Total Inventory Value</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">${totalValue.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-slate-600">Total Items</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{inventory.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-slate-600">Active Warehouses</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{warehouses.length}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <div className="flex items-center gap-4">
          <Warehouse className="w-5 h-5 text-slate-400" />
          <select
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="flex-1 outline-none text-slate-900 border border-slate-300 rounded-lg px-3 py-2"
          >
            <option value="all">All Warehouses</option>
            {warehouses.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Product
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  SKU
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Batch
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Warehouse
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Quantity
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Unit Cost
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Total Value
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Warehouse className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600">No inventory items found</p>
                  </td>
                </tr>
              ) : (
                inventory.map((item) => {
                  const isLowStock = item.quantity_on_hand < 10;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-slate-900">
                            {item.skus?.products?.fragrance_name}
                          </p>
                          <p className="text-sm text-slate-600">{item.skus?.products?.brand}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-slate-900">{item.skus?.sku_code}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-900">{item.batch_number}</td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-900">{item.warehouses?.name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-medium ${
                            isLowStock ? 'text-red-600' : 'text-slate-900'
                          }`}
                        >
                          {item.quantity_on_hand}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-900">${item.unit_cost.toFixed(2)}</td>
                      <td className="px-6 py-4 text-slate-900">
                        ${(item.quantity_on_hand * item.unit_cost).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        {isLowStock ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">
                            <AlertTriangle className="w-3 h-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700">
                            In Stock
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
