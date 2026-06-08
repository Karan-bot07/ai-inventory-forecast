import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Layers, 
  Truck, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  Flame, 
  HardHat, 
  Stethoscope, 
  ChevronRight,
  Menu,
  X,
  Sparkles,
  RefreshCw,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Domain imports
import { BusinessUnit, InventoryItem, Supplier, InventoryTransaction, HistoricalConsumption } from './types';
import { INITIAL_SUPPLIERS, INITIAL_ITEMS, INITIAL_TRANSACTIONS, generateHistoricalData } from './data/initialData';

// Component imports
import ExecutiveDashboard from './components/ExecutiveDashboard';
import GasDashboard from './components/GasDashboard';
import InfraDashboard from './components/InfraDashboard';
import HospitalDashboard from './components/HospitalDashboard';
import InventoryManager from './components/InventoryManager';
import SupplierManager from './components/SupplierManager';
import ForecastingEngine from './components/ForecastingEngine';

// Local storage keys
const STOCK_ITEMS_KEY = 'vijay_enterprise_inventory_items';
const SUPPLIERS_KEY = 'vijay_enterprise_suppliers_list';
const TRANSACTIONS_KEY = 'vijay_enterprise_transactions_log';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('executive');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [preselectedItemId, setPreselectedItemId] = useState<string | null>(null);

  // Main Core State
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [historicalData, setHistoricalData] = useState<HistoricalConsumption[]>([]);

  // 1. Initial State Loading from LocalStorage or Fallbacks
  useEffect(() => {
    // Inventory Items
    const storedItems = localStorage.getItem(STOCK_ITEMS_KEY);
    if (storedItems) {
      setItems(JSON.parse(storedItems));
    } else {
      setItems(INITIAL_ITEMS);
      localStorage.setItem(STOCK_ITEMS_KEY, JSON.stringify(INITIAL_ITEMS));
    }

    // Suppliers
    const storedSuppliers = localStorage.getItem(SUPPLIERS_KEY);
    if (storedSuppliers) {
      setSuppliers(JSON.parse(storedSuppliers));
    } else {
      setSuppliers(INITIAL_SUPPLIERS);
      localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(INITIAL_SUPPLIERS));
    }

    // Transactions log
    const storedTransactions = localStorage.getItem(TRANSACTIONS_KEY);
    if (storedTransactions) {
      setTransactions(JSON.parse(storedTransactions));
    } else {
      setTransactions(INITIAL_TRANSACTIONS);
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(INITIAL_TRANSACTIONS));
    }

    // Dynamic historical consumption patterns
    setHistoricalData(generateHistoricalData());
  }, []);

  // Sync utilities to save inventory updates
  const saveItemsState = (updatedItems: InventoryItem[]) => {
    setItems(updatedItems);
    localStorage.setItem(STOCK_ITEMS_KEY, JSON.stringify(updatedItems));
  };

  const saveSuppliersState = (updatedSuppliers: Supplier[]) => {
    setSuppliers(updatedSuppliers);
    localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(updatedSuppliers));
  };

  const saveTransactionsState = (updatedTransactions: InventoryTransaction[]) => {
    setTransactions(updatedTransactions);
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(updatedTransactions));
  };

  // Add Item to Catalog
  const handleAddItem = (newItemPayload: Omit<InventoryItem, 'id' | 'lastUpdated'>) => {
    const nextSeqId = `ITEM-${newItemPayload.businessUnit}-${Math.round(Math.random() * 8999 + 1000)}`;
    const newItem: InventoryItem = {
      ...newItemPayload,
      id: nextSeqId,
      lastUpdated: new Date().toISOString()
    };

    const updated = [newItem, ...items];
    saveItemsState(updated);

    // Create a receipts transaction log if currentStock has opening balance
    if (newItem.currentStock > 0) {
      const openingTx: InventoryTransaction = {
        id: `TX-${Math.round(Math.random() * 89999 + 10000)}`,
        itemId: newItem.id,
        itemName: newItem.name,
        businessUnit: newItem.businessUnit,
        quantity: newItem.currentStock,
        type: 'INCOMING',
        date: new Date().toISOString(),
        referenceId: 'OPENING',
        cost: newItem.currentStock * newItem.unitPrice,
        notes: 'Initial catalog item registration opening reserves'
      };
      saveTransactionsState([openingTx, ...transactions]);
    }
  };

  // Update catalog attributes
  const handleUpdateItem = (id: string, updates: Partial<InventoryItem>) => {
    const updated = items.map(item => {
      if (item.id === id) {
        return {
          ...item,
          ...updates,
          lastUpdated: new Date().toISOString()
        };
      }
      return item;
    });
    saveItemsState(updated);
  };

  // Delete item entirely from index
  const handleDeleteItem = (id: string) => {
    const target = items.find(i => i.id === id);
    if (!target) return;
    
    if (window.confirm(`Are you sure you want to remove item "${target.name}" (${target.id})?`)) {
      const filtered = items.filter(item => item.id !== id);
      saveItemsState(filtered);
    }
  };

  // Process manual or automated stock Adjustments
  const handleAdjustStock = (itemId: string, adjustmentQty: number, referenceId?: string, notes?: string) => {
    const targetItem = items.find(item => item.id === itemId);
    if (!targetItem) return;

    // Calculate updated level bounds
    const newStockAmount = Math.max(0, targetItem.currentStock + adjustmentQty);

    const updatedItems = items.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          currentStock: newStockAmount,
          lastUpdated: new Date().toISOString()
        };
      }
      return item;
    });

    saveItemsState(updatedItems);

    // Record dynamic transaction log
    const tx: InventoryTransaction = {
      id: `TX-${Math.round(Math.random() * 89999 + 10000)}`,
      itemId: targetItem.id,
      itemName: targetItem.name,
      businessUnit: targetItem.businessUnit,
      quantity: adjustmentQty,
      type: adjustmentQty > 0 ? 'INCOMING' : 'OUTGOING',
      date: new Date().toISOString(),
      referenceId: referenceId || 'ADJUST',
      cost: Math.abs(adjustmentQty) * targetItem.unitPrice,
      notes: notes || 'Manual warehouse balance audit adjustment'
    };

    saveTransactionsState([tx, ...transactions]);
  };

  // Register New Supplier
  const handleAddSupplier = (newSupplierPayload: Omit<Supplier, 'id'>) => {
    const prefix = newSupplierPayload.category.includes('Gas') ? 'GAS' : 
                   newSupplierPayload.category.includes('Dialysis') || newSupplierPayload.category.includes('Oncology') || newSupplierPayload.category.includes('Implants') ? 'HOS' : 'INF';
    const nextSeqId = `SUP-${prefix}-${Math.round(Math.random() * 89 + 10)}`;
    const newSupplier: Supplier = {
      ...newSupplierPayload,
      id: nextSeqId
    };

    saveSuppliersState([newSupplier, ...suppliers]);
  };

  // Clean trigger for nested link redirects
  const handleNavigationRedirect = (targetPanel: string, itemIdArg?: string) => {
    if (itemIdArg) {
      setPreselectedItemId(itemIdArg);
    } else {
      setPreselectedItemId(null);
    }
    setActiveTab(targetPanel);
  };

  // Automated notification counter for active low-stock alerts
  const lowStockCount = items.filter(item => item.currentStock <= item.minStock).length;

  // Sidebar Menu List Setup
  const navigationItems = [
    { id: 'executive', name: 'Executive Suite', icon: Layers },
    { id: 'gas', name: 'Vijay Gas Industry', icon: Flame, isBU: true },
    { id: 'infra', name: 'Vijay Infra Division', icon: HardHat, isBU: true },
    { id: 'hospital', name: 'Vijay Hospital Unit', icon: Stethoscope, isBU: true },
    { id: 'inventory', name: 'Inventory Register', icon: Building2 },
    { id: 'suppliers', name: 'Supply Directory', icon: Truck },
    { id: 'forecasting', name: 'AI Forecast Lab', icon: TrendingUp }
  ];

  return (
    <div className="min-h-screen bg-[#F9F8F6] flex flex-col md:flex-row antialiased font-sans text-[#1A1A1A] border-4 md:border-8 border-white box-border" id="enterprise-root">
      
      {/* Dynamic Side Navigation Menu */}
      <aside className="bg-[#1A1A1A] text-white w-full md:w-64 border-r border-[#1A1A1A] shrink-0 flex flex-col justify-between" id="app-sidebar">
        
        <div id="sidebar-top">
          {/* Logo Brand Header */}
          <div className="p-5 border-b border-zinc-800 flex items-center justify-between" id="brand-header">
            <div className="flex items-center gap-2">
              <div id="company-logo" className="w-8 h-8 rounded-none bg-white flex items-center justify-center font-serif font-semibold italic text-[#1A1A1A] text-lg p-0">
                V
              </div>
              <div>
                <h2 className="text-xs font-serif italic tracking-wide uppercase text-white font-bold">Vijay Group</h2>
                <span className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold block">Enterprise Suite</span>
              </div>
            </div>

            {/* Mobile menu trigger */}
            <button 
              id="mobile-nav-trigger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="md:hidden p-1.5 hover:bg-zinc-800 rounded-none bg-transparent"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Active alerts warnings blip bar */}
          <div className="px-5 py-3.5 bg-black/40 flex items-center justify-between text-xs border-b border-zinc-950" id="alerts-blip">
            <div className="flex items-center gap-2 text-[#a1a1aa]">
              <Bell size={13} className="text-zinc-400" />
              <span className="text-[10px] uppercase font-bold tracking-wider">System Alerts</span>
            </div>
            {lowStockCount > 0 ? (
              <span id="nav-deficit-pill" className="bg-red-650 text-white border border-red-700 text-[9px] font-bold px-2 py-0.5 rounded-none animate-pulse">
                {lowStockCount} OVERDRAWN
              </span>
            ) : (
              <span id="nav-secure-pill" className="bg-[#2A2A2A] text-zinc-400 border border-zinc-700 text-[9px] font-semibold px-2 py-0.5 rounded-none block">
                STABLE
              </span>
            )}
          </div>

          {/* Nav List links */}
          <nav className={`p-4 space-y-1.5 ${mobileMenuOpen ? 'block' : 'hidden'} md:block`} id="main-navigation-links">
            {navigationItems.map((nav) => {
              const IconComp = nav.icon;
              const isActive = activeTab === nav.id;
              
              return (
                <button
                  key={nav.id}
                  id={`nav-link-${nav.id}`}
                  onClick={() => {
                    setActiveTab(nav.id);
                    setPreselectedItemId(null);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-none text-xs flex items-center justify-between transition-all group ${
                    isActive 
                      ? 'bg-white text-[#1A1A1A] font-bold border-l-2 border-white shadow-xs' 
                      : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <IconComp size={15} className={isActive ? 'text-[#1A1A1A]' : 'text-zinc-500 group-hover:text-white transition-colors'} />
                    <span className={nav.isBU ? 'font-serif italic text-xs' : 'font-sans uppercase tracking-widest text-[10px]'}>{nav.name}</span>
                  </div>
                  {isActive && <ChevronRight size={10} />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Corporate Profile user foot */}
        <div className="p-4 border-t border-zinc-800 bg-[#121212] hidden md:block" id="sidebar-profile-footer">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-none bg-zinc-800 flex items-center justify-center font-bold text-xs text-white border border-zinc-700">
              VJ
            </div>
            <div className="text-xs">
              <h4 className="font-bold text-white leading-none">Vijay Management</h4>
              <span className="text-[9px] text-zinc-500 block mt-1 font-mono tracking-wide">jdaivik2610@gmail.com</span>
            </div>
          </div>
        </div>

      </aside>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col min-w-0" id="app-viewport">
        
        {/* Top Operational Status Bar */}
        <header className="bg-[#F9F8F6] border-b border-[#1A1A1A]/15 h-14 shrink-0 flex items-center justify-between px-6" id="app-topbar">
          <div className="flex items-center gap-1.5 text-xs text-[#1A1A1A]/60 font-medium" id="breadcrumbs">
            <span className="font-serif italic font-semibold">Vijay HQ</span>
            <ChevronRight size={10} />
            <span className="text-[#1A1A1A] font-bold uppercase tracking-widest text-[9px]">
              {activeTab === 'executive' ? 'Executive Oversight' :
               activeTab === 'gas' ? 'Vijay Gas Industry' :
               activeTab === 'infra' ? 'Vijay Infrastructure' :
               activeTab === 'hospital' ? 'Vijay Surgical Hospital' :
               activeTab === 'inventory' ? 'Inventory Catalog' :
               activeTab === 'suppliers' ? 'Supply Chains' : 'Demand Forecasting AI Studio'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs shrink-0" id="topbar-status-grid">
            <div className="hidden sm:flex items-center gap-1.5 font-bold tracking-widest text-[10px] text-[#1A1A1A]" id="top-clock">
              <span className="w-1.5 h-1.5 bg-emerald-700" />
              <span>TERMINAL STATUS: ONLINE</span>
            </div>
            <span className="text-gray-300">|</span>
            <span id="top-date-ticker" className="font-mono text-[#1A1A1A]/70 text-[10px]">2026-06-08 UTC</span>
          </div>
        </header>

        {/* Dynamic content canvas */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6" id="dashboard-content-canvas">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {activeTab === 'executive' && (
                <ExecutiveDashboard
                  items={items}
                  suppliers={suppliers}
                  transactions={transactions}
                  onNavigate={handleNavigationRedirect}
                />
              )}

              {activeTab === 'gas' && (
                <GasDashboard
                  items={items}
                  transactions={transactions}
                  onNavigate={handleNavigationRedirect}
                />
              )}

              {activeTab === 'infra' && (
                <InfraDashboard
                  items={items}
                  transactions={transactions}
                  onNavigate={handleNavigationRedirect}
                />
              )}

              {activeTab === 'hospital' && (
                <HospitalDashboard
                  items={items}
                  onNavigate={handleNavigationRedirect}
                />
              )}

              {activeTab === 'inventory' && (
                <InventoryManager
                  items={items}
                  suppliers={suppliers}
                  onAddItem={handleAddItem}
                  onUpdateItem={handleUpdateItem}
                  onDeleteItem={handleDeleteItem}
                  onAdjustStock={handleAdjustStock}
                />
              )}

              {activeTab === 'suppliers' && (
                <SupplierManager
                  suppliers={suppliers}
                  items={items}
                  transactions={transactions}
                  onAddSupplier={handleAddSupplier}
                />
              )}

              {activeTab === 'forecasting' && (
                <ForecastingEngine
                  items={items}
                  suppliers={suppliers}
                  historicalData={historicalData}
                  preselectedItemId={preselectedItemId}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

    </div>
  );
}
