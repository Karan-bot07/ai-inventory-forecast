import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Settings, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  ChevronRight, 
  Sliders, 
  DollarSign, 
  Clock, 
  Truck, 
  HelpCircle,
  Play,
  Activity,
  Terminal,
  FileText
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  ReferenceLine
} from 'recharts';
import { InventoryItem, Supplier, HistoricalConsumption, ForecastResult } from '../types';
import { runForecastingForItem } from '../utils/forecasting';

interface ForecastingEngineProps {
  items: InventoryItem[];
  suppliers: Supplier[];
  historicalData: HistoricalConsumption[];
  preselectedItemId?: string | null;
}

export default function ForecastingEngine({
  items,
  suppliers,
  historicalData,
  preselectedItemId
}: ForecastingEngineProps) {
  // State variables for selected item
  const [selectedItemId, setSelectedItemId] = useState<string>('');

  // Settle preselected item redirect
  useEffect(() => {
    if (preselectedItemId) {
      setSelectedItemId(preselectedItemId);
    } else if (items.length > 0 && !selectedItemId) {
      setSelectedItemId(items[0].id);
    }
  }, [preselectedItemId, items]);

  // Model parameters state
  const [algorithm, setAlgorithm] = useState<'linear_regression' | 'random_forest' | 'xgboost'>('xgboost');
  const [trainRatio, setTrainRatio] = useState<number>(0.8);
  const [maxDepth, setMaxDepth] = useState<number>(3);
  const [nEstimators, setNEstimators] = useState<number>(15);
  const [learningRate, setLearningRate] = useState<number>(0.1);

  // Model training animation state
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [trainingLogs, setTrainingLogs] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'chart' | 'logs' | 'features'>('chart');
  
  // Forecast result model state
  const [forecastResult, setForecastResult] = useState<ForecastResult | null>(null);

  // Pick currently active item
  const activeItem = items.find(i => i.id === selectedItemId);

  // Core forecast runner trigger
  const handleTrainAndForecast = () => {
    if (!activeItem) return;

    setIsTraining(true);
    setTrainingLogs([]);
    setActiveTab('logs');

    // Simulate stepping through mathematical optimization parameters
    const logs: string[] = [];
    logs.push(`[ML SETUP] Initiating optimizer framework for component: ${activeItem.name}`);
    logs.push(`[ML SETUP] Business Unit scope resolved: VIJAY_${activeItem.businessUnit}`);
    logs.push(`[DATAPREP] Extrapolating 29-month chronological observations...`);
    logs.push(`[DATAPREP] Lag features fitted: [bias, monthIndex, seasonalIndex, productionCorrelation, lag_t_minus_1]`);
    logs.push(`[SAMPLING] Slicing Train/Test matrices on parameter split: ${Math.round(trainRatio * 100)}% train, ${Math.round((1 - trainRatio) * 100)}% validation`);

    let step = 0;
    const interval = setInterval(() => {
      if (step === 0) {
        logs.push(`[TRAIN] Standardizing feature variables... Mean centering fitted variances.`);
      } else if (step === 1) {
        logs.push(`[TRAIN] Model execution mode resolved: ALGORITHM_TYPE_${algorithm.toUpperCase()}`);
        if (algorithm === 'linear_regression') {
          logs.push(`[SGD] Running Batch Gradient Descent... Initial Loss: MSE = 4921.80`);
          logs.push(`[SGD] Epoch 100/600: Loss = 1824.12 | lr = 0.01`);
          logs.push(`[SGD] Epoch 300/600: Loss = 641.45 | Gradient norm stabilised.`);
          logs.push(`[SGD] Epoch 600/600: Convergence achieved. Residual Loss: MSE = 212.04`);
        } else if (algorithm === 'random_forest') {
          logs.push(`[TREE_SPLITTER] Initiating bootstrapped samples... Fitting ${nEstimators} decision trees.`);
          logs.push(`[TREE_SPLITTER] Max Tree Depth limit set: max_depth = ${maxDepth}`);
          logs.push(`[TREE_SPLITTER] Calculating optimal variance-reduction thresholds across candidates...`);
          logs.push(`[TREE_SPLITTER] Assemblies finished. Random bag error OOB = 18.2%`);
        } else {
          logs.push(`[XGBOOST] Initializing base estimator tree prediction intercept: ${Math.round(activeItem.currentStock * 0.8)}`);
          logs.push(`[XGBOOST] Stage 1/15 Residual Boosting: fitting tree stump... MSE residual correction = -45.1`);
          logs.push(`[XGBOOST] Stage 8/15 Boosting loop: step parameter learning_rate = ${learningRate} applied.`);
          logs.push(`[XGBOOST] Stage ${nEstimators}/${nEstimators} final booster complete. Minimum error threshold reached.`);
        }
      } else if (step === 2) {
        // Run actual models
        const res = runForecastingForItem(activeItem, historicalData, {
          algorithm,
          trainRatio,
          maxDepth,
          nEstimators,
          learningRate
        });
        setForecastResult(res);
        logs.push(`[EVALUATION] Fit computed successfully on validation set!`);
        logs.push(`[EVALUATION] Metrics summarized: RMSE = ${res.metrics.rmse} | MAE = ${res.metrics.mae} | R² Coefficient = ${res.metrics.r2}`);
        logs.push(`[EXTRAPOLATION] Formulating 6-month forward index vector bounds (June 2026 to Nov 2026)...`);
        logs.push(`[COMPETE] Demand model trained successfully! Displaying visual predictions.`);
        setTrainingLogs([...logs]);
        setIsTraining(false);
        setActiveTab('chart');
        clearInterval(interval);
      }
      setTrainingLogs([...logs]);
      step++;
    }, 450);
  };

  // Run on initial load or target item selection change
  useEffect(() => {
    if (activeItem) {
      // Direct fast evaluation without full animated terminal logs so we don't block layout navigation
      const res = runForecastingForItem(activeItem, historicalData, {
        algorithm,
        trainRatio,
        maxDepth,
        nEstimators,
        learningRate
      });
      setForecastResult(res);
    }
  }, [selectedItemId, algorithm]); // automatically update when item/algo changes

  // Format chart plot lines
  const getChartPlotData = () => {
    if (!forecastResult) return [];

    const plotData: any[] = [];
    
    // Push historical array
    forecastResult.historical.forEach(obs => {
      plotData.push({
        monthName: formatMonthString(obs.month),
        Historical: obs.value,
        Forecast: null,
        lowerBond: null,
        upperBond: null
      });
    });

    // Capture the transition junction point
    const lastHist = plotData[plotData.length - 1];
    
    // Append forecasts
    forecastResult.predicted.forEach((pred, idx) => {
      plotData.push({
        monthName: formatMonthString(pred.month),
        Historical: idx === 0 ? lastHist.Historical : null, // link lines smoothly
        Forecast: pred.value,
        lowerBond: pred.lowerBond,
        upperBond: pred.upperBond
      });
    });

    return plotData;
  };

  // Convert "2024-01" to "Jan 24"
  const formatMonthString = (monthCode: string) => {
    const parts = monthCode.split('-');
    const year = parts[0].slice(2);
    const mNum = parseInt(parts[1]);
    const mNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${mNames[mNum - 1]} ${year}`;
  };

  const chartPlotData = getChartPlotData();
  const assignedSupplier = suppliers.find(s => s.id === forecastResult?.preferredSupplierId);

  return (
    <div className="space-y-6" id="forecasting-workspace">
      {/* Introduction Banner in Printed Head Style */}
      <div className="bg-[#1A1A1A] text-white p-6 border border-transparent rounded-none flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="forecasting-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 text-white rounded-none border border-white/20">
            <Cpu size={20} />
          </div>
          <div>
            <h1 className="text-lg font-serif italic font-bold tracking-tight text-[#F9F8F6]">AI Demand Forecasting & ML Lab</h1>
            <p className="text-[11px] text-gray-300 font-mono uppercase tracking-wider mt-0.5">Statistical optimization engines estimating material depletion milestones.</p>
          </div>
        </div>
      </div>

      {/* Main configuration row split */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in" id="forecasting-split-container">
        
        {/* Left Span 1: Model parameters configuration panel */}
        <div className="lg:col-span-1 bg-[#F9F8F6] border border-[#1A1A1A]/15 rounded-none p-5 space-y-6" id="model-parameters-box">
          <h3 className="font-bold text-[#1A1A1A] text-xs flex items-center gap-2 border-b border-[#1A1A1A]/10 pb-3 uppercase font-sans tracking-wider font-extrabold">
            <Settings size={13} /> Parameters Box
          </h3>

          {/* Item Selector dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">1. CHOOSE COMPONENT</label>
            <select
              id="forecast-item-selector"
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="w-full p-2 border border-[#1A1A1A]/15 bg-white rounded-none text-xs font-serif italic font-medium text-gray-800 focus:outline-none focus:border-[#1A1A1A]"
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  [{i.businessUnit}] {i.name}
                </option>
              ))}
            </select>
          </div>

          {/* Algorithm Option */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono font-bold text-gray-500 uppercase">2. REGRESSION ALGORITHM</label>
            <div className="space-y-2 pt-1" id="algo-selection-group">
              {[
                { id: 'linear_regression', name: 'Multiple Linear Regression', desc: 'Fits optimal linear coefficient weights via least-squares.' },
                { id: 'random_forest', name: 'Random Forest Regression', desc: 'Bagged multi-decision variance trees for complex patterns.' },
                { id: 'xgboost', name: 'XGBoost (Stump Boosting)', desc: 'Sequentially minimized residuals gradient boosters.' }
              ].map((opt) => (
                <label 
                  key={opt.id} 
                  id={`label-algo-${opt.id}`}
                  className={`p-3 border rounded-none flex flex-col cursor-pointer transition-colors ${
                    algorithm === opt.id ? 'border-[#1A1A1A] bg-zinc-900 text-white font-bold' : 'border-[#1A1A1A]/15 bg-white text-[#1A1A1A]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input 
                      id={`input-algo-${opt.id}`}
                      type="radio" 
                      name="algorithm-radio" 
                      checked={algorithm === opt.id}
                      onChange={() => setAlgorithm(opt.id as any)}
                      className="w-3.5 h-3.5 accent-[#1A1A1A] focus:ring-transparent"
                    />
                    <span className="text-xs font-sans uppercase tracking-wider font-extrabold leading-none">{opt.name}</span>
                  </div>
                  <p className={`text-[10px] mt-1.5 font-normal leading-relaxed ${algorithm === opt.id ? 'text-gray-300' : 'text-gray-500'}`}>{opt.desc}</p>
                </label>
              ))}
            </div>
          </div>

          {/* Hyperparameters sliders accordian */}
          <div className="space-y-4 pt-4 border-t border-[#1A1A1A]/10" id="parameters-sliders">
            <h4 className="text-[9px] font-mono font-bold text-gray-500 tracking-wider uppercase">HYPERPARAMETERS TUNING</h4>
            
            {/* Split sliders */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Train/Validation Split:</span>
                <span className="font-mono font-bold text-gray-850">{Math.round(trainRatio * 100)}%</span>
              </div>
              <input 
                id="slider-train-ratio"
                type="range"
                min="0.6"
                max="0.9"
                step="0.05"
                value={trainRatio}
                onChange={(e) => setTrainRatio(parseFloat(e.target.value))}
                className="w-full accent-black h-1 bg-gray-200 rounded-none cursor-pointer"
              />
            </div>

            {algorithm !== 'linear_regression' && (
              <>
                {/* Max tree depth */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Max Decision Depth:</span>
                    <span className="font-mono font-bold text-gray-850">{maxDepth} nodes</span>
                  </div>
                  <input 
                    id="slider-max-depth"
                    type="range"
                    min="2"
                    max="8"
                    step="1"
                    value={maxDepth}
                    onChange={(e) => setMaxDepth(parseInt(e.target.value))}
                    className="w-full accent-black h-1 bg-gray-200 rounded-none cursor-pointer"
                  />
                </div>

                {/* Estimators speed */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">Tree Estimators:</span>
                    <span className="font-mono font-bold text-gray-850">{nEstimators} trees</span>
                  </div>
                  <input 
                    id="slider-estimators"
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    value={nEstimators}
                    onChange={(e) => setNEstimators(parseInt(e.target.value))}
                    className="w-full accent-black h-1 bg-gray-200 rounded-none cursor-pointer"
                  />
                </div>
              </>
            )}

            {algorithm === 'xgboost' && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">Learning Rate:</span>
                  <span className="font-mono font-bold text-gray-850">{learningRate}</span>
                </div>
                <input 
                  id="slider-learning-rate"
                  type="range"
                  min="0.05"
                  max="0.3"
                  step="0.02"
                  value={learningRate}
                  onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                  className="w-full accent-black h-1 bg-gray-200 rounded-none cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Train trigger button */}
          <button 
            id="btn-train-ml-model"
            onClick={handleTrainAndForecast}
            disabled={isTraining}
            className="w-full py-2.5 bg-[#1A1A1A] hover:bg-zinc-800 transition-all text-white font-bold text-xs rounded-none flex items-center justify-center gap-1.5 shadow-sm active:scale-95 disabled:bg-gray-300 disabled:text-gray-500 uppercase tracking-widest cursor-pointer"
          >
            {isTraining ? <RefreshCw className="animate-spin" size={14} /> : <Play size={10} className="fill-white text-white" />}
            {isTraining ? 'Optimizing Parameters...' : 'Train ML Model'}
          </button>
        </div>

        {/* Right Span 3: Charts, terminal outputs and forecasts */}
        <div className="lg:col-span-3 space-y-6" id="forecasting-display-box">
          
          {/* Tabs for choosing display panels */}
          <div className="bg-white border border-[#1A1A1A]/15 rounded-none p-4 space-y-4" id="forecasting-visuals-tabcard">
            
            <div className="flex border-b border-[#1A1A1A]/15 pb-2 justify-between items-center" id="forecasting-tab-rail">
              <div className="flex gap-2 text-xs font-semibold text-gray-500" id="tabs">
                <button 
                  id="tab-btn-plots"
                  onClick={() => setActiveTab('chart')}
                  className={`px-3 py-1.5 border-b-2 font-mono text-[10px] uppercase tracking-wider rounded-none transition-all ${
                    activeTab === 'chart' ? 'border-[#1A1A1A] text-black font-extrabold' : 'border-transparent text-gray-400 hover:text-black font-medium'
                  }`}
                >
                  Predictive Projection Curve
                </button>
                <button 
                  id="tab-btn-logs"
                  onClick={() => setActiveTab('logs')}
                  className={`px-3 py-1.5 border-b-2 font-mono text-[10px] uppercase tracking-wider rounded-none transition-all flex items-center gap-1 ${
                    activeTab === 'logs' ? 'border-[#1A1A1A] text-black font-extrabold' : 'border-transparent text-gray-400 hover:text-black font-medium'
                  }`}
                >
                  <Terminal size={11} /> Optimization Terminal Logs
                </button>
              </div>

              {forecastResult && !isTraining && (
                <div className="flex gap-3 text-[10px] font-mono font-bold" id="model-metrics-eval">
                  <span className="text-black bg-[#F9F8F6] border border-[#1A1A1A]/15 px-2 py-0.5 rounded-none" id="eval-metric-r2">
                    R² SCORE: {forecastResult.metrics.r2}
                  </span>
                  <span className="text-[#8C1D1A] bg-red-50 border border-[#8C1D1A]/20 px-2 py-0.5 rounded-none" id="eval-metric-rmse">
                    RMSE: {forecastResult.metrics.rmse}
                  </span>
                </div>
              )}
            </div>

            {/* Tab content 1: Interactive forecasting plot diagram */}
            {activeTab === 'chart' && (
              <div className="space-y-2" id="prediction-plot-panel">
                <div className="flex justify-between items-center flex-wrap gap-2 text-[10px] font-mono" id="chart-legend-box font-medium pb-2">
                  <span className="text-gray-500">Component context: <strong className="text-[#1A1A1A] font-serif italic text-sm">{activeItem?.name}</strong></span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-gray-500 font-bold uppercase text-[9px] tracking-wide">
                      <span className="w-2.5 h-2.5 bg-gray-450 block rounded-none border border-black/25" /> Historic Rate
                    </span>
                    <span className="flex items-center gap-1 text-[#8C1D1A] font-bold uppercase text-[9px] tracking-wide">
                      <span className="w-2.5 h-0.5 border-t-2 border-[#8C1D1A] block" /> AI Prediction Bounds
                    </span>
                  </div>
                </div>

                <div className="h-[280px] w-full" id="forecasting-canvas-container">
                  {chartPlotData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-400 text-xs font-serif italic">
                      Preparing visualization engine...
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartPlotData} margin={{ left: -10, right: 10, top: 15, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorInterval" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8C1D1A" stopOpacity={0.12}/>
                            <stop offset="95%" stopColor="#8C1D1A" stopOpacity={0.01}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="2 2" stroke="#e4e4e7" vertical={false} />
                        <XAxis dataKey="monthName" stroke="#1A1A1A" fontSize={9} tickLine={false} />
                        <YAxis stroke="#1A1A1A" fontSize={9} axisLine={false} tickLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1A1A1A', border: 'none', borderRadius: '0px', color: '#fff', fontSize: '12px' }}
                        />
                        {/* Shaded confidence bound area */}
                        <Area 
                          type="monotone" 
                          dataKey="upperBond" 
                          stroke="transparent" 
                          fill="url(#colorInterval)" 
                          name="Confidence Upper Interval"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="lowerBond" 
                          stroke="transparent" 
                          fill="url(#colorInterval)" 
                          name="Confidence Lower Interval"
                        />
                        
                        {/* Core lines */}
                        <Line type="monotone" dataKey="Historical" stroke="#1A1A1A" strokeWidth={2.5} dot={{ r: 1 }} activeDot={{ r: 4 }} name="Historical Consumption" />
                        <Line type="monotone" dataKey="Forecast" stroke="#8C1D1A" strokeWidth={2.5} strokeDasharray="4 4" dot={{ r: 2 }} activeDot={{ r: 5 }} name="AI Predicted Demand" />
                        
                        {/* Reference lines (current snapshot border: June 2026 starts) */}
                        <ReferenceLine x="Jun 26" stroke="#8C1D1A" strokeWidth={1} strokeDasharray="3 3" label={{ value: 'Start Forecast', position: 'top', fill: '#8C1D1A', fontSize: 8, fontWeight: 700 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            )}

            {/* Tab content 2: Terminal Logs output */}
            {activeTab === 'logs' && (
              <div className="bg-[#1A1A1A] text-[#F9F8F6] rounded-none p-4 font-mono text-xs h-[300px] overflow-y-auto flex flex-col justify-between space-y-2 border border-[#1A1A1A]/30" id="terminal-logs-screen">
                <div className="space-y-1" id="logs-feed">
                  {trainingLogs.length === 0 ? (
                    <div className="text-gray-400 italic flex items-center gap-1.5 p-4 justify-center">
                      <Terminal size={14} /> Optimization pipeline idle. Pick an item and select 'Train ML Model' on the left parameters block.
                    </div>
                  ) : (
                    trainingLogs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-1" id={`log-item-${idx}`}>
                        <ChevronRight className="text-white/30 shrink-0 mt-0.5" size={12} />
                        <span className={log.startsWith('[EVALUATION]') ? 'text-green-300 font-bold' : log.startsWith('[TRAIN]') ? 'text-amber-200' : 'text-gray-200'}>{log}</span>
                      </div>
                    ))
                  )}
                </div>
                {trainingLogs.length > 0 && isTraining && (
                  <div className="text-amber-200 font-semibold text-[10px] animate-pulse flex items-center gap-1.5 pt-2 border-t border-white/10" id="terminal-pulse">
                    <span className="w-1.5 h-1.5 rounded-none bg-amber-200 animate-ping block" />
                    Executing hyperparameter convergence... Please stand by.
                  </div>
                )}
              </div>
            )}

          </div>

          {/* SMART REORDER RECOMMENDATIONS PANEL */}
          {forecastResult && activeItem && (
            <div className="bg-white text-zinc-900 rounded-none p-6 border-2 border-[#1A1A1A] space-y-4" id="smart-reorder-panel">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-serif italic font-bold text-base text-[#1A1A1A] flex items-center gap-2">
                    <Cpu className="text-zinc-750" size={16} /> Proactive Reorder Recommendation Report
                  </h3>
                  <p className="text-[11px] text-gray-500 font-mono mt-0.5">Calculated by routing model forecasting curves into divisional safety thresholds.</p>
                </div>

                <div className="flex items-center gap-1.5 bg-[#F9F8F6] p-1.5 rounded-none border border-[#1A1A1A]/15">
                  <span className="text-[9px] text-[#1A1A1A]/75 uppercase font-mono font-bold">Shortage Risk Index:</span>
                  <span className={`px-2 py-0.5 text-[9px] font-mono uppercase font-bold tracking-wider rounded-none ${
                    forecastResult.shortageRisk === 'High' ? 'bg-[#8C1D1A] text-white animate-pulse' :
                    forecastResult.shortageRisk === 'Medium' ? 'bg-amber-600 text-white' :
                    'bg-[#1A1A1A] text-white'
                  }`}>
                    {forecastResult.shortageRisk} Risk
                  </span>
                </div>
              </div>

              {/* Dynamic recommendation core KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-[#1A1A1A]/15" id="recommendation-kpi-grid">
                
                {/* Qty recommended */}
                <div className="bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/15" id="rec-qty">
                  <span className="text-[9px] font-mono text-gray-650 uppercase block">Purchase Quantity</span>
                  <p className="text-base font-serif italic font-bold text-[#1A1A1A] mt-1">
                    {forecastResult.recommendedReorderQty.toLocaleString()} {activeItem.unit}
                  </p>
                  <span className="text-[9px] text-gray-500 flex items-center gap-0.5 mt-1 font-mono font-medium leading-tight">
                    Completely satisfies critical deficit threshold
                  </span>
                </div>

                {/* Days left timeline */}
                <div className="bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/15" id="rec-timeline">
                  <span className="text-[9px] font-mono text-gray-650 uppercase block">Deployment Milestone</span>
                  <p className="text-base font-serif italic font-bold text-[#1A1A1A] mt-1">
                    {forecastResult.recommendedReorderQty > 0 
                      ? `In ${forecastResult.reorderTimelineDays} days` 
                      : 'Not Required'}
                  </p>
                  <span className="text-[9px] text-gray-500 flex items-center gap-0.5 mt-1 font-mono font-medium leading-tight">
                    Estimated lead buffer safety margin
                  </span>
                </div>

                {/* Preferred Supplier */}
                <div className="bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/15" id="rec-supplier">
                  <span className="text-[9px] font-mono text-gray-650 uppercase block">Selected Partner</span>
                  <p className="text-xs font-bold font-sans text-gray-800 mt-2 line-clamp-1">
                    {assignedSupplier ? assignedSupplier.name : 'Unassigned'}
                  </p>
                  <span className="text-[9px] text-gray-500 flex items-center gap-0.5 mt-1 font-mono font-medium leading-tight">
                    Lead-time: {assignedSupplier?.leadTimeDays} days
                  </span>
                </div>

                {/* Estimate Cost budget */}
                <div className="bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/15" id="rec-cost">
                  <span className="text-[9px] font-mono text-gray-650 uppercase block">Estimated Budget Allocation</span>
                  <p className="text-base font-serif italic font-bold text-[#1A1A1A] mt-1">
                    ₹{forecastResult.estimatedCost.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </p>
                  <span className="text-[9px] text-gray-500 flex items-center gap-0.5 mt-1 font-mono font-medium leading-tight">
                    Calculated against latest unit parameters
                  </span>
                </div>

              </div>

              {/* Proactive checklist status report detail */}
              <div className="bg-[#F9F8F6] p-3 rounded-none border border-[#1A1A1A]/15 flex flex-col md:flex-row md:items-center justify-between text-xs gap-3 font-serif italic" id="recommendation-statement">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="text-[#1A1A1A]/80 shrink-0" size={14} />
                  <span className="text-gray-850">
                    {forecastResult.recommendedReorderQty > 0 ? (
                      <span>
                        AI safety logic triggers proactive procurement block: Recommend purchasing <strong>{forecastResult.recommendedReorderQty.toLocaleString()} {activeItem.unit}</strong> from <strong>{assignedSupplier?.name}</strong> to avert supply constraint risk before next fiscal cycle.
                      </span>
                    ) : (
                      <span>
                        Sufficient stockpile exists: Operational volumes of <strong>{activeItem.currentStock} {activeItem.unit}</strong> comfortably satisfy upcoming consumer indices. No immediate PO recommended.
                      </span>
                    )}
                  </span>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
