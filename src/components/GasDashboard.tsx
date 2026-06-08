import React, { useState } from 'react';
import { 
  Flame, 
  Database, 
  Ship, 
  Navigation, 
  ArrowRight,
  TrendingUp,
  AlertCircle,
  TrendingDown,
  Info
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart,
  Line,
  Cell
} from 'recharts';
import { InventoryItem, InventoryTransaction } from '../types';

interface GasDashboardProps {
  items: InventoryItem[];
  transactions: InventoryTransaction[];
  onNavigate: (tab: string, arg?: any) => void;
}

export default function GasDashboard({ items, transactions, onNavigate }: GasDashboardProps) {
  // Filter for GAS items
  const gasItems = items.filter(item => item.businessUnit === 'GAS');

  // Segregate categories
  const rawMaterials = gasItems.filter(item => item.category === 'Raw Materials');
  const finishedProducts = gasItems.filter(item => item.category === 'Finished Products');

  // Tank/storage information
  const storageTanks = [
    { id: 'T-101', name: 'Natural Gas Sphere Tank', itemId: 'ITEM-GAS-01', cap: 800, unit: 'Tons' },
    { id: 'D-03', name: 'Cryogenic Nitrogen Area', itemId: 'ITEM-GAS-02', cap: 400, unit: 'Tons' },
    { id: 'F-201', name: 'Liquid Ammonia Cold Tank', itemId: 'ITEM-GAS-03', cap: 600, unit: 'Tons' },
    { id: 'C-09', name: 'Cylindrical Nitric Acid Dyke', itemId: 'ITEM-GAS-04', cap: 60000, unit: 'Liters' },
    { id: 'S-20', name: 'Industrial Sulfur Powder Shed', itemId: 'ITEM-GAS-05', cap: 200, unit: 'Tons' }
  ];

  // Synthesize Ammonia estimation
  // Chemical equation: N2 + 3H2 -> 2NH3
  // In our simplified logic: To produce 1 Ton of Ammonia (ITEM-GAS-03), we consume:
  // - 1.2 Tons of Natural Gas (ITEM-GAS-01, representing the hydrogen feedstock reformer)
  // - 0.4 Tons of Nitrogen (ITEM-GAS-02)
  const gasFeedstock = gasItems.find(i => i.id === 'ITEM-GAS-01')?.currentStock || 0;
  const nitrogenFeedstock = gasItems.find(i => i.id === 'ITEM-GAS-02')?.currentStock || 0;

  const maxAmmoniaByGas = gasFeedstock / 1.2;
  const maxAmmoniaByNitrogen = nitrogenFeedstock / 0.4;
  const maxAmmoniaToday = Math.min(maxAmmoniaByGas, maxAmmoniaByNitrogen);
  const limitingReactant = maxAmmoniaByGas < maxAmmoniaByNitrogen ? 'Natural Gas' : 'High Purity Nitrogen';

  // Export pipeline / container simulation status
  const exportShipments = [
    { containerId: 'CONT-AM-991', destination: 'Rotterdam, NL', chemical: 'Liquid Ammonia', quantity: '180 Tons', estDeparture: '12 hours', status: 'Loading' },
    { containerId: 'CONT-NA-332', destination: 'Singapore', chemical: 'Nitric Acid', quantity: '24,000 Liters', estDeparture: 'Completed', status: 'Sailed' },
    { containerId: 'CONT-AM-996', destination: 'Tokyo, JP', chemical: 'Liquid Ammonia', quantity: '210 Tons', estDeparture: '2 days', status: 'Scheduled' }
  ];

  return (
    <div className="space-y-6" id="gas-dashboard-container">
      {/* Header Info Banner */}
      <div className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="gas-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/10 rounded-none">
            <Flame size={20} />
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold block mb-0.5">CHEMICAL PRODUCTION division</span>
            <h1 className="text-2xl font-serif italic font-bold text-[#1A1A1A]">Vijay Gas Industry</h1>
            <p className="text-xs text-gray-500">Chemical feedstock management, cold cryogenic storage & high pressure tankers.</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            id="gas-goto-inventory"
            onClick={() => onNavigate('inventory')}
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] bg-transparent border border-[#1A1A1A]/15 hover:bg-[#F9F8F6] rounded-none transition-all"
          >
            Liquid Logs
          </button>
          <button 
            id="gas-goto-forecasting"
            onClick={() => onNavigate('forecasting')}
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white bg-[#1A1A1A] hover:bg-zinc-800 rounded-none transition-all active:scale-95"
          >
            AI Production Predictor
          </button>
        </div>
      </div>

      {/* Production Planning & Limiting Reactant Panel */}
      <div className="bg-white text-[#1A1A1A] rounded-none p-5 border border-[#1A1A1A] grid grid-cols-1 md:grid-cols-3 gap-6" id="gas-production-planner">
        <div className="md:col-span-2 space-y-4">
          <span className="text-[10px] uppercase tracking-widest text-[#1A1A1A]/55 font-bold block">Stoichiometric Yield Matrix</span>
          <h2 className="text-lg font-serif italic font-bold text-[#1A1A1A] flex items-center gap-2">
            Ammonia Synthetic Production Estimator
          </h2>
          <p className="text-xs text-gray-605 leading-relaxed">
            Calculated via automated stoichiometry ratios (Haber-Bosch reform pathway). To synthesize 1 Ton of Liquid Ammonia (NH₃), the reaction plant requires <strong>1.2 Tons of Natural Gas Reformer</strong> and <strong>0.4 Tons of Clean Nitrogen</strong>.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/10">
              <span className="text-[9px] uppercase tracking-wider font-bold font-mono text-gray-400">Natural Gas on-site</span>
              <p className="text-base font-bold text-[#1A1A1A] mt-1 font-mono">{gasFeedstock.toLocaleString()} Tons</p>
              <div className="w-full bg-zinc-200 h-1 rounded-none mt-2 overflow-hidden">
                <div className="bg-[#1A1A1A] h-full" style={{ width: `${Math.min(100, (gasFeedstock / 800) * 100)}%` }}></div>
              </div>
            </div>
            <div className="bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/10">
              <span className="text-[9px] uppercase tracking-wider font-bold font-mono text-gray-400">Nitrogen Feed on-site</span>
              <p className="text-base font-bold text-[#1A1A1A] mt-1 font-mono">{nitrogenFeedstock.toLocaleString()} Tons</p>
              <div className="w-full bg-zinc-200 h-1 rounded-none mt-2 overflow-hidden">
                <div className="bg-[#7C7872] h-full" style={{ width: `${Math.min(100, (nitrogenFeedstock / 400) * 100)}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#1A1A1A] text-white rounded-none p-4 flex flex-col justify-between" id="planner-yield-card">
          <div>
            <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase tracking-wider block">Estimated Max Yield</span>
            <span className="text-3xl font-serif text-white block mt-1">
              {maxAmmoniaToday > 0 ? Math.floor(maxAmmoniaToday).toLocaleString() : 0} <span className="text-base">Tons</span>
            </span>
            <span className="text-[10px] text-zinc-400 block mt-1 font-serif italic">Liquid Ammonia synthesizable tomorrow</span>
          </div>

          <div className="border-t border-zinc-800 pt-3 flex items-start gap-2 mt-4" id="limiting-react-indicator">
            <AlertCircle size={14} className="text-[#8C1D1A]" />
            <div className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
              <span className="text-white">Limit:</span> {limitingReactant}
            </div>
          </div>
        </div>
      </div>

      {/* Storage & Cryogenic Tank Visualizer */}
      <div className="border-b border-[#1A1A1A]/30 pb-2 pt-2.5" id="tank-vault-header-wrap">
        <h2 className="text-xs font-sans font-bold text-[#1A1A1A] tracking-[0.2em] uppercase" id="tank-vault-header">Chemical Storage Tank Monitor</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" id="gas-tanks-grid">
        {storageTanks.map((tank, idx) => {
          const item = gasItems.find(i => i.id === tank.itemId);
          const current = item?.currentStock || 0;
          const percentage = Math.min(100, Math.round((current / tank.cap) * 100));

          // Color coded thresholds
          let colorClass = 'bg-[#1A1A1A]';
          let textColor = 'text-[#1A1A1A]';
          let ringColor = 'border-[#1A1A1A]/10';

          if (percentage < 25) {
            colorClass = 'bg-[#8C1D1A] animate-pulse';
            textColor = 'text-[#8C1D1A]';
            ringColor = 'border-[#8C1D1A]/20';
          } else if (percentage > 85) {
            colorClass = 'bg-[#7C7872]';
            textColor = 'text-[#7C7872]';
            ringColor = 'border-[#7C7872]/20';
          } else {
            colorClass = 'bg-[#1A1A1A]';
            textColor = 'text-[#1A1A1A]';
            ringColor = 'border-[#1A1A1A]/10';
          }

          return (
            <div key={idx} className="bg-white rounded-none border border-[#1A1A1A]/15 p-4 flex flex-col justify-between space-y-3" id={`tank-${tank.id}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-gray-400">{tank.id}</span>
                <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-none border ${percentage < 25 ? 'bg-red-50 text-red-800 border-red-200' : 'bg-[#F9F8F6] text-gray-650 border-gray-200'}`}>
                  {percentage}% fill
                </span>
              </div>

              {/* Cylindrical Tank Liquid Representation */}
              <div className="flex items-end justify-center h-28 bg-[#F9F8F6] rounded-none p-1.5 border border-[#1A1A1A]/10 overflow-hidden relative">
                {/* Simulated Grid Lines */}
                <div className="absolute inset-y-0 w-full flex flex-col justify-between pointer-events-none opacity-20 text-[8px] font-mono p-1">
                  <div>80%</div>
                  <div>50%</div>
                  <div>20%</div>
                </div>

                {/* Wave Element */}
                <div 
                  className={`w-full rounded-none transition-all duration-1000 ${colorClass}`}
                  style={{ height: `${percentage}%` }}
                ></div>
              </div>

              <div className="text-xs">
                <h4 className="font-serif italic font-semibold text-[#1A1A1A] line-clamp-1">{tank.name}</h4>
                <div className="flex items-center justify-between text-gray-500 mt-1 font-mono text-[9px]">
                  <span>{current.toLocaleString()} {tank.unit}</span>
                  <span>/ {tank.cap} {tank.unit}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Split Analytics Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="gas-analytics-split">
        {/* Left Card: Inventory Comparison Bar Chart */}
        <div className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 space-y-4" id="gas-raw-vs-fin">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base">Division Chemical Stocks</h3>
            <p className="text-[11px] text-gray-500">(Tons / Liters) compared against minimum safety requirements</p>
          </div>

          <div className="h-[240px] w-full pt-1" id="gas-recharts-bar">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gasItems} margin={{ left: -10, right: 10, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#E5E2DC" vertical={false} />
                <XAxis dataKey="name" stroke="#1A1A1A" fontSize={9} tickLine={false} tickFormatter={(val) => val.split(' ')[0]} className="font-mono" />
                <YAxis stroke="#1A1A1A" fontSize={9} axisLine={false} tickLine={false} className="font-mono" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#F9F8F6', border: '1px solid #1A1A1A', borderRadius: '0px', color: '#1A1A1A', fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Bar dataKey="currentStock" name="Current Stock" fill="#1A1A1A" radius={[0, 0, 0, 0]}>
                  {gasItems.map((entry, index) => (
                    <Cell key={index} fill={entry.currentStock <= entry.minStock ? '#8C1D1A' : '#1A1A1A'} />
                  ))}
                </Bar>
                <Bar dataKey="minStock" name="Min Safety Level" fill="#cbd5e1" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Card: Shipping Logistics and Export containers tracker */}
        <div className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 space-y-4 flex flex-col justify-between" id="gas-exports-container">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base flex items-center gap-2">
              <Ship className="text-[#8C1D1A]" size={16} /> Global Export Consignments Fleet
            </h3>
            <p className="text-[11px] text-gray-500 font-sans">Live tracking of active tankers, cold containers and ocean cargo ready for custom dispatch parameters.</p>
          </div>

          <div className="divide-y divide-gray-105" id="shipments-logistics-list">
            {exportShipments.map((shipment, idx) => (
              <div key={idx} className="flex items-center justify-between py-3" id={`shipment-${idx}`}>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#1A1A1A]">{shipment.containerId}</span>
                    <span className="text-[10px] text-gray-400">→</span>
                    <span className="text-xs font-serif italic font-semibold text-[#1A1A1A]">{shipment.destination}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
                    <span>{shipment.chemical}</span>
                    <span>•</span>
                    <span className="font-bold text-[#8C1D1A]">{shipment.quantity}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className={`inline-block px-1.5 py-0.5 rounded-none text-[8px] font-bold uppercase font-mono ${
                    shipment.status === 'Sailed' ? 'bg-[#F9F8F6] text-gray-650 border border-gray-200' :
                    shipment.status === 'Loading' ? 'bg-[#8C1D1A] text-white animate-pulse' :
                    'bg-zinc-100 text-[#1A1A1A]'
                  }`}>
                    {shipment.status}
                  </span>
                  <p className="text-[9px] font-mono text-gray-400 mt-1">{shipment.estDeparture}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-3 flex justify-end" id="exports-action-container">
            <button 
              id="gas-track-consignments-btn"
              onClick={() => onNavigate('suppliers')}
              className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-zinc-800 transition-colors text-white rounded-none text-[9px] font-bold uppercase tracking-widest inline-flex items-center gap-1 active:scale-95"
            >
              Logistical Shipping Partners <ArrowRight size={10} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
