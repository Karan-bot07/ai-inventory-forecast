import React, { useState } from 'react';
import { 
  Building2, 
  Flame, 
  Compass, 
  MapPin, 
  HardHat, 
  Gauge, 
  AlertTriangle, 
  Wrench, 
  Anchor,
  ArrowRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  ComposedChart,
  Line
} from 'recharts';
import { InventoryItem, InventoryTransaction } from '../types';

interface InfraDashboardProps {
  items: InventoryItem[];
  transactions: InventoryTransaction[];
  onNavigate: (tab: string, arg?: any) => void;
}

export default function InfraDashboard({ items, transactions, onNavigate }: InfraDashboardProps) {
  // Filter for INFRA items
  const infraItems = items.filter(item => item.businessUnit === 'INFRA');

  // Multi-site project list database
  const projects = [
    { name: 'NH-48 Golden Quadrilateral Expansion', cementAlloc: 12000, bitumenAlloc: 45, completion: 68 },
    { name: 'Vijay Industrial Park Flyover Base 2', cementAlloc: 4500, bitumenAlloc: 15, completion: 34 },
    { name: 'Southern Coastal Runway Grade-A', cementAlloc: 8500, bitumenAlloc: 82, completion: 15 }
  ];

  // Machinery fleet overview
  const machineryFleet = [
    { id: 'MC-EX-004', name: 'Komatsu Heavy Excavator', status: 'Deployed (NH-48)', utilization: 92, fuelLeft: '45%' },
    { id: 'MC-RL-011', name: 'Hamm Caterpillar Road Roller', status: 'Deployed', utilization: 80, fuelLeft: '22%' },
    { id: 'MC-MX-090', name: 'Schwing Stetter Concrete Mixer', status: 'Maintenance Area', utilization: 0, fuelLeft: '85%' },
    { id: 'MC-AP-101', name: 'Amomatic High Performance Asphalt Plant', status: 'Deployed', utilization: 88, fuelLeft: '60%' }
  ];

  // Runaway Burn calculations:
  // Let's assume daily average consumption coefficients:
  // - OPC-53 Cement: 400 bags / day across sites
  // - Bitumen: 2 Tons / day
  // - High Speed Diesel: 1200 Liters / day
  const cementStock = infraItems.find(i => i.id === 'ITEM-INF-01')?.currentStock || 0;
  const bitumenStock = infraItems.find(i => i.id === 'ITEM-INF-02')?.currentStock || 0;
  const dieselStock = infraItems.find(i => i.id === 'ITEM-INF-04')?.currentStock || 0;

  const runaways = [
    { name: 'OPC-53 Cement Bags', stock: cementStock, burnRate: 450, unit: 'Bags', days: Math.round(cementStock / 450) },
    { name: 'Bitumen (VG-30)', stock: bitumenStock, burnRate: 2.5, unit: 'Tons', days: Math.round(bitumenStock / 2.5) },
    { name: 'High-Speed Diesel', stock: dieselStock, burnRate: 1500, unit: 'Liters', days: Math.round(dieselStock / 1500) }
  ];

  return (
    <div className="space-y-6" id="infra-dashboard-container">
      {/* Header Banner */}
      <div className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="infra-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/10 rounded-none">
            <HardHat size={20} />
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold block mb-0.5">HEAVY ENGINEERING SECTOR</span>
            <h1 className="text-2xl font-serif italic font-bold text-[#1A1A1A]">Vijay Infra Division</h1>
            <p className="text-xs text-gray-500 font-sans">Civil infrastructure networks, bitumen asphalt staging & high-burn fuel reserves.</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            id="infra-goto-inventory"
            onClick={() => onNavigate('inventory')}
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] bg-transparent border border-[#1A1A1A]/15 hover:bg-[#F9F8F6] rounded-none transition-all"
          >
            Site Stock Check
          </button>
          <button 
            id="infra-goto-forecasting"
            onClick={() => onNavigate('forecasting')}
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white bg-[#1A1A1A] hover:bg-zinc-800 rounded-none transition-all active:scale-95"
          >
            Material Forecasting
          </button>
        </div>
      </div>

      {/* Burn Runway and Fuel Levels Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="infra-runways-grid">
        {runaways.map((runway, idx) => {
          let badgeColor = 'bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/10';
          let indicatorColor = 'bg-[#1A1A1A]';

          if (runway.days < 10) {
            badgeColor = 'bg-red-50 text-[#8C1D1A] border border-[#8C1D1A]/25 animate-pulse';
            indicatorColor = 'bg-[#8C1D1A]';
          } else if (runway.days < 25) {
            badgeColor = 'bg-[#F9F8F6] text-[#7C7872] border border-[#7C7872]/20';
            indicatorColor = 'bg-[#7C7872]';
          }

          return (
            <div key={idx} className="bg-white rounded-none p-5 border border-[#1A1A1A]/15 flex flex-col justify-between space-y-4" id={`runway-card-${idx}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-[9px] uppercase font-bold tracking-widest text-gray-400">depletion velocity index</h4>
                  <p className="text-base font-serif italic font-bold text-[#1A1A1A] tracking-tight mt-1">{runway.name}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-none text-[9px] font-bold uppercase ${badgeColor}`}>
                  {runway.days} Days Left
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-gray-500 font-mono">
                  <span>Usage: {runway.burnRate} {runway.unit}/day</span>
                  <span className="font-bold text-[#1A1A1A]">{runway.stock.toLocaleString()} units</span>
                </div>
                <div className="w-full bg-slate-100 h-1 rounded-none overflow-hidden">
                  <div 
                    className={`h-full rounded-none transition-all duration-1000 ${indicatorColor}`}
                    style={{ width: `${Math.min(100, (runway.stock / (runway.burnRate * 35)) * 100)}%` }}
                  ></div>
                </div>
              </div>

              <p className="text-[9px] text-gray-400 font-mono">Stoichiometric calculations based on current project staging speeds.</p>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Project Staging & Machine Fleet */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" id="infra-main-panel-split">
        
        {/* Left: Project Stock allocation ratios (Span 3) */}
        <div className="lg:col-span-3 bg-white border border-[#1A1A1A]/15 rounded-none p-5 space-y-4" id="infra-projects-card">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base">Project-wise Site Allocations</h3>
            <p className="text-[11px] text-gray-500">Current distributed reserves of cement (bags) and bitumen (tons) at active sites</p>
          </div>

          <div className="h-[250px] w-full" id="projects-composed-chart">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={projects} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#E5E2DC" vertical={false} />
                <XAxis dataKey="name" stroke="#1A1A1A" fontSize={9} tickLine={false} tickFormatter={(val) => val.split(' ')[0]} className="font-mono" />
                <YAxis yAxisId="left" stroke="#1A1A1A" fontSize={9} axisLine={false} tickLine={false} label={{ value: 'Cement (Bags)', angle: -90, position: 'insideLeft', fontSize: 9, style: { fill: '#1A1A1A', fontFamily: 'monospace' } }} className="font-mono" />
                <YAxis yAxisId="right" orientation="right" stroke="#8C1D1A" fontSize={9} axisLine={false} tickLine={false} label={{ value: 'Bitumen (Tons)', angle: 90, position: 'insideRight', fontSize: 9, style: { fill: '#8C1D1A', fontFamily: 'monospace' } }} className="font-mono" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#F9F8F6', border: '1px solid #1A1A1A', borderRadius: '0px', color: '#1A1A1A', fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Legend iconSize={8} wrapperStyle={{ fontSize: '10px', bottom: -5, fontFamily: 'monospace' }} />
                <Bar yAxisId="left" dataKey="cementAlloc" name="Allocated Cement" fill="#1A1A1A" radius={[0, 0, 0, 0]} barSize={30} />
                <Line yAxisId="right" type="monotone" dataKey="bitumenAlloc" name="Allocated Bitumen" stroke="#8C1D1A" strokeWidth={1.5} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Project progress badges table */}
          <div className="overflow-x-auto border border-[#1A1A1A]/10 rounded-none pt-2" id="projects-summary-table-container">
            <table className="w-full text-left text-xs" id="projects-summary-table">
              <thead className="bg-[#F9F8F6] text-[#1A1A1A] border-b border-[#1A1A1A]/15 font-mono text-[9px] uppercase tracking-wider" id="projects-table-head">
                <tr>
                  <th className="p-2.5 font-semibold">Active Project Route</th>
                  <th className="p-2.5 text-right font-semibold">Cement</th>
                  <th className="p-2.5 text-right font-semibold">Bitumen</th>
                  <th className="p-2.5 text-right font-semibold font-mono">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100" id="projects-table-body">
                {projects.map((proj, idx) => (
                  <tr key={idx} className="hover:bg-[#F9F8F6]/40" id={`project-tr-${idx}`}>
                    <td className="p-2.5 font-serif italic font-semibold text-[#1A1A1A] flex items-center gap-1.5">
                      <MapPin size={11} className="text-[#8C1D1A]" />
                      {proj.name}
                    </td>
                    <td className="p-2.5 text-right text-gray-600 font-mono text-[11px]">{proj.cementAlloc.toLocaleString()} Bags</td>
                    <td className="p-2.5 text-right text-gray-600 font-mono text-[11px]">{proj.bitumenAlloc} Tons</td>
                    <td className="p-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-mono text-[#1A1A1A] font-bold">{proj.completion}%</span>
                        <div className="w-16 bg-zinc-100 h-1 rounded-none overflow-hidden border border-zinc-200">
                          <div className="bg-[#1A1A1A] h-full" style={{ width: `${proj.completion}%` }}></div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Machinery and Equipment fleet logs (Span 2) */}
        <div className="lg:col-span-2 bg-white border border-[#1A1A1A]/15 rounded-none p-5 space-y-4 flex flex-col justify-between" id="infra-fleets-card">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base">Machinery Fleet Deployment</h3>
            <p className="text-[11px] text-gray-500">Live operational status, utilization index, and on-board diesel level</p>
          </div>

          <div className="space-y-3 my-auto pt-2" id="fleet-list">
            {machineryFleet.map((machine, idx) => (
              <div key={idx} className="p-3 bg-[#F9F8F6] hover:bg-zinc-100/50 rounded-none border border-[#1A1A1A]/10 flex items-center justify-between transition-colors" id={`machine-${machine.id}`}>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono font-bold text-[#1A1A1A] bg-zinc-200 px-1.5 py-0.5 rounded-none">{machine.id}</span>
                    <h5 className="text-xs font-serif font-bold text-[#1A1A1A]">{machine.name}</h5>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-none block ${machine.status.startsWith('Deployed') ? 'bg-[#1A1A1A]' : 'bg-[#8C1D1A]'}`} />
                    {machine.status}
                  </p>
                </div>

                <div className="text-right">
                  <div className="flex items-center gap-1 text-xs font-bold text-[#1A1A1A] justify-end">
                    <Gauge size={12} className="text-gray-400" />
                    <span className="font-mono">{machine.utilization}% util</span>
                  </div>
                  <span className="text-[9px] text-gray-450 font-mono tracking-wide">Diesel: {machine.fuelLeft}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-150 pt-3 flex justify-between items-center" id="fleets-action-container">
            <span className="text-[10px] tracking-tight text-gray-400">Avg Utility: <strong className="text-[#1A1A1A] font-mono">80.2%</strong></span>
            <button 
              id="infra-procurement-recommend-btn"
              onClick={() => onNavigate('forecasting')}
              className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-zinc-800 transition-colors text-white rounded-none text-[9px] font-bold uppercase tracking-widest inline-flex items-center gap-1 active:scale-95"
            >
              Analyze fuel forecasts <ArrowRight size={10} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
