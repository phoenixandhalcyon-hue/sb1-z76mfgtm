import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Users, CreditCard as Edit, Trash2 } from 'lucide-react';

interface Supplier {
  id: string;
  name: string;
  code: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  payment_terms: string;
  lead_time_days: number;
  is_active: boolean;
}

export function SuppliersView() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setSuppliers(data || []);
    } catch (error) {
      console.error('Error loading suppliers:', error);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Suppliers</h1>
          <p className="text-slate-600 mt-1">Manage your vendor relationships</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition">
          <Plus className="w-5 h-5" />
          Add Supplier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-slate-600">Total Suppliers</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{suppliers.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-slate-600">Active</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {suppliers.filter((s) => s.is_active).length}
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <p className="text-sm font-medium text-slate-600">Avg Lead Time</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {suppliers.length > 0
              ? Math.round(
                  suppliers.reduce((sum, s) => sum + s.lead_time_days, 0) / suppliers.length
                )
              : 0}{' '}
            days
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Supplier
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Code
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Lead Time
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-slate-600 uppercase">
                  Payment Terms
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
              {suppliers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-600">No suppliers found</p>
                  </td>
                </tr>
              ) : (
                suppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">{supplier.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm text-slate-900">{supplier.code}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-900">{supplier.contact_person || '-'}</td>
                    <td className="px-6 py-4 text-slate-900">{supplier.email || '-'}</td>
                    <td className="px-6 py-4 text-slate-900">{supplier.lead_time_days} days</td>
                    <td className="px-6 py-4 text-slate-900">{supplier.payment_terms || '-'}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          supplier.is_active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {supplier.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition">
                          <Trash2 className="w-4 h-4" />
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
