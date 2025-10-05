import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, TrendingUp, Eye } from 'lucide-react';

interface SalesOrder {
  id: string;
  order_number: string;
  customer_name: string;
  status: string;
  order_date: string;
  fulfillment_date: string | null;
  total: number;
  warehouses: {
    name: string;
  };
}

export function SalesOrdersView() {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('sales_orders')
        .select(`
          *,
          warehouses (name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading sales orders:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors = {
      draft: 'bg-slate-100 text-slate-700',
      confirmed: 'bg-blue-100 text-blue-700',
      allocated: 'bg-amber-100 text-amber-700',
      fulfilled: 'bg-emerald-100 text-emerald-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status as keyof typeof colors] || 'bg-slate-100 text-slate-700';
  };

  const totalRevenue = orders
    .filter((o) => o.status === 'fulfilled')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sales Orders</h1>
          <p className="text-slate-600 mt-1">Manage customer orders and fulfillment</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition">
          <Plus className="w-5 h-5" />
          Create Order
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {['draft', 'confirmed', 'allocated', 'fulfilled', 'cancelled'].map((status) => (
          <div key={status} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <p className="text-sm font-medium text-slate-600 capitalize">{status}</p>
            <p className="text-2xl font-bold text-slate-900 mt-2">
              {orders.filter((o) => o.status === status).length}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">Total Revenue (Fulfilled)</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">${totalRevenue.toFixed(2)}</p>
          </div>
          <TrendingUp className="w-8 h-8 text-emerald-600" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Order Number
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Customer
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Warehouse
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Order Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Fulfilled
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Total
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium text-slate-600 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <TrendingUp className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600">No sales orders found</p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm font-medium text-slate-900">
                        {order.order_number}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-900">{order.customer_name}</td>
                    <td className="px-6 py-4 text-slate-900">{order.warehouses?.name}</td>
                    <td className="px-6 py-4 text-slate-900">
                      {new Date(order.order_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-slate-900">
                      {order.fulfillment_date
                        ? new Date(order.fulfillment_date).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="px-6 py-4 text-slate-900">${order.total.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full capitalize ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end">
                        <button className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
