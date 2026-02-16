import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Switch } from "../components/ui/switch";
import { ScrollArea } from "../components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  ArrowLeft,
  Play,
  Pause,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  Target,
  Shield,
  Zap,
  BarChart3,
  RefreshCw,
  Download,
  Crown,
  Medal,
  Settings,
  ChevronRight,
  Eye,
  Percent,
  Scale,
  LineChart,
  AlertCircle,
  CheckCircle2,
  Rocket
} from "lucide-react";
import { RulesDrawer, RuleChips } from "../components/RulesDrawer";
import AutonomousDashboard from "../components/AutonomousDashboard";

const API_BASE = process.env.REACT_APP_BACKEND_URL || "";

// Model display config
const MODEL_CONFIG = {
  model_a_disciplined: {
    name: "Model A",
    subtitle: "Disciplined Edge Trader",
    color: "emerald",
    icon: Target,
    bgClass: "bg-emerald-500/10 border-emerald-500/30",
    textClass: "text-emerald-400",
    accentClass: "from-emerald-500/20 to-emerald-600/10"
  },
  model_b_high_frequency: {
    name: "Model B",
    subtitle: "High Frequency Hunter",
    color: "blue",
    icon: Zap,
    bgClass: "bg-blue-500/10 border-blue-500/30",
    textClass: "text-blue-400",
    accentClass: "from-blue-500/20 to-blue-600/10"
  },
  model_c_institutional: {
    name: "Model C",
    subtitle: "Institutional Risk-First",
    color: "purple",
    icon: Shield,
    bgClass: "bg-purple-500/10 border-purple-500/30",
    textClass: "text-purple-400",
    accentClass: "from-purple-500/20 to-purple-600/10"
  }
};

// Format currency
const formatCurrency = (value) => {
  const num = Number(value) || 0;
  const sign = num >= 0 ? "+" : "";
  return `${sign}$${Math.abs(num).toFixed(2)}`;
};

// Format percentage
const formatPct = (value) => {
  const num = Number(value) || 0;
  return `${num.toFixed(1)}%`;
};

// Enhanced Strategy Summary Card with more metrics
const EnhancedStrategySummaryCard = ({ strategyId, data, isWinning, isBestRiskAdjusted, ruleChips, performanceMetrics }) => {
  const config = MODEL_CONFIG[strategyId] || { name: strategyId, color: "gray", icon: Activity };
  const Icon = config.icon;
  const portfolio = data?.portfolio || {};
  
  const totalPnl = portfolio.total_pnl || 0;
  const isProfitable = totalPnl >= 0;
  
  // Get expected PnL from performance metrics
  const expectedPnl = performanceMetrics?.total_expected_profit || 0;
  const actualPnl = performanceMetrics?.total_actual_profit || totalPnl;
  const slippage = performanceMetrics?.total_slippage || 0;
  
  return (
    <Card 
      data-testid={`strategy-card-${strategyId}`}
      className={`${config.bgClass} border-2 ${isWinning ? 'ring-2 ring-yellow-400' : ''} transition-all duration-300 hover:shadow-lg`}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg bg-gradient-to-br ${config.accentClass}`}>
              <Icon className={`w-5 h-5 ${config.textClass}`} />
            </div>
            <div>
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                {config.name}
                {isWinning && <Crown className="w-4 h-4 text-yellow-400" />}
                {isBestRiskAdjusted && !isWinning && <Medal className="w-4 h-4 text-amber-400" />}
              </CardTitle>
              <p className="text-xs text-muted-foreground">{config.subtitle}</p>
            </div>
          </div>
          <Badge 
            variant={data?.enabled ? "default" : "secondary"}
            className={data?.enabled ? "bg-green-500" : ""}
          >
            {data?.enabled ? "Active" : "Inactive"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Total PnL Display */}
        <div className="mb-4 text-center py-3 rounded-lg bg-background/50">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Total P&L</p>
          <p className={`text-3xl font-bold ${isProfitable ? 'text-green-400' : 'text-red-400'}`}>
            {formatCurrency(totalPnl)}
          </p>
        </div>
        
        {/* Capital & Exposure */}
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          <div className="p-2 rounded bg-background/30">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <DollarSign className="w-3 h-3" /> Capital
            </p>
            <p className="font-semibold">${(portfolio.available_capital || 10000).toFixed(0)}</p>
          </div>
          <div className="p-2 rounded bg-background/30">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Scale className="w-3 h-3" /> Exposure
            </p>
            <p className="font-semibold">{formatPct(portfolio.risk_utilization || 0)}</p>
          </div>
        </div>
        
        {/* PnL Breakdown */}
        <div className="grid grid-cols-3 gap-2 text-sm mb-4">
          <div>
            <p className="text-xs text-muted-foreground">Realized</p>
            <p className={portfolio.realized_pnl >= 0 ? 'text-green-400 font-medium' : 'text-red-400 font-medium'}>
              {formatCurrency(portfolio.realized_pnl)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Unrealized</p>
            <p className={portfolio.unrealized_pnl >= 0 ? 'text-green-400 font-medium' : 'text-red-400 font-medium'}>
              {formatCurrency(portfolio.unrealized_pnl)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Expected</p>
            <p className={expectedPnl >= 0 ? 'text-blue-400 font-medium' : 'text-orange-400 font-medium'}>
              {formatCurrency(expectedPnl)}
            </p>
          </div>
        </div>
        
        {/* Performance Metrics */}
        <div className="grid grid-cols-4 gap-2 text-xs mb-4 p-2 rounded bg-background/30">
          <div className="text-center">
            <p className="text-muted-foreground">Win Rate</p>
            <p className="font-bold text-foreground">{formatPct(portfolio.win_rate)}</p>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground">Avg Edge</p>
            <p className="font-bold text-foreground">{formatPct((portfolio.avg_edge_entry || 0) * 100)}</p>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground">Max DD</p>
            <p className="font-bold text-orange-400">{formatPct(portfolio.max_drawdown_pct)}</p>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground">Trades</p>
            <p className="font-bold text-foreground">{portfolio.total_trades || 0}</p>
          </div>
        </div>
        
        {/* Sharpe-like Score */}
        <div className="flex items-center justify-between mb-3 p-2 rounded bg-background/30">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <LineChart className="w-3 h-3" /> Sharpe-like Score
          </span>
          <span className={`font-bold ${(performanceMetrics?.sharpe_like_score || 0) > 1 ? 'text-green-400' : 'text-yellow-400'}`}>
            {(performanceMetrics?.sharpe_like_score || 0).toFixed(2)}
          </span>
        </div>
        
        {/* Rule Chips */}
        {ruleChips && ruleChips.length > 0 && (
          <RuleChips chips={ruleChips} maxDisplay={5} />
        )}
        
        {/* Action Buttons */}
        <div className="mt-3 flex items-center justify-between">
          <RulesDrawer 
            strategyId={strategyId} 
            displayName={`${config.name} - ${config.subtitle}`}
            league="BASE"
          />
          <Link to="/optimization">
            <Button variant="ghost" size="sm" className="text-xs">
              <Settings className="w-3 h-3 mr-1" />
              Tune
            </Button>
          </Link>
        </div>
        
        {/* Circuit Breaker Warning */}
        {portfolio.circuit_breaker_active && (
          <div className="mt-3 p-2 bg-red-500/20 border border-red-500/50 rounded text-xs text-red-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Circuit Breaker Active
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Enhanced Comparison Table with Expected vs Actual
const EnhancedComparisonTable = ({ comparison, strategies, performanceData }) => {
  const metrics = [
    { key: "total_pnl", label: "Total P&L", format: formatCurrency, type: "pnl" },
    { key: "realized_pnl", label: "Realized", format: formatCurrency, type: "pnl" },
    { key: "unrealized_pnl", label: "Unrealized", format: formatCurrency, type: "pnl" },
    { key: "expected_pnl", label: "Expected P&L", format: formatCurrency, type: "expected", source: "performance" },
    { key: "slippage", label: "Slippage", format: formatCurrency, type: "slippage", source: "performance" },
    { key: "total_trades", label: "Trades", format: (v) => v?.toString() || "0" },
    { key: "win_rate", label: "Win Rate", format: (v) => formatPct(v) },
    { key: "avg_edge_entry", label: "Avg Edge", format: (v) => `${(v || 0).toFixed(2)}%` },
    { key: "max_drawdown_pct", label: "Max DD %", format: (v) => formatPct(v), type: "negative" },
    { key: "risk_utilization", label: "Risk Used", format: (v) => formatPct(v) },
    { key: "sharpe_like_score", label: "Sharpe Score", format: (v) => (v || 0).toFixed(2), source: "performance" },
    { key: "target_hit_rate", label: "Target Hit %", format: (v) => formatPct(v), source: "performance" },
    { key: "stop_hit_rate", label: "Stop Hit %", format: (v) => formatPct(v), source: "performance", type: "negative" }
  ];
  
  const strategyIds = Object.keys(strategies || {});
  
  return (
    <Card data-testid="comparison-table">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Performance Comparison (Expected vs Actual)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-muted-foreground">Metric</th>
                {strategyIds.map(sid => {
                  const config = MODEL_CONFIG[sid] || { name: sid };
                  return (
                    <th key={sid} className={`text-center py-2 px-3 ${MODEL_CONFIG[sid]?.textClass || ''}`}>
                      {config.name}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {metrics.map(metric => (
                <tr key={metric.key} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="py-2 px-3 text-muted-foreground">{metric.label}</td>
                  {strategyIds.map(sid => {
                    let value;
                    if (metric.source === "performance") {
                      value = performanceData?.[sid]?.[metric.key];
                    } else {
                      value = comparison?.[metric.key]?.[sid];
                    }
                    
                    let colorClass = "";
                    if (metric.type === "pnl") {
                      colorClass = value >= 0 ? "text-green-400" : "text-red-400";
                    } else if (metric.type === "expected") {
                      colorClass = "text-blue-400";
                    } else if (metric.type === "slippage") {
                      colorClass = value > 0 ? "text-orange-400" : "text-green-400";
                    } else if (metric.type === "negative") {
                      colorClass = "text-orange-400";
                    }
                    
                    return (
                      <td key={sid} className={`text-center py-2 px-3 ${colorClass}`}>
                        {metric.format(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

// League Performance Breakdown Component
const LeaguePerformanceTable = ({ performanceData }) => {
  const leagues = ["NBA", "NCAA_M", "NCAA_W", "EUROLEAGUE", "ABA", "OTHER"];
  const models = Object.keys(MODEL_CONFIG);
  
  return (
    <Card data-testid="league-performance-table">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Performance by League
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-muted-foreground">League</th>
                {models.map(mid => (
                  <th key={mid} colSpan={2} className={`text-center py-2 px-3 ${MODEL_CONFIG[mid]?.textClass}`}>
                    {MODEL_CONFIG[mid]?.name}
                  </th>
                ))}
              </tr>
              <tr className="border-b border-border/50 text-xs">
                <th></th>
                {models.map(mid => (
                  <React.Fragment key={mid}>
                    <th className="text-center py-1 px-2 text-muted-foreground">Win%</th>
                    <th className="text-center py-1 px-2 text-muted-foreground">P&L</th>
                  </React.Fragment>
                ))}
              </tr>
            </thead>
            <tbody>
              {leagues.map(league => (
                <tr key={league} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="py-2 px-3 font-medium">{league}</td>
                  {models.map(mid => {
                    const leagueData = performanceData?.[mid]?.by_league?.[league] || {};
                    return (
                      <React.Fragment key={mid}>
                        <td className="text-center py-2 px-2 text-muted-foreground">
                          {formatPct(leagueData.win_rate || 0)}
                        </td>
                        <td className={`text-center py-2 px-2 ${(leagueData.total_pnl || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {formatCurrency(leagueData.total_pnl || 0)}
                        </td>
                      </React.Fragment>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

// Game Positions Table (unchanged but with enhancements)
const GamePositionsTable = ({ gamePositions }) => {
  const games = Object.entries(gamePositions || {});
  
  if (games.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Active Game Positions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No active positions</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card data-testid="game-positions-table">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Active Game Positions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3 text-muted-foreground">Game</th>
                {Object.keys(MODEL_CONFIG).map(sid => {
                  const config = MODEL_CONFIG[sid];
                  return (
                    <th key={sid} className={`text-center py-2 px-3 ${config.textClass}`}>
                      {config.name}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {games.map(([gameId, positions]) => (
                <tr key={gameId} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="py-2 px-3 font-mono text-xs">{gameId.substring(0, 20)}...</td>
                  {Object.keys(MODEL_CONFIG).map(sid => {
                    const pos = positions[sid];
                    if (!pos?.has_position) {
                      return <td key={sid} className="text-center py-2 px-3 text-muted-foreground">-</td>;
                    }
                    return (
                      <td key={sid} className="text-center py-2 px-3">
                        <div>
                          <Badge variant={pos.side === "yes" ? "default" : "secondary"} className="text-xs">
                            {pos.side?.toUpperCase()} {pos.quantity}
                          </Badge>
                          <p className={`text-xs mt-1 ${pos.unrealized_pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {formatCurrency(pos.unrealized_pnl)}
                          </p>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};

// Main Component
export default function EnhancedStrategyCommandCenter() {
  const [summary, setSummary] = useState(null);
  const [gamePositions, setGamePositions] = useState({});
  const [rulesData, setRulesData] = useState({});
  const [performanceData, setPerformanceData] = useState({});
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  
  // Fetch data
  const fetchData = useCallback(async () => {
    try {
      const [summaryRes, positionsRes, performanceRes] = await Promise.all([
        fetch(`${API_BASE}/api/strategies/summary`),
        fetch(`${API_BASE}/api/strategies/positions/by_game`),
        fetch(`${API_BASE}/api/performance/models`)
      ]);
      
      if (summaryRes.ok) {
        const summaryData = await summaryRes.json();
        setSummary(summaryData);
        
        // Fetch rules for each strategy
        const rulesPromises = Object.keys(summaryData.strategies || {}).map(async (sid) => {
          try {
            const rulesRes = await fetch(`${API_BASE}/api/rules/${sid}?league=BASE`);
            if (rulesRes.ok) {
              return { id: sid, data: await rulesRes.json() };
            }
          } catch (e) {
            console.error(`Failed to fetch rules for ${sid}:`, e);
          }
          return { id: sid, data: null };
        });
        
        const rulesResults = await Promise.all(rulesPromises);
        const rulesMap = {};
        rulesResults.forEach(r => {
          if (r.data) rulesMap[r.id] = r.data;
        });
        setRulesData(rulesMap);
      }
      
      if (positionsRes.ok) {
        const posData = await positionsRes.json();
        setGamePositions(posData);
      }
      
      if (performanceRes.ok) {
        const perfData = await performanceRes.json();
        setPerformanceData(perfData);
      }
      
      setLastUpdate(new Date());
      setIsStale(false);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch strategy data:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);
  
  // Initial fetch and polling
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // Update every 3 seconds
    return () => clearInterval(interval);
  }, [fetchData]);
  
  // Stale detection
  useEffect(() => {
    const staleCheck = setInterval(() => {
      if (lastUpdate && (new Date() - lastUpdate) > 10000) {
        setIsStale(true);
      }
    }, 1000);
    return () => clearInterval(staleCheck);
  }, [lastUpdate]);
  
  // Control functions
  const toggleStrategies = async (enable) => {
    try {
      await fetch(`${API_BASE}/api/strategies/${enable ? 'enable' : 'disable'}`, { method: 'POST' });
      fetchData();
    } catch (err) {
      console.error("Failed to toggle strategies:", err);
    }
  };
  
  const activateKillSwitch = async () => {
    if (window.confirm("EMERGENCY: This will stop ALL strategies immediately. Continue?")) {
      try {
        await fetch(`${API_BASE}/api/strategies/kill_switch`, { method: 'POST' });
        fetchData();
      } catch (err) {
        console.error("Failed to activate kill switch:", err);
      }
    }
  };
  
  const deactivateKillSwitch = async () => {
    try {
      await fetch(`${API_BASE}/api/strategies/kill_switch`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      console.error("Failed to deactivate kill switch:", err);
    }
  };
  
  const toggleEvaluationMode = async (enabled) => {
    try {
      await fetch(`${API_BASE}/api/strategies/evaluation_mode?enabled=${enabled}`, { method: 'POST' });
      fetchData();
    } catch (err) {
      console.error("Failed to toggle evaluation mode:", err);
    }
  };
  
  const resetStrategy = async (strategyId) => {
    if (window.confirm(`Reset portfolio for ${strategyId}? This cannot be undone.`)) {
      try {
        await fetch(`${API_BASE}/api/strategies/${strategyId}/reset`, { method: 'POST' });
        fetchData();
      } catch (err) {
        console.error("Failed to reset strategy:", err);
      }
    }
  };
  
  const exportDailyReport = async (format) => {
    try {
      const res = await fetch(`${API_BASE}/api/strategies/report/daily/export?format=${format}`);
      const data = await res.json();
      
      const blob = new Blob([format === 'csv' ? data.data : JSON.stringify(data, null, 2)], 
        { type: format === 'csv' ? 'text/csv' : 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `strategy_report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export report:", err);
    }
  };
  
  const enableAutoMode = async () => {
    if (window.confirm("Enable FULL AUTONOMOUS MODE for all 3 models?\n\nThis will:\n- Enable all strategies\n- Set AUTO mode\n- Begin continuous evaluation\n- Log all metrics for 24 hours\n\nContinue?")) {
      try {
        const res = await fetch(`${API_BASE}/api/autonomous/enable`, { method: 'POST' });
        const data = await res.json();
        if (res.ok) {
          alert(`${data.message}\n\nModels enabled: ${data.models_enabled}`);
          fetchData();
        } else {
          alert("Failed to enable autonomous mode");
        }
      } catch (err) {
        console.error("Failed to enable auto mode:", err);
        alert("Error enabling autonomous mode");
      }
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  const strategies = summary?.strategies || {};
  const winningModel = summary?.winning_model;
  const bestRiskAdjusted = summary?.best_risk_adjusted;
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-10 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Activity className="w-6 h-6 text-primary" />
                  Strategy Command Center
                </h1>
                <p className="text-sm text-muted-foreground">
                  Multi-Model Capital Intelligence • Paper Trading
                </p>
              </div>
            </div>
            
            {/* Status Indicators */}
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-2 text-xs ${isStale ? 'text-red-400' : 'text-muted-foreground'}`}>
                {isStale ? (
                  <AlertCircle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                )}
                {lastUpdate ? `Updated ${Math.round((new Date() - lastUpdate) / 1000)}s ago` : '-'}
              </div>
              
              <Button variant="outline" size="sm" onClick={fetchData}>
                <RefreshCw className="w-4 h-4 mr-1" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Control Panel */}
        <Card data-testid="control-panel" className="border-2 border-primary/30">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="w-5 h-5" />
              Control Panel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-3">
                <span className="text-sm">Strategies:</span>
                <Switch
                  checked={summary?.enabled}
                  onCheckedChange={toggleStrategies}
                  data-testid="strategies-toggle"
                />
                <Badge variant={summary?.enabled ? "default" : "secondary"}>
                  {summary?.enabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-sm">Evaluation Mode:</span>
                <Switch
                  checked={summary?.evaluation_mode}
                  onCheckedChange={toggleEvaluationMode}
                  data-testid="evaluation-toggle"
                />
              </div>
              
              {summary?.kill_switch_active ? (
                <Button 
                  variant="outline" 
                  className="border-green-500 text-green-500"
                  onClick={deactivateKillSwitch}
                  data-testid="deactivate-kill-switch"
                >
                  Deactivate Kill Switch
                </Button>
              ) : (
                <Button 
                  variant="destructive" 
                  onClick={activateKillSwitch}
                  data-testid="kill-switch-btn"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  KILL SWITCH
                </Button>
              )}
              
              {/* Enable Auto Mode Button */}
              <Button 
                variant="default" 
                onClick={enableAutoMode}
                className="bg-green-600 hover:bg-green-700"
                data-testid="enable-auto-mode-btn"
              >
                <Rocket className="w-4 h-4 mr-2" />
                ENABLE AUTO MODE
              </Button>
              
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" size="sm" onClick={() => exportDailyReport('json')}>
                  <Download className="w-4 h-4 mr-1" />
                  JSON
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportDailyReport('csv')}>
                  <Download className="w-4 h-4 mr-1" />
                  CSV
                </Button>
              </div>
            </div>
            
            {summary?.kill_switch_active && (
              <div className="mt-4 p-3 bg-red-500/20 border border-red-500 rounded-lg flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <div>
                  <p className="font-bold text-red-400">KILL SWITCH ACTIVE</p>
                  <p className="text-sm text-red-300">All strategies stopped. Deactivate to resume.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-5 w-full max-w-2xl">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="dashboard">24hr Dashboard</TabsTrigger>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
            <TabsTrigger value="league">By League</TabsTrigger>
            <TabsTrigger value="positions">Positions</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="mt-4 space-y-4">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.entries(strategies).map(([sid, data]) => (
                <EnhancedStrategySummaryCard
                  key={sid}
                  strategyId={sid}
                  data={data}
                  isWinning={sid === winningModel}
                  isBestRiskAdjusted={sid === bestRiskAdjusted}
                  ruleChips={rulesData[sid]?.rule_chips}
                  performanceMetrics={performanceData[sid]}
                />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="dashboard" className="mt-4">
            <AutonomousDashboard />
          </TabsContent>
          
          <TabsContent value="comparison" className="mt-4">
            <EnhancedComparisonTable 
              comparison={summary?.comparison} 
              strategies={strategies}
              performanceData={performanceData}
            />
          </TabsContent>
          
          <TabsContent value="league" className="mt-4">
            <LeaguePerformanceTable performanceData={performanceData} />
          </TabsContent>
          
          <TabsContent value="positions" className="mt-4">
            <GamePositionsTable gamePositions={gamePositions} />
          </TabsContent>
        </Tabs>
        
        {/* Reset Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Admin Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Object.keys(strategies).map(sid => {
                const config = MODEL_CONFIG[sid] || { name: sid };
                return (
                  <Button
                    key={sid}
                    variant="outline"
                    size="sm"
                    onClick={() => resetStrategy(sid)}
                    className="text-xs"
                  >
                    Reset {config.name}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
        
        {/* Error Display */}
        {error && (
          <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg">
            <p className="text-red-400">Error: {error}</p>
          </div>
        )}
      </main>
    </div>
  );
}
