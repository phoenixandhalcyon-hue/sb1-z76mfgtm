import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  TrendingUp,
  Package,
  AlertTriangle,
  DollarSign,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface DashboardStats {
  totalInventoryValue: number;
  totalSkus: number;
  activeAlerts: number;
  monthlyTurnover: number;
  topSellers: Array<{
    sku_code: string;
    fragrance_name: string;
    total_sold: number;
  }>;
  lowStockItems: number;
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [skusData, alertsData, inventoryData] = await Promise.all([
        supabase.from('skus').select('*', { count: 'exact', head: true }),
        supabase
          .from('stock_alerts')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'active'),
        supabase.from('inventory_batches').select('quantity_on_hand, unit_cost'),
      ]);

      let totalValue = 0;
      if (inventoryData.data) {
        totalValue = inventoryData.data.reduce(
          (sum, batch) => sum + batch.quantity_on_hand * batch.unit_cost,
          0
        );
      }

      setStats({
        totalInventoryValue: totalValue,
        totalSkus: skusData.count || 0,
        activeAlerts: alertsData.count || 0,
        monthlyTurnover: 0,
        topSellers: [],
        lowStockItems: alertsData.count || 0,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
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

  const statCards = [
    {
      title: 'Total Inventory Value',
      value: `$${stats?.totalInventoryValue.toFixed(2) || '0.00'}`,
      icon: DollarSign,
      change: '+12.5%',
      changeType: 'increase',
      bgColor: 'bg-emerald-500',
    },
    {
      title: 'Total SKUs',
      value: stats?.totalSkus.toString() || '0',
      icon: Package,
      change: '+3',
      changeType: 'increase',
      bgColor: 'bg-blue-500',
    },
    {
      title: 'Active Alerts',
      value: stats?.activeAlerts.toString() || '0',
      icon: AlertTriangle,
      change: '-2',
      changeType: 'decrease',
      bgColor: 'bg-amber-500',
    },
    {
      title: 'Monthly Turnover',
      value: `$${stats?.monthlyTurnover.toFixed(2) || '0.00'}`,
      icon: TrendingUp,
      change: '+8.2%',
      changeType: 'increase',
      bgColor: 'bg-violet-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-600 mt-1">Monitor your inventory performance and key metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-600">{card.title}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-2">{card.value}</p>
                  <div className="flex items-center gap-2 mt-3">
                    {card.changeType === 'increase' ? (
                      <ArrowUp className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <ArrowDown className="w-4 h-4 text-red-600" />
                    )}
                    <span
                      className={`text-sm font-medium ${
                        card.changeType === 'increase' ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {card.change}
                    </span>
                    <span className="text-sm text-slate-500">vs last month</span>
                  </div>
                </div>
                <div className={`${card.bgColor} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Top Selling SKUs</h3>
          {stats?.topSellers && stats.topSellers.length > 0 ? (
            <div className="space-y-3">
              {stats.topSellers.map((item, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-slate-900">{item.fragrance_name}</p>
                    <p className="text-sm text-slate-600">{item.sku_code}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">{item.total_sold}</p>
                    <p className="text-xs text-slate-600">units sold</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-8">No sales data available yet</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Stock Alerts</h3>
          <div className="space-y-3">
            {stats?.lowStockItems ? (
              <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <div>
                  <p className="font-medium text-slate-900">
                    {stats.lowStockItems} items below reorder point
                  </p>
                  <p className="text-sm text-slate-600">Review inventory to prevent stockouts</p>
                </div>
              </div>
            ) : (
              <p className="text-slate-600 text-center py-8">All stock levels healthy</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
