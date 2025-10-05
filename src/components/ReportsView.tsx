import React, { useState } from 'react';
import { FileText, Download, Calendar } from 'lucide-react';

export function ReportsView() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const reports = [
    {
      id: 'inventory-valuation',
      name: 'Inventory Valuation Report',
      description: 'Current stock value by location and SKU',
      icon: '📊',
    },
    {
      id: 'sales-analysis',
      name: 'Sales Analysis',
      description: 'Revenue, units sold, and margin by product',
      icon: '💰',
    },
    {
      id: 'purchase-history',
      name: 'Purchase History',
      description: 'Complete purchase order history with suppliers',
      icon: '🛒',
    },
    {
      id: 'stock-movement',
      name: 'Stock Movement Report',
      description: 'All inventory transactions and transfers',
      icon: '📦',
    },
    {
      id: 'margin-analysis',
      name: 'Margin Analysis',
      description: 'Gross profit and margins by SKU and category',
      icon: '📈',
    },
    {
      id: 'aging-report',
      name: 'Aging Stock Report',
      description: 'Slow-moving and aging inventory items',
      icon: '⏳',
    },
    {
      id: 'low-stock',
      name: 'Low Stock Report',
      description: 'Items below reorder point requiring attention',
      icon: '⚠️',
    },
    {
      id: 'expiry-tracking',
      name: 'Expiry Tracking',
      description: 'Products approaching expiration date',
      icon: '📅',
    },
  ];

  const handleGenerateReport = (reportId: string) => {
    alert(`Generating ${reportId} report for ${dateRange.from} to ${dateRange.to}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
        <p className="text-slate-600 mt-1">Generate insights and export data</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-4">
          <Calendar className="w-5 h-5 text-slate-400" />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">From Date</label>
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">To Date</label>
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="text-4xl">{report.icon}</div>
              <button
                onClick={() => handleGenerateReport(report.id)}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-bold text-slate-900 mb-2">{report.name}</h3>
            <p className="text-sm text-slate-600 mb-4">{report.description}</p>
            <button
              onClick={() => handleGenerateReport(report.id)}
              className="w-full px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition text-sm font-medium"
            >
              Generate Report
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Export Formats
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-slate-200 rounded-lg hover:border-slate-900 hover:bg-slate-50 transition">
            <FileText className="w-5 h-5" />
            <span className="font-medium">Export as CSV</span>
          </button>
          <button className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-slate-200 rounded-lg hover:border-slate-900 hover:bg-slate-50 transition">
            <FileText className="w-5 h-5" />
            <span className="font-medium">Export as PDF</span>
          </button>
          <button className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-slate-200 rounded-lg hover:border-slate-900 hover:bg-slate-50 transition">
            <FileText className="w-5 h-5" />
            <span className="font-medium">Export as Excel</span>
          </button>
        </div>
      </div>
    </div>
  );
}
