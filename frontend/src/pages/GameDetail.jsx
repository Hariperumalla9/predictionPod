import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  ArrowLeft,
  RefreshCw,
  Activity,
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  Zap,
  Clock,
  Flame
} from 'lucide-react';
import { getGame, placeTrade, executeSignal, formatPercent, formatCurrency } from '../services/api';
import useWebSocket from '../hooks/useWebSocket';
import ProbabilityChart from '../components/charts/ProbabilityChart';
import EdgeChart from '../components/charts/EdgeChart';
import VolatilityChart from '../components/charts/VolatilityChart';
import IntelligencePanel from '../components/panels/IntelligencePanel';
import TradeAnalyticsPanel from '../components/panels/TradeAnalyticsPanel';
import ThemeToggle from '../components/ThemeToggle';

const GameDetail = () => {
  const { gameId } = useParams();
  const [data, setData] = useState(null);
  const [chartData, setChartData] = useState({ probability_data: [], volatility_data: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartTimeframe, setChartTimeframe] = useState('full');
  
  // Trade form state
  const [tradeDialogOpen, setTradeDialogOpen] = useState(false);
  const [tradeSide, setTradeSide] = useState('yes');
  const [tradeDirection, setTradeDirection] = useState('buy');
  const [tradeQuantity, setTradeQuantity] = useState(10);
  const [tradeLoading, setTradeLoading] = useState(false);
  const [tradeResult, setTradeResult] = useState(null);

  // WebSocket for real-time updates
  const handleWsMessage = useCallback((wsData) => {
    if (wsData.type === 'bulk_update' && wsData.updates) {
      const gameUpdate = wsData.updates.find(u => u.game?.id === gameId);
      if (gameUpdate) {
        setData(prev => ({
          ...prev,
          ...gameUpdate,
          probability_history: prev?.probability_history || []
        }));
      }
    }
  }, [gameId]);

  useWebSocket(handleWsMessage);

  const loadGame = async () => {
    setLoading(true);
    setError(null);
    try {
      const gameData = await getGame(gameId);
      setData(gameData);
      
      // Extract chart data from probability history
      if (gameData.probability_history && gameData.probability_history.length > 0) {
        const probData = gameData.probability_history.map(tick => ({
          timestamp: tick.timestamp,
          time: new Date(tick.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          market_prob: Math.round(tick.market_prob * 100 * 10) / 10,
          fair_prob: Math.round(tick.fair_prob * 100 * 10) / 10,
          edge: Math.round(tick.edge * 100 * 10) / 10,
          score_diff: tick.score_diff,
          quarter: tick.quarter
        }));
        
        // Calculate volatility data
        const volData = [];
        for (let i = 0; i < probData.length; i++) {
          const lookbackIdx = Math.max(0, i - 12); // ~60 seconds at 5s intervals
          const change = Math.abs(probData[i].market_prob - probData[lookbackIdx].market_prob);
          volData.push({
            time: probData[i].time,
            volatility: Math.round(change * 10) / 10
          });
        }
        
        setChartData({
          probability_data: probData,
          volatility_data: volData
        });
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadGame();
    const interval = setInterval(loadGame, 5000);
    return () => clearInterval(interval);
  }, [gameId]);

  const handleTrade = async () => {
    setTradeLoading(true);
    setTradeResult(null);
    try {
      const homeMarket = data?.markets?.find(m => m.outcome === 'home');
      if (!homeMarket) throw new Error('No market found');
      
      const result = await placeTrade(
        gameId,
        homeMarket.id,
        tradeSide,
        tradeDirection,
        tradeQuantity
      );
      setTradeResult({ success: true, message: result.message, trade: result.trade });
      loadGame();
    } catch (err) {
      setTradeResult({ success: false, message: err.response?.data?.detail || err.message });
    }
    setTradeLoading(false);
  };

  const handleExecuteSignal = async () => {
    setTradeLoading(true);
    try {
      const homeMarket = data?.markets?.find(m => m.outcome === 'home');
      if (!homeMarket) throw new Error('No market found');
      
      const result = await executeSignal(homeMarket.id, gameId);
      setTradeResult({ success: true, message: 'Signal executed', trade: result.trade });
      loadGame();
    } catch (err) {
      setTradeResult({ success: false, message: err.response?.data?.detail || err.message });
    }
    setTradeLoading(false);
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-400">{error}</p>
          <Button onClick={loadGame} className="mt-4">Retry</Button>
        </div>
      </div>
    );
  }

  const game = data?.game;
  const signal = data?.signal;
  const homeMarket = data?.markets?.find(m => m.outcome === 'home');
  const positions = data?.positions || [];
  const intelligence = data?.intelligence;
  const isClutch = data?.is_clutch;

  const getSignalColor = (signalType) => {
    if (!signalType) return 'bg-gray-700';
    switch (signalType) {
      case 'STRONG_BUY': return 'bg-green-600';
      case 'BUY': return 'bg-green-500';
      case 'SELL': return 'bg-red-500';
      case 'STRONG_SELL': return 'bg-red-600';
      case 'SELL_INTO_STRENGTH': return 'bg-yellow-500';
      default: return 'bg-gray-600';
    }
  };

  const getRiskTierColor = (tier) => {
    switch (tier) {
      case 'low': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getActionColor = (action) => {
    if (action?.includes('ENTER') || action === 'COVER') return 'text-green-400';
    if (action?.includes('EXIT') || action === 'TRIM') return 'text-red-400';
    return 'text-gray-400';
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-border bg-card/50 sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-lg font-bold">
                  {game?.away_team?.name} @ {game?.home_team?.name}
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-muted-foreground text-xs">NBA</Badge>
                  {game?.status === 'live' && (
                    <Badge className="bg-green-500 text-white text-xs animate-pulse">LIVE</Badge>
                  )}
                  {isClutch && (
                    <Badge className="bg-orange-500/20 text-orange-400 border border-orange-500/50 text-xs">
                      <Flame className="w-3 h-3 mr-1" />
                      CLUTCH
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="sm" onClick={loadGame}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Main Content - 3 columns */}
          <div className="lg:col-span-3 space-y-4">
            {/* Scoreboard + Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Scoreboard */}
              <div className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <div className="text-center flex-1">
                    <div className="text-sm text-muted-foreground">{game?.away_team?.abbreviation}</div>
                    <div className="text-4xl font-bold">{game?.away_score || 0}</div>
                  </div>
                  <div className="text-center px-4">
                    {game?.status === 'live' ? (
                      <div className="flex items-center gap-1 text-green-500 text-xs">
                        <Activity className="w-3 h-3 animate-pulse" />
                        Q{game?.quarter} {game?.time_remaining}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">{game?.status}</span>
                    )}
                    <div className="text-2xl text-muted-foreground">vs</div>
                  </div>
                  <div className="text-center flex-1">
                    <div className="text-sm text-muted-foreground">{game?.home_team?.abbreviation}</div>
                    <div className="text-4xl font-bold">{game?.home_score || 0}</div>
                  </div>
                </div>
              </div>

              {/* Probability Summary */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  Win Probability (Home)
                </h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-xs text-gray-500">Market</div>
                    <div className="text-2xl font-bold text-blue-400">
                      {formatPercent(homeMarket?.implied_probability || 0.5)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Fair</div>
                    <div className="text-2xl font-bold text-purple-400">
                      {formatPercent(data?.fair_prob_home || 0.5)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Edge</div>
                    <div className={`text-2xl font-bold ${
                      (signal?.edge || 0) >= 0.03 ? 'text-green-400' : 
                      (signal?.edge || 0) <= 0 ? 'text-red-400' : 'text-gray-400'
                    }`}>
                      {(signal?.edge || 0) >= 0 ? '+' : ''}{formatPercent(signal?.edge || 0)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">Probability Charts</h3>
                <div className="flex gap-2">
                  {['5m', '15m', 'full'].map(tf => (
                    <Button
                      key={tf}
                      variant={chartTimeframe === tf ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setChartTimeframe(tf)}
                      className="text-xs"
                    >
                      {tf === 'full' ? 'Full' : tf}
                    </Button>
                  ))}
                </div>
              </div>

              <Tabs defaultValue="probability" className="space-y-4">
                <TabsList className="bg-gray-800">
                  <TabsTrigger value="probability">Market vs Fair</TabsTrigger>
                  <TabsTrigger value="edge">Edge</TabsTrigger>
                  <TabsTrigger value="volatility">Volatility</TabsTrigger>
                </TabsList>

                <TabsContent value="probability">
                  <ProbabilityChart data={chartData.probability_data} timeframe={chartTimeframe} />
                </TabsContent>

                <TabsContent value="edge">
                  <EdgeChart data={chartData.probability_data} />
                </TabsContent>

                <TabsContent value="volatility">
                  <VolatilityChart data={chartData.volatility_data} />
                </TabsContent>
              </Tabs>
            </div>

            {/* Signal + Intelligence Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Signal Panel */}
              <div className={`rounded-xl border p-4 ${getSignalColor(signal?.signal_type)} bg-opacity-20 border-opacity-50`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold">Trading Signal</h3>
                    <Badge className={getSignalColor(signal?.signal_type)}>
                      {signal?.signal_type?.replace('_', ' ') || 'N/A'}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">Signal Score</div>
                    <div className="text-2xl font-bold">
                      {Math.round(signal?.signal_score || 0)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500 text-xs">Risk Tier</span>
                    <div className={`font-medium capitalize ${getRiskTierColor(signal?.risk_tier)}`}>
                      {signal?.risk_tier || 'N/A'}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Action</span>
                    <div className={`font-medium ${getActionColor(signal?.recommended_action)}`}>
                      {signal?.recommended_action || 'WAIT'}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 text-xs">Size</span>
                    <div className="font-medium">
                      {formatCurrency(signal?.recommended_size || 0)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Intelligence Panel */}
              <IntelligencePanel intelligence={intelligence} isClutch={isClutch} />
            </div>

            {/* Positions */}
            {positions.length > 0 && (
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                <h3 className="text-sm font-semibold mb-3">Your Positions</h3>
                <div className="space-y-2">
                  {positions.map((pos, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{pos.side?.toUpperCase()}</Badge>
                        <span className="text-sm">{pos.quantity} contracts</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Entry: </span>
                          <span>{pos.entry_prob || (pos.avg_entry_price * 100).toFixed(1)}%</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Current: </span>
                          <span>{pos.current_prob || (pos.current_price * 100).toFixed(1)}%</span>
                        </div>
                        <div className={pos.unrealized_pnl >= 0 ? 'text-green-400' : 'text-red-400'}>
                          {formatCurrency(pos.unrealized_pnl || 0)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Trade Panel */}
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sticky top-20">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                Trade Panel
              </h3>
              <Badge className="bg-yellow-900/50 text-yellow-400 border border-yellow-700 text-xs mb-4">
                Paper Trading
              </Badge>

              {/* Quick Execute */}
              {signal?.is_actionable && (
                <Button
                  className="w-full mb-4 bg-blue-600 hover:bg-blue-700"
                  onClick={handleExecuteSignal}
                  disabled={tradeLoading}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  {signal?.recommended_action || 'Execute Signal'}
                </Button>
              )}

              {/* Trade Analytics */}
              {signal?.analytics && (
                <TradeAnalyticsPanel analytics={signal.analytics} signal={signal} />
              )}

              {/* Manual Trade Form */}
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs text-gray-400">Side</Label>
                    <Select value={tradeSide} onValueChange={setTradeSide}>
                      <SelectTrigger className="bg-gray-800 border-gray-700 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="yes">YES</SelectItem>
                        <SelectItem value="no">NO</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-400">Direction</Label>
                    <Select value={tradeDirection} onValueChange={setTradeDirection}>
                      <SelectTrigger className="bg-gray-800 border-gray-700 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="buy">BUY</SelectItem>
                        <SelectItem value="sell">SELL</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-gray-400">Quantity</Label>
                  <Input
                    type="number"
                    value={tradeQuantity}
                    onChange={(e) => setTradeQuantity(parseInt(e.target.value) || 1)}
                    className="bg-gray-800 border-gray-700 h-8 text-sm"
                    min={1}
                    max={100}
                  />
                </div>

                <Button
                  variant="outline"
                  className="w-full border-gray-700"
                  onClick={() => setTradeDialogOpen(true)}
                  disabled={tradeLoading}
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Place Trade
                </Button>
              </div>

              {/* Trade Result */}
              {tradeResult && (
                <div className={`mt-3 p-2 rounded-lg text-xs ${
                  tradeResult.success ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                }`}>
                  {tradeResult.message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Trade Confirmation Dialog */}
      <Dialog open={tradeDialogOpen} onOpenChange={setTradeDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-800">
          <DialogHeader>
            <DialogTitle>Confirm Trade</DialogTitle>
            <DialogDescription>Paper trade confirmation</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Side:</span>
              <span className="font-medium">{tradeSide.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Direction:</span>
              <span className="font-medium">{tradeDirection.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Quantity:</span>
              <span className="font-medium">{tradeQuantity} contracts</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTradeDialogOpen(false)}>Cancel</Button>
            <Button onClick={() => { handleTrade(); setTradeDialogOpen(false); }}>
              {tradeLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GameDetail;
