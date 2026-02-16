import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import {
  ArrowLeft,
  RefreshCw,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  Wallet,
  PieChart,
  BarChart3
} from 'lucide-react';
import { getPortfolio, getPositions, getRiskStatus, flattenAll, formatCurrency, formatPercent } from '../services/api';
import ThemeToggle from '../components/ThemeToggle';

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [positions, setPositions] = useState([]);
  const [riskStatus, setRiskStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [flattenLoading, setFlattenLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [portfolioData, positionsData, riskData] = await Promise.all([
        getPortfolio(),
        getPositions(),
        getRiskStatus()
      ]);
      setPortfolio(portfolioData);
      setPositions(positionsData.positions || []);
      setRiskStatus(riskData);
    } catch (error) {
      console.error('Failed to load portfolio:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleFlattenAll = async () => {
    if (!window.confirm('Are you sure you want to close ALL positions? This cannot be undone.')) {
      return;
    }
    setFlattenLoading(true);
    try {
      await flattenAll();
      loadData();
    } catch (error) {
      console.error('Failed to flatten positions:', error);
    }
    setFlattenLoading(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-border bg-card/50">
        <div className="max-w-[1400px] mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-2">
                <Wallet className="w-6 h-6 text-blue-500" />
                <h1 className="text-xl font-bold">Portfolio</h1>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-yellow-900/50 text-yellow-400 border border-yellow-700">
                Paper Trading
              </Badge>
              <ThemeToggle />
              <Button variant="ghost" size="sm" onClick={loadData}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 py-6">
        {loading && !portfolio ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <Wallet className="w-4 h-4" />
                  <span className="text-sm">Balance</span>
                </div>
                <div className="text-3xl font-bold">
                  {formatCurrency(portfolio?.balance || 0)}
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <PieChart className="w-4 h-4" />
                  <span className="text-sm">Portfolio Value</span>
                </div>
                <div className="text-3xl font-bold">
                  {formatCurrency(portfolio?.portfolio_value || 0)}
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <BarChart3 className="w-4 h-4" />
                  <span className="text-sm">Total Exposure</span>
                </div>
                <div className="text-3xl font-bold">
                  {formatCurrency(portfolio?.total_exposure || 0)}
                </div>
              </div>

              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                <div className="flex items-center gap-2 text-gray-400 mb-2">
                  {(portfolio?.total_pnl || 0) >= 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  )}
                  <span className="text-sm">Total P&L</span>
                </div>
                <div className={`text-3xl font-bold ${
                  (portfolio?.total_pnl || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {formatCurrency(portfolio?.total_pnl || 0)}
                </div>
              </div>
            </div>

            {/* Risk Status */}
            {riskStatus && (
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-500" />
                  Risk Status
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-400">Exposure</span>
                      <span>{formatPercent(riskStatus.exposure_utilization / 100)}</span>
                    </div>
                    <Progress value={riskStatus.exposure_utilization} className="h-2" />
                    <div className="text-xs text-gray-500 mt-1">
                      {formatCurrency(riskStatus.current_exposure)} / {formatCurrency(riskStatus.max_open_exposure)}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-400">Daily Loss</span>
                      <span>{formatPercent(riskStatus.daily_loss_utilization / 100)}</span>
                    </div>
                    <Progress value={riskStatus.daily_loss_utilization} className="h-2 bg-red-900" />
                    <div className="text-xs text-gray-500 mt-1">
                      {formatCurrency(Math.abs(Math.min(0, riskStatus.daily_pnl)))} / {formatCurrency(riskStatus.max_daily_loss)}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-400">Trades Today</span>
                      <span>{formatPercent(riskStatus.trades_utilization / 100)}</span>
                    </div>
                    <Progress value={riskStatus.trades_utilization} className="h-2" />
                    <div className="text-xs text-gray-500 mt-1">
                      {riskStatus.trades_today} / {riskStatus.max_trades_per_day}
                    </div>
                  </div>
                </div>
                {riskStatus.is_locked_out && (
                  <div className="mt-4 p-3 bg-red-900/30 rounded-lg flex items-center gap-2 text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Trading locked: {riskStatus.lockout_reason}</span>
                  </div>
                )}
              </div>
            )}

            {/* Positions */}
            <div className="bg-gray-900 rounded-xl border border-gray-800">
              <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                <h3 className="text-lg font-semibold">Open Positions ({portfolio?.open_positions || 0})</h3>
                {positions.length > 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleFlattenAll}
                    disabled={flattenLoading}
                  >
                    {flattenLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 mr-2" />
                    )}
                    Flatten All
                  </Button>
                )}
              </div>
              
              {positions.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No open positions
                </div>
              ) : (
                <div className="divide-y divide-gray-800">
                  {positions.map((pos, idx) => (
                    <div key={idx} className="p-4 flex items-center justify-between hover:bg-gray-800/50">
                      <div>
                        <div className="font-medium">{pos.game_id}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{pos.side?.toUpperCase()}</Badge>
                          <span className="text-gray-400">{pos.quantity} contracts</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-400">
                          Avg: ${pos.avg_entry_price?.toFixed(2)} → ${pos.current_price?.toFixed(2)}
                        </div>
                        <div className={`font-bold ${
                          (pos.unrealized_pnl || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {formatCurrency(pos.unrealized_pnl || 0)}
                          <span className="text-sm ml-1">
                            ({formatPercent((pos.roi_percent || 0) / 100)})
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Portfolio;
