import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Settings, Warehouse, Users, Bell } from 'lucide-react';

export function SettingsView() {
  const { profile } = useAuth();
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = profile?.role === 'super_admin';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [warehousesData, usersData] = await Promise.all([
        supabase.from('warehouses').select('*').order('name'),
        isAdmin ? supabase.from('user_profiles').select('*').order('full_name') : Promise.resolve({ data: [] }),
      ]);

      if (warehousesData.error) throw warehousesData.error;
      setWarehouses(warehousesData.data || []);
      setUsers(usersData.data || []);
    } catch (error) {
      console.error('Error loading settings data:', error);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-600 mt-1">Manage system configuration and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-slate-100 rounded-lg">
              <Warehouse className="w-5 h-5 text-slate-900" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Warehouses</h2>
              <p className="text-sm text-slate-600">Manage storage locations</p>
            </div>
          </div>

          <div className="space-y-3">
            {warehouses.map((warehouse) => (
              <div
                key={warehouse.id}
                className="p-4 border border-slate-200 rounded-lg hover:border-slate-300 transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-slate-900">{warehouse.name}</p>
                    <p className="text-sm text-slate-600">Code: {warehouse.code}</p>
                    {warehouse.city && (
                      <p className="text-sm text-slate-600 mt-1">{warehouse.city}, {warehouse.country}</p>
                    )}
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      warehouse.is_active
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {warehouse.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
            {isAdmin && (
              <button className="w-full py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-slate-400 hover:text-slate-900 transition">
                + Add Warehouse
              </button>
            )}
          </div>
        </div>

        {isAdmin && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Users className="w-5 h-5 text-slate-900" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">User Management</h2>
                <p className="text-sm text-slate-600">Manage team members and roles</p>
              </div>
            </div>

            <div className="space-y-3">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="p-4 border border-slate-200 rounded-lg hover:border-slate-300 transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{user.full_name}</p>
                      <p className="text-sm text-slate-600">{user.email}</p>
                    </div>
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-700 capitalize">
                      {user.role.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
              <button className="w-full py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 hover:border-slate-400 hover:text-slate-900 transition">
                + Add User
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-slate-100 rounded-lg">
            <Bell className="w-5 h-5 text-slate-900" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Notification Settings</h2>
            <p className="text-sm text-slate-600">Configure alert preferences</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
            <div>
              <p className="font-medium text-slate-900">Low Stock Alerts</p>
              <p className="text-sm text-slate-600">Notify when items fall below reorder point</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-slate-900" />
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
            <div>
              <p className="font-medium text-slate-900">Expiry Warnings</p>
              <p className="text-sm text-slate-600">Alert for products nearing expiration</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-slate-900" />
          </div>

          <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
            <div>
              <p className="font-medium text-slate-900">Order Notifications</p>
              <p className="text-sm text-slate-600">Updates on purchase and sales orders</p>
            </div>
            <input type="checkbox" defaultChecked className="w-5 h-5 rounded text-slate-900" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-slate-100 rounded-lg">
            <Settings className="w-5 h-5 text-slate-900" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">System Preferences</h2>
            <p className="text-sm text-slate-600">General application settings</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Cost Calculation Method
            </label>
            <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent">
              <option value="fifo">FIFO (First In, First Out)</option>
              <option value="lifo">LIFO (Last In, First Out)</option>
              <option value="avg">Weighted Average</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Default Currency
            </label>
            <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent">
              <option value="usd">USD - US Dollar</option>
              <option value="eur">EUR - Euro</option>
              <option value="gbp">GBP - British Pound</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Low Stock Threshold (days)
            </label>
            <input
              type="number"
              defaultValue={14}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-200">
          <button className="px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition">
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
