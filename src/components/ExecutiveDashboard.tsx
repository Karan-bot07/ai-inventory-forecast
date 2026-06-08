import React from 'react';
import { 
  Building2, 
  Truck, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign, 
  CheckCircle2, 
  ArrowRight,
  ShieldAlert,
  Flame,
  HardHat,
  Stethoscope
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import { InventoryItem, Supplier, InventoryTransaction } from '../types';

interface ExecutiveDashboardProps {
  items: InventoryItem[];
  suppliers: Supplier[];
  transactions: InventoryTransaction[];
  onNavigate: (tab: string, arg?: any) => void;
}

export default function ExecutiveDashboard({ 
  items, 
  suppliers, 
  transactions, 
  onNavigate 
}: ExecutiveDashboardProps) {

  // Calculate KPIs
  const totalInventoryValue = items.reduce((sum, item) => sum + (item.currentStock * item.unitPrice), 0);
  const activeSuppliersCount = suppliers.filter(s => s.status === 'Active').length;
  
  // Critical Low Stock Items
  const criticalItems = items.filter(item => item.currentStock <= item.minStock);
  const criticalCount = criticalItems.length;

  // Monthly procurement cost: sum of type = 'INCOMING' in the dataset
  const totalProcurementCost = transactions
    .filter(tx => tx.type === 'INCOMING')
    .reduce((sum, tx) => sum + tx.cost, 0);

  // Business Unit value breakdown
  const buBreakdown = [
    { name: 'Vijay Gas', value: 0, count: 0, color: '#1A1A1A' }, // black ink
    { name: 'Vijay Infra', value: 0, count: 0, color: '#7C7872' }, // warm stone gray
    { name: 'Vijay Hospital', value: 0, count: 0, color: '#8C1D1A' } // deep crimson
  ];

  items.forEach(item => {
    const val = item.currentStock * item.unitPrice;
    if (item.businessUnit === 'GAS') {
      buBreakdown[0].value += val;
      buBreakdown[0].count += 1;
    } else if (item.businessUnit === 'INFRA') {
      buBreakdown[1].value += val;
      buBreakdown[1].count += 1;
    } else if (item.businessUnit === 'HOSPITAL') {
      buBreakdown[2].value += val;
      buBreakdown[2].count += 1;
    }
  });

  // Recent material movement transactions (last 5)
  const recentMovements = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  // Chart data: Monthly transactions activity (incoming vs outgoing aggregates)
  const chartData = [
    { name: 'Jan', Incoming: 45000, Outgoing: 38000 },
    { name: 'Feb', Incoming: 52000, Outgoing: 41000 },
    { name: 'Mar', Incoming: 61000, Outgoing: 48000 },
    { name: 'Apr', Incoming: 58000, Outgoing: 51000 },
    { name: 'May', Incoming: 75000, Outgoing: 62000 },
    { name: 'Jun (Current)', Incoming: totalProcurementCost > 0 ? Math.min(totalProcurementCost, 120000) : 34000, Outgoing: 28000 }
  ];

  return (
    <div className="space-y-6" id="executive-dashboard-container">
      {/* Top Banner */}
      <div className="bg-[#1A1A1A] text-white rounded-none p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b-4 border-[#1A1A1A]" id="exec-banner">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-zinc-400 block mb-1">VJ GROUP ENTERPRISE ARCHIVE</span>
          <h1 className="text-3xl md:text-4xl font-serif italic tracking-tight text-white mb-2" id="exec-title">
            Executive Oversight Console
          </h1>
          <p className="text-zinc-300 max-w-xl text-xs md:text-sm leading-relaxed" id="exec-subtitle">
            Consolidated oversight indexes spanning Gas production, Infrastructure materials, and Surgical Hospital supplies. Guided by trained statistical models.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0" id="exec-banner-actions">
          <button 
            id="exec-btn-forecast"
            onClick={() => onNavigate('forecasting')}
            className="px-4 py-2.5 bg-white text-[#1A1A1A] hover:bg-zinc-150 uppercase tracking-widest text-[9px] font-bold rounded-none flex items-center gap-1.5 active:scale-95 transition-all shadow-xs"
          >
            <TrendingUp size={13} /> Run ML Models
          </button>
          <button 
            id="exec-btn-inventory"
            onClick={() => onNavigate('inventory')}
            className="px-4 py-2.5 bg-transparent text-white border border-zinc-700 hover:border-white hover:bg-white/5 uppercase tracking-widest text-[9px] font-bold rounded-none flex items-center gap-1.5 active:scale-95 transition-all"
          >
            Manage Catalog <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="exec-kpi-grid">
        {/* Card 1: Total Valuation */}
        <div className="bg-white rounded-none p-5 border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition-all flex items-start justify-between" id="kpi-valuation">
          <div className="space-y-3">
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]/50">Aggregate Inventory Index</p>
            <h3 className="text-3xl font-serif font-light text-[#1A1A1A] leading-none">
              ₹{(totalInventoryValue / 10000000).toFixed(2)} <span className="text-lg">Cr</span>
            </h3>
            <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider text-green-800 bg-green-50 px-1.5 py-0.5 border border-green-200">
              +4.2% MOM FLUIDITY
            </span>
          </div>
          <div className="p-2 bg-[#F9F8F6] border border-[#1A1A1A]/10 text-[#1A1A1A]">
            <DollarSign size={18} />
          </div>
        </div>

        {/* Card 2: Low Stock Alerts */}
        <div className="bg-white rounded-none p-5 border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition-all flex items-start justify-between" id="kpi-alerts">
          <div className="space-y-3">
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]/50">Overdrawn Deficit Warning</p>
            <h3 className="text-3xl font-serif font-light text-[#1A1A1A] leading-none">
              {criticalCount} <span className="text-sm italic font-sans text-gray-500">line units</span>
            </h3>
            {criticalCount > 0 ? (
              <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider bg-red-100 text-red-800 border border-red-200 px-1.5 py-0.5 animate-pulse">
                CRITICAL REORDER TRIGGER
              </span>
            ) : (
              <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider bg-green-50 text-green-800 border border-green-200 px-1.5 py-0.5">
                ALL BALANCES SECURE
              </span>
            )}
          </div>
          <div className={`p-2 border ${criticalCount > 0 ? 'bg-red-50 border-red-200 text-red-700' : 'bg-gray-50 border-[#1A1A1A]/10 text-gray-400'}`}>
            {criticalCount > 0 ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          </div>
        </div>

        {/* Card 3: Active Suppliers */}
        <div className="bg-white rounded-none p-5 border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition-all flex items-start justify-between" id="kpi-suppliers">
          <div className="space-y-3">
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]/50">Active Supply Channels</p>
            <h3 className="text-3xl font-serif font-light text-[#1A1A1A] leading-none">
              {activeSuppliersCount} <span className="text-sm italic font-sans text-gray-400">/ {suppliers.length} vendors</span>
            </h3>
            <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-1.5 py-0.5 border border-blue-200">
              96.2% FULFILLMENT RATE
            </span>
          </div>
          <div className="p-2 bg-[#F9F8F6] border border-[#1A1A1A]/10 text-[#1A1A1A]">
            <Truck size={18} />
          </div>
        </div>

        {/* Card 4: Historical Accuracy */}
        <div className="bg-white rounded-none p-5 border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition-all flex items-start justify-between" id="kpi-accuracy">
          <div className="space-y-3">
            <p className="text-[10px] uppercase font-bold tracking-wider text-[#1A1A1A]/50">AI Forecasting Accuracy</p>
            <h3 className="text-3xl font-serif font-light text-[#1A1A1A] leading-none">
              94.8% <span className="text-xs bg-black text-white px-1 leading-none font-sans uppercase">OPTIMAL</span>
            </h3>
            <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider text-purple-800 bg-purple-50 px-1.5 py-0.5 border border-purple-200">
              XGBOOST ALGORITHM FIT
            </span>
          </div>
          <div className="p-2 bg-[#F9F8F6] border border-[#1A1A1A]/10 text-[#1A1A1A]">
            <Building2 size={18} />
          </div>
        </div>
      </div>      {/* Business Units Core Cards */}
      <div className="border-b border-[#1A1A1A]/30 pb-2.5 pt-4" id="divisions-header-wrap">
        <h2 className="text-xs font-sans font-bold text-[#1A1A1A] tracking-[0.2em] uppercase" id="divisions-header">Business Divisions Index</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="exec-bu-grid">
        
        {/* Division: Vijay Gas */}
        <div 
          id="div-gas-card"
          onClick={() => onNavigate('gas')}
          className="bg-white group cursor-pointer border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition-all rounded-none p-5 flex flex-col justify-between h-[190px]"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/10 group-hover:bg-[#1A1A1A] group-hover:text-white transition-colors rounded-none">
              <Flame size={16} />
            </div>
            <span className="text-[10px] font-mono tracking-wider font-medium text-gray-400">Sphere Tanks F-101</span>
          </div>
          <div className="my-auto pt-2">
            <h4 className="text-base font-serif italic font-bold text-[#1A1A1A]">Vijay Gas Industry</h4>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">Chemical formulation, liquid gases & export tankers logistics.</p>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
            <span className="text-xs font-bold text-[#1A1A1A]/80 block">
              ₹{buBreakdown[0].value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
            <div className="flex items-center text-[10px] font-bold uppercase tracking-wider text-gray-400 group-hover:text-black transition-colors gap-1">
              Analyze Sector <ArrowRight size={10} />
            </div>
          </div>
        </div>

        {/* Division: Vijay Infra */}
        <div 
          id="div-infra-card"
          onClick={() => onNavigate('infra')}
          className="bg-white group cursor-pointer border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition-all rounded-none p-5 flex flex-col justify-between h-[190px]"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/10 group-hover:bg-[#1A1A1A] group-hover:text-white transition-colors rounded-none">
              <HardHat size={16} />
            </div>
            <span className="text-[10px] font-mono tracking-wider font-medium text-gray-400">NH-48 Project Base</span>
          </div>
          <div className="my-auto pt-2">
            <h4 className="text-base font-serif italic font-bold text-[#1A1A1A]">Vijay Infra Division</h4>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">Road engineering, tender contracts & construction material stockpiling.</p>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
            <span className="text-xs font-bold text-[#1A1A1A]/80 block">
              ₹{buBreakdown[1].value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
            <div className="flex items-center text-[10px] font-bold uppercase tracking-wider text-gray-400 group-hover:text-black transition-colors gap-1">
              Analyze Sector <ArrowRight size={10} />
            </div>
          </div>
        </div>

        {/* Division: Vijay Hospital */}
        <div 
          id="div-hospital-card"
          onClick={() => onNavigate('hospital')}
          className="bg-white group cursor-pointer border border-[#1A1A1A]/15 hover:border-[#1A1A1A] transition-all rounded-none p-5 flex flex-col justify-between h-[190px]"
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/10 group-hover:bg-[#1A1A1A] group-hover:text-white transition-colors rounded-none">
              <Stethoscope size={16} />
            </div>
            <span className="text-[10px] font-mono tracking-wider font-medium text-gray-400">Surgical sterile labs</span>
          </div>
          <div className="my-auto pt-2">
            <h4 className="text-base font-serif italic font-bold text-[#1A1A1A]">Vijay Hospital Unit</h4>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">Dialysis consumables, chemotherapy kits & high-grade titanium implants.</p>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-3">
            <span className="text-xs font-bold text-[#1A1A1A]/80 block">
              ₹{buBreakdown[2].value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
            <div className="flex items-center text-[10px] font-bold uppercase tracking-wider text-gray-400 group-hover:text-black transition-colors gap-1">
              Analyze Sector <ArrowRight size={10} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts & Table Split */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" id="exec-charts-section">
        {/* Left Span 3: Transaction Movement charts */}
        <div className="lg:col-span-3 bg-white p-5 border border-[#1A1A1A]/15 rounded-none space-y-4" id="exec-history-chart-card">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base">Procurement and Material Flow Trends</h3>
              <p className="text-[11px] text-gray-500">Aggregated tracking of Incoming (Supply purchases) vs Outgoing (Operational releases)</p>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-[#1A1A1A]">
                <span className="w-2 h-2 bg-[#1A1A1A] block"></span> Incoming Cost
              </span>
              <span className="flex items-center gap-1.5 text-[#8C1D1A]">
                <span className="w-2.5 h-2.5 bg-[#8C1D1A] block"></span> Outgoing Volume
              </span>
            </div>
          </div>

          <div className="h-[260px] w-full pt-2" id="flow-recharts-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: -10, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.06}/>
                    <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8C1D1A" stopOpacity={0.06}/>
                    <stop offset="95%" stopColor="#8C1D1A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#E5E2DC" />
                <XAxis dataKey="name" stroke="#1A1A1A" fontSize={10} tickLine={false} className="font-mono" />
                <YAxis stroke="#1A1A1A" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val/1000}k`} className="font-mono" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#F9F8F6', border: '1px solid #1A1A1A', borderRadius: '0px', color: '#1A1A1A', fontSize: '11px', fontFamily: 'monospace' }}
                  formatter={(value: any) => [`₹${parseInt(value).toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="Incoming" stroke="#1A1A1A" strokeWidth={1.5} fillOpacity={1} fill="url(#colorInc)" />
                <Area type="monotone" dataKey="Outgoing" stroke="#8C1D1A" strokeWidth={1} fillOpacity={1} fill="url(#colorOut)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Span 2: Division Stock Distribution */}
        <div className="lg:col-span-2 bg-white p-5 border border-[#1A1A1A]/15 rounded-none space-y-4 flex flex-col justify-between" id="exec-bu-pi-card">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base">Division Capital Distribution</h3>
            <p className="text-[11px] text-gray-500">Total capital valuation allocated by business division</p>
          </div>

          <div className="h-[200px] w-full flex items-center justify-center relative" id="pie-recharts-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={buBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {buBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => [`₹${parseInt(value).toLocaleString()}`, 'Value']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center pointer-events-none" id="pie-center-stat">
              <span className="text-xl font-bold font-serif text-[#1A1A1A]">
                ₹{(totalInventoryValue / 10000000).toFixed(2)}Cr
              </span>
              <span className="text-[8px] text-gray-400 uppercase tracking-widest font-bold">Total Capital</span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-[#1A1A1A]/5" id="pie-legend">
            {buBreakdown.map((bu, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs" id={`legend-item-${idx}`}>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 block" style={{ backgroundColor: bu.color }} />
                  <span className="font-serif italic font-semibold text-[#1A1A1A]">{bu.name}</span>
                  <span className="text-[10px] text-gray-400 font-mono">({bu.count})</span>
                </div>
                <span className="font-mono text-[11px] text-[#1A1A1A]">
                  ₹{bu.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts & Immediate Reorders Section */}
      <div className="bg-white p-5 border border-[#1A1A1A]/15 rounded-none space-y-4" id="exec-disruption-warnings">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base flex items-center gap-2">
              <ShieldAlert className="text-[#8C1D1A]" size={16} /> Business Unit Deficit Report
            </h3>
            <p className="text-[11px] text-gray-500">Real-time indicators for vital raw feedstocks or physical medical inventories below safety lines.</p>
          </div>
          <span className="text-[10px] font-mono font-bold text-red-800 bg-red-50 border border-red-200 px-2 py-0.5 rounded-none uppercase tracking-wider animate-pulse">
            {criticalCount} OVERDRAWN LOGSICALS
          </span>
        </div>

        {criticalCount === 0 ? (
          <div className="bg-[#F9F8F6] text-emerald-800 text-xs p-4 rounded-none flex items-center gap-3 border border-emerald-200" id="no-critical-alert">
            <CheckCircle2 className="text-emerald-600" size={16} />
            <span className="font-serif italic font-medium">Safe State: All primary feedstocks, division machinery consumables, and surgical items hover safely within normal margins.</span>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#1A1A1A]/10 rounded-none" id="critical-items-table-container">
            <table className="w-full text-left text-xs" id="critical-items-table">
              <thead className="bg-[#F9F8F6] text-[#1A1A1A] border-b border-[#1A1A1A]/15 uppercase font-mono tracking-wider text-[10px]" id="critical-table-head">
                <tr>
                  <th className="p-3 font-semibold">Supply Component</th>
                  <th className="p-3 font-semibold">Division</th>
                  <th className="p-3 font-semibold">Location</th>
                  <th className="p-3 text-right font-semibold">Available Stock</th>
                  <th className="p-3 text-right font-semibold">Min limit</th>
                  <th className="p-3 text-right font-semibold">Safe Limit</th>
                  <th className="p-3 text-center font-semibold">Reorder Model</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[#1A1A1A]" id="critical-table-body">
                {criticalItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#F9F8F6]/40 font-sans" id={`crit-item-tr-${item.id}`}>
                    <td className="p-3 font-bold text-[#1A1A1A]">
                      <div className="flex flex-col">
                        <span className="font-serif italic text-sm">{item.name}</span>
                        <span className="text-[9px] text-gray-400 font-mono tracking-wide">{item.id}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex px-1.5 py-0.5 rounded-none text-[9px] uppercase tracking-wider font-bold border ${
                        item.businessUnit === 'GAS' ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white' :
                        item.businessUnit === 'INFRA' ? 'border-[#7C7872] text-[#7C7872]' :
                        'border-[#8C1D1A] text-[#8C1D1A]'
                      }`}>
                        {item.businessUnit === 'GAS' ? 'Vijay Gas' : item.businessUnit === 'INFRA' ? 'Vijay Infra' : 'Vijay Hospital'}
                      </span>
                    </td>
                    <td className="p-3 text-[11px] text-gray-500">
                      {item.storageLocation || item.department || 'N/A'}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-red-800 bg-red-50/20">
                      {item.currentStock.toLocaleString()} {item.unit}
                    </td>
                    <td className="p-3 text-right font-mono text-gray-400">
                      {item.minStock.toLocaleString()} {item.unit}
                    </td>
                    <td className="p-3 text-right font-mono text-gray-650">
                      {item.safeStockLevel.toLocaleString()} {item.unit}
                    </td>
                    <td className="p-3 text-center">
                      <button 
                        id={`btn-crit-reorder-${item.id}`}
                        onClick={() => onNavigate('forecasting', item.id)}
                        className="px-2.5 py-1 bg-[#1A1A1A] hover:bg-zinc-800 text-white rounded-none text-[9px] font-bold uppercase tracking-widest transition-colors py-1 inline-flex items-center gap-1 active:scale-95"
                      >
                        Forecast Reorder <ArrowRight size={10} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
