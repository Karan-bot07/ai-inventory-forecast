import React, { useState } from 'react';
import { 
  Building2, 
  Stethoscope, 
  AlertTriangle, 
  ShieldAlert, 
  Activity, 
  Calendar, 
  CheckCircle2, 
  HeartPulse, 
  Sparkles,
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
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import { InventoryItem } from '../types';

interface HospitalDashboardProps {
  items: InventoryItem[];
  onNavigate: (tab: string, arg?: any) => void;
}

export default function HospitalDashboard({ items, onNavigate }: HospitalDashboardProps) {
  // Filter for HOSPITAL items
  const hospitalItems = items.filter(item => item.businessUnit === 'HOSPITAL');

  const departments = [
    { name: 'Dialysis Department', count: hospitalItems.filter(i => i.department === 'Dialysis Department').length, icon: Activity, color: '#06b6d4', valueIndex: 0 },
    { name: 'Oncology Department', count: hospitalItems.filter(i => i.department === 'Oncology Department').length, icon: HeartPulse, color: '#f43f5e', valueIndex: 0 },
    { name: 'Orthopedic Department', count: hospitalItems.filter(i => i.department === 'Orthopedic Department').length, icon: Sparkles, color: '#d97706', valueIndex: 0 },
    { name: 'Maternity Department', count: hospitalItems.filter(i => i.department === 'Maternity Department').length, icon: Stethoscope, color: '#10b981', valueIndex: 0 }
  ];

  // Expiry monitoring list
  // Medical items have expiryDates, sort by soonest first
  const expiryMonitoring = hospitalItems
    .filter(i => i.expiryDate)
    .map(i => {
      const expDate = new Date(i.expiryDate!);
      const today = new Date('2026-06-08'); // match environment simulated snapshot
      const diffTime = expDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      let status: 'CRITICAL_EXPIRED' | 'NEAR_EXPIRY' | 'SAFE' = 'SAFE';
      if (diffDays <= 0) {
        status = 'CRITICAL_EXPIRED';
      } else if (diffDays <= 180) { // under 6 months
        status = 'NEAR_EXPIRY';
      }

      return {
        ...i,
        daysToExpiry: diffDays,
        status
      };
    })
    .sort((a, b) => a.daysToExpiry - b.daysToExpiry);

  // Emergency supply state monitors
  const emergencySupplies = hospitalItems.filter(i => i.isEmergencyStock);

  return (
    <div className="space-y-6" id="hospital-dashboard-container">
      {/* Header Info */}
      <div className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="hospital-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/10 rounded-none">
            <Stethoscope size={20} />
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-widest text-[#1A1A1A]/50 font-bold block mb-0.5">CLINICAL STORES & STERILE BIOLOGICALS</span>
            <h1 className="text-2xl font-serif italic font-bold text-[#1A1A1A]">Vijay Hospital Division</h1>
            <p className="text-xs text-gray-500 font-sans">Clinical sterile vaults, dialysis sets, sterile delivery kits and oncology chemo ampoules.</p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button 
            id="hosp-goto-inventory"
            onClick={() => onNavigate('inventory')}
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] bg-transparent border border-[#1A1A1A]/15 hover:bg-[#F9F8F6] rounded-none transition-all"
          >
            Sterile Batch Records
          </button>
          <button 
            id="hosp-goto-forecasting"
            onClick={() => onNavigate('forecasting')}
            className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white bg-[#1A1A1A] hover:bg-zinc-800 rounded-none transition-all active:scale-95"
          >
            Clinical Drug Forecasting
          </button>
        </div>
      </div>

      {/* Expiry Risk Grid Warning Banner */}
      {expiryMonitoring.some(itm => itm.status === 'NEAR_EXPIRY') && (
        <div className="bg-red-50 border border-[#8C1D1A]/20 text-[#8C1D1A] p-4 rounded-none flex items-start gap-3" id="expiry-risk-banner">
          <AlertTriangle size={16} className="text-[#8C1D1A] shrink-0 mt-0.5" />
          <div className="text-xs font-sans leading-relaxed">
            <span className="font-bold uppercase tracking-wider text-[9px] block mb-1">Active Expiry Alert (FEFO Schedule)</span>
            Several chemotherapy supplies or Dialyzer clinical filters expand past 6 months before expiry limit. Restock and dispatch batches immediately on a First-Expired, First-Out (FEFO) schedule.
          </div>
        </div>
      )}

      {/* Department-wise Inventory Grid */}
      <div className="border-b border-[#1A1A1A]/30 pb-2 pt-2.5" id="dept-grid-header-wrap">
        <h2 className="text-xs font-sans font-bold text-[#1A1A1A] tracking-[0.2em] uppercase" id="dept-grid-header">Clinical Care Departments</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="hospital-depts-grid">
        {departments.map((dept, idx) => {
          const IconComponent = dept.icon;
          
          // Calculate cumulative valuation for this department
          const deptItems = hospitalItems.filter(i => i.department === dept.name);
          const valuation = deptItems.reduce((acc, i) => acc + (i.currentStock * i.unitPrice), 0);
          const isBelowMin = deptItems.some(i => i.currentStock <= i.minStock);

          return (
            <div key={idx} className="bg-white border border-[#1A1A1A]/15 rounded-none p-5 space-y-4 relative" id={`dept-card-${idx}`}>
              <div className="flex items-center justify-between">
                <div className="p-2 rounded-none text-white bg-[#1A1A1A]">
                  <IconComponent size={16} />
                </div>
                <span className="text-[10px] font-mono font-bold text-gray-400">{dept.count} lines</span>
              </div>

              <div>
                <h4 className="text-xs font-serif italic font-semibold text-[#1A1A1A]">{dept.name}</h4>
                <p className="text-xl font-serif text-[#1A1A1A] mt-1 font-bold">
                  ₹{valuation.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </p>
                <p className="text-[9px] text-gray-450 font-mono">Department Valuation</p>
              </div>

              {isBelowMin ? (
                <span className="inline-flex items-center text-[9px] font-bold uppercase tracking-wider text-white bg-[#8C1D1A] px-2 py-0.5 rounded-none">
                  Deficit Detected
                </span>
              ) : (
                <span className="inline-flex items-center text-[9px] font-semibold uppercase tracking-wider text-gray-500 bg-[#F9F8F6] border border-gray-200 px-2 py-0.5 rounded-none">
                  Safe Reserves
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Half Span Split: Safe/Emergency stocks + Expiry listings */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" id="hospital-split-panel">
        
        {/* Left Side: Expiry Log Tracking (Span 3) */}
        <div className="lg:col-span-3 bg-white border border-[#1A1A1A]/15 rounded-none p-5 space-y-4 flex flex-col justify-between" id="hospital-expiry-card">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base flex items-center gap-1.5">
              <Calendar className="text-[#8C1D1A]" size={16} /> Drug and Consumable Expiry Logs
            </h3>
            <p className="text-[11px] text-gray-500">Batch-tracked sterile medications and implants sorted by nearest expiration date</p>
          </div>

          <div className="overflow-x-auto border border-[#1A1A1A]/10 rounded-none pt-2" id="expiry-table-container">
            <table className="w-full text-left text-xs" id="expiry-table">
              <thead className="bg-[#F9F8F6] text-[#1A1A1A] border-b border-[#1A1A1A]/15 font-mono text-[9px] uppercase tracking-wider" id="expiry-table-head">
                <tr>
                  <th className="p-2.5 font-semibold">Biological / Supply Component</th>
                  <th className="p-2.5 font-semibold">Batch</th>
                  <th className="p-2.5 font-semibold">Expiry Date</th>
                  <th className="p-2.5 text-right font-semibold">Days left</th>
                  <th className="p-2.5 text-center font-semibold">Status Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100" id="expiry-table-body">
                {expiryMonitoring.map((item, idx) => {
                  let alertBadge = 'bg-[#F9F8F6] text-[#1A1A1A] border border-[#1A1A1A]/15';
                  let textDays = 'text-gray-500';

                  if (item.status === 'NEAR_EXPIRY') {
                    alertBadge = 'bg-amber-50 text-amber-800 border border-amber-300';
                    textDays = 'text-amber-805 font-mono font-bold';
                  } else if (item.status === 'CRITICAL_EXPIRED') {
                    alertBadge = 'bg-red-50 text-[#8C1D1A] border border-[#8C1D1A]/30 animate-pulse';
                    textDays = 'text-[#8C1D1A] font-mono font-bold';
                  }

                  return (
                    <tr key={idx} className="hover:bg-[#F9F8F6]/40" id={`exp-row-${item.id}`}>
                      <td className="p-2.5 font-bold text-gray-800">
                        <div className="flex flex-col">
                          <span className="font-serif italic font-semibold text-[#1A1A1A]">{item.name}</span>
                          <span className="text-[10px] text-gray-400 font-mono mt-0.5">{item.department}</span>
                        </div>
                      </td>
                      <td className="p-2.5 font-mono text-[#1A1A1A] text-[11px]">{item.batchNumber || 'N/A'}</td>
                      <td className="p-2.5 text-gray-600 font-mono text-[11px]">{item.expiryDate}</td>
                      <td className={`p-2.5 text-right font-mono text-[11px] ${textDays}`}>{item.daysToExpiry} days</td>
                      <td className="p-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded-none text-[8px] font-bold uppercase font-mono ${alertBadge}`}>
                          {item.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100 pt-3 flex justify-end" id="expiry-actions">
            <button 
              id="hosp-expiry-audit-btn"
              onClick={() => onNavigate('inventory')}
              className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-zinc-800 transition-colors text-white rounded-none text-[9px] font-bold uppercase tracking-widest inline-flex items-center gap-1 active:scale-95"
            >
              Exhaustive Expiry Audit <ArrowRight size={10} />
            </button>
          </div>
        </div>

        {/* Right Side: Emergency Stock status tracking (Span 2) */}
        <div className="lg:col-span-2 bg-white border border-[#1A1A1A]/15 rounded-none p-5 space-y-4 flex flex-col justify-between" id="hospital-emergency-card">
          <div>
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm md:text-base flex items-center gap-1.5">
              <ShieldAlert className="text-[#8C1D1A]" size={16} /> Critical Emergency Stocks
            </h3>
            <p className="text-[11px] text-gray-500 font-sans">Specially flagged critical crash-cart drugs or neonatal breathing lines</p>
          </div>

          <div className="space-y-3 my-auto pt-2" id="emergency-list">
            {emergencySupplies.map((item, idx) => {
              const isBelow = item.currentStock <= item.minStock;

              return (
                <div key={idx} className="p-3 bg-[#F9F8F6] hover:bg-zinc-100/50 rounded-none border border-[#1A1A1A]/10 flex items-center justify-between transition-colors" id={`emergency-item-${item.id}`}>
                  <div className="space-y-0.5">
                    <h5 className="text-xs font-serif font-bold text-[#1A1A1A]">{item.name}</h5>
                    <p className="text-[9px] text-gray-450 uppercase font-semibold font-mono tracking-wider">{item.department.split(' ')[0]}</p>
                  </div>

                  <div className="text-right">
                    <span className={`inline-block px-1.5 py-0.5 rounded-none text-[8px] font-bold uppercase font-mono border ${
                      isBelow ? 'bg-red-50 text-[#8C1D1A] border-[#8C1D1A]/30 font-bold' : 'bg-transparent text-gray-500 border-gray-200'
                    }`}>
                      {isBelow ? 'DEPLETED' : 'SECURE'}
                    </span>
                    <p className="text-[11px] font-mono font-bold text-[#1A1A1A] mt-1">{item.currentStock} {item.unit}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-gray-150 pt-3 flex items-center justify-between text-xs" id="emergency-summary">
            <span className="text-[10px] text-gray-400">Crash Cart Assets: <strong className="text-[#1A1A1A] font-mono">{emergencySupplies.length}</strong></span>
            <button 
              id="hosp-maternity-forecast-btn"
              onClick={() => onNavigate('forecasting')}
              className="px-3 py-1.5 bg-[#1A1A1A] hover:bg-zinc-800 transition-colors text-white rounded-none text-[9px] font-bold uppercase tracking-widest inline-flex items-center gap-1 active:scale-95"
            >
              Calibrate Emergency Orders <ArrowRight size={10} />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
