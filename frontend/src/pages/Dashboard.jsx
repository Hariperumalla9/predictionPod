import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
import {
  RefreshCw,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  Wifi,
  WifiOff,
  Zap,
  Flame,
  AlertTriangle,
  DollarSign
} from 'lucide-react';
import { getGames, formatPercent, formatCurrency, getSettings } from '../services/api';
import useWebSocket from '../hooks/useWebSocket';
import ThemeToggle from '../components/ThemeToggle';

const Dashboard = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [volatilitySpikes, setVolatilitySpikes] = useState([]);
  const [tradingMode, setTradingMode] = useState('paper'); // 'paper' or 'live'

  // WebSocket for real-time updates
  const handleWsMessage = useCallback((data) => {
    if (data.type === 'bulk_update') {
      if (data.updates) {
        setGames(prevGames => {
          const updatedGames = [...prevGames];
          data.updates.forEach(update => {
            const idx = updatedGames.findIndex(g => g.game?.id === update.game?.id);
            if (idx >= 0) {
              updatedGames[idx] = update;
            } else {
              updatedGames.push(update);
            }
          });
          return updatedGames;
        });
      }
      if (data.volatility_spikes && data.volatility_spikes.length > 0) {
        setVolatilitySpikes(data.volatility_spikes);
        // Clear spikes after 10 seconds
        setTimeout(() => setVolatilitySpikes([]), 10000);
      }
      setLastUpdate(new Date());
    }
  }, []);

  const { isConnected } = useWebSocket(handleWsMessage);

  const loadGames = async () => {
    setLoading(true);
    try {
      const data = await getGames(statusFilter === 'all' ? null : statusFilter);
      setGames(data.games || []);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to load games:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadGames();
    // Load trading mode from settings
    const loadTradingMode = async () => {
      try {
        const settings = await getSettings();
        setTradingMode(settings.kalshi?.trading_mode || 'paper');
      } catch (e) {
        console.error('Failed to load trading mode:', e);
      }
    };
    loadTradingMode();
    
    const interval = setInterval(loadGames, 10000);
    return () => clearInterval(interval);
  }, [statusFilter]);

  const getSignalColor = (signalType) => {
    if (!signalType) return 'bg-gray-700 text-gray-300';
    switch (signalType) {
      case 'STRONG_BUY': return 'bg-green-500 text-white';
      case 'BUY': return 'bg-green-600/30 text-green-400 border border-green-600';
      case 'SELL': return 'bg-red-600/30 text-red-400 border border-red-600';
      case 'STRONG_SELL': return 'bg-red-500 text-white';
      case 'SELL_INTO_STRENGTH': return 'bg-yellow-500/30 text-yellow-400 border border-yellow-500';
      case 'HOLD': return 'bg-gray-700/50 text-gray-400';
      default: return 'bg-gray-700 text-gray-300';
    }
  };

  const getEdgeColor = (edge) => {
    if (edge >= 0.05) return 'text-green-400';
    if (edge >= 0.03) return 'text-green-500';
    if (edge <= -0.05) return 'text-red-400';
    if (edge <= 0) return 'text-red-500';
    return 'text-gray-400';
  };

  const getRiskTierColor = (tier) => {
    switch (tier) {
      case 'low': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getMomentumIcon = (momentum) => {
    switch (momentum) {
      case 'up': return <TrendingUp className="w-3 h-3 text-green-500" />;
      case 'down': return <TrendingDown className="w-3 h-3 text-red-500" />;
      default: return <Minus className="w-3 h-3 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'live': return <Badge className="bg-green-500 text-white text-xs animate-pulse">LIVE</Badge>;
      case 'scheduled': return <Badge variant="outline" className="text-xs">Scheduled</Badge>;
      case 'final': return <Badge variant="secondary" className="text-xs">Final</Badge>;
      case 'halftime': return <Badge className="bg-yellow-600 text-white text-xs">HT</Badge>;
      default: return <Badge variant="outline" className="text-xs">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-[1800px] mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">PredictPod</span>
                <Badge className="bg-blue-900/50 text-blue-300 border border-blue-700 text-xs">v2.0</Badge>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                {isConnected ? (
                  <><Wifi className="w-4 h-4 text-green-500" /><span className="text-green-500 text-xs">Live</span></>
                ) : (
                  <><WifiOff className="w-4 h-4 text-red-500" /><span className="text-red-500 text-xs">Offline</span></>
                )}
              </div>
              {lastUpdate && (
                <span className="text-xs text-muted-foreground">
                  {lastUpdate.toLocaleTimeString()}
                </span>
              )}
              <ThemeToggle />
              <Button variant="ghost" size="sm" onClick={loadGames} disabled={loading}>
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-border bg-card/30">
        <div className="max-w-[1800px] mx-auto px-4">
          <div className="flex items-center gap-1">
            <Link to="/" className="px-4 py-3 text-sm font-medium text-blue-400 border-b-2 border-blue-400">
              Terminal
            </Link>
            <Link to="/all-games" className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Activity className="w-4 h-4" />
              All Games
            </Link>
            <Link to="/strategy-command-center" className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Zap className="w-4 h-4" />
              Command Center
            </Link>
            <Link to="/strategies" className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground">
              Strategies
            </Link>
            <Link to="/portfolio" className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground">
              Portfolio
            </Link>
            <Link to="/settings" className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground">
              Settings
            </Link>
          </div>
        </div>
      </nav>

      {/* Volatility Spike Alert */}
      {volatilitySpikes.length > 0 && (
        <div className="max-w-[1800px] mx-auto px-4 pt-4">
          <div className="bg-red-900/30 border border-red-800 rounded-lg p-3 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" />
            <div>
              <span className="text-red-400 font-medium">Volatility Spike Detected: </span>
              {volatilitySpikes.map((spike, idx) => (
                <span key={idx} className="text-red-300">
                  {spike.game} ({(spike.volatility * 100).toFixed(1)}%)
                  {idx < volatilitySpikes.length - 1 && ', '}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="border-b border-border">
        <div className="max-w-[1800px] mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36 bg-secondary border-border h-8 text-sm">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="all">All Games</SelectItem>
                <SelectItem value="live">Live Only</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="final">Final</SelectItem>
              </SelectContent>
            </Select>
            <Badge variant="outline" className="text-muted-foreground text-xs">
              {games.length} games
            </Badge>
            {tradingMode === 'live' ? (
              <Badge className="bg-red-900/50 text-red-400 border border-red-700 text-xs flex items-center gap-1" data-testid="live-mode-badge">
                <DollarSign className="w-3 h-3" />
                LIVE MODE
              </Badge>
            ) : (
              <Badge className="bg-yellow-900/50 text-yellow-400 border border-yellow-700 text-xs" data-testid="paper-mode-badge">
                Paper Mode
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Terminal Table */}
      <div className="max-w-[1800px] mx-auto px-4 py-4">
        <div className="bg-card/50 rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-muted-foreground uppercase tracking-wider border-b border-border">
                  <th className="px-3 py-3 text-left">Game</th>
                  <th className="px-3 py-3 text-center">Status</th>
                  <th className="px-3 py-3 text-center">Score</th>
                  <th className="px-3 py-3 text-center">Market</th>
                  <th className="px-3 py-3 text-center">Fair</th>
                  <th className="px-3 py-3 text-center">Edge</th>
                  <th className="px-3 py-3 text-center">Signal</th>
                  <th className="px-3 py-3 text-center">Score</th>
                  <th className="px-3 py-3 text-center">Risk</th>
                  <th className="px-3 py-3 text-center">Momentum</th>
                  <th className="px-3 py-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading && games.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                      Loading...
                    </td>
                  </tr>
                ) : games.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-muted-foreground">
                      No games found
                    </td>
                  </tr>
                ) : (
                  games.map((item) => {
                    const game = item.game;
                    const signal = item.signal;
                    const homeMarket = item.markets?.find(m => m.outcome === 'home');
                    const marketProb = homeMarket?.implied_probability || 0.5;
                    const edge = signal?.edge || (item.fair_prob_home - marketProb);
                    const intelligence = item.intelligence || {};

                    return (
                      <tr key={game.id} className="hover:bg-muted/50 transition-colors">
                        {/* Game */}
                        <td className="px-3 py-2">
                          <Link to={`/game/${game.id}`} className="hover:text-blue-400">
                            <div className="flex items-center gap-2">
                              <div className="font-medium text-sm">
                                {game.away_team?.abbreviation} @ {game.home_team?.abbreviation}
                              </div>
                              {item.is_clutch && (
                                <Flame className="w-3 h-3 text-orange-500" />
                              )}
                            </div>
                          </Link>
                        </td>

                        {/* Status */}
                        <td className="px-3 py-2 text-center">
                          {getStatusBadge(game.status)}
                          {game.status === 'live' && (
                            <div className="text-xs text-gray-500 mt-0.5">
                              Q{game.quarter} {game.time_remaining}
                            </div>
                          )}
                        </td>

                        {/* Score */}
                        <td className="px-3 py-2 text-center">
                          <div className="font-mono">
                            <span className={game.score_differential < 0 ? 'text-green-400' : ''}>
                              {game.away_score}
                            </span>
                            <span className="text-gray-500 mx-1">-</span>
                            <span className={game.score_differential > 0 ? 'text-green-400' : ''}>
                              {game.home_score}
                            </span>
                          </div>
                        </td>

                        {/* Market Prob */}
                        <td className="px-3 py-2 text-center">
                          <div className="font-mono text-blue-400 text-sm">
                            {formatPercent(marketProb)}
                          </div>
                        </td>

                        {/* Fair Prob */}
                        <td className="px-3 py-2 text-center">
                          <div className="font-mono text-purple-400 text-sm">
                            {formatPercent(item.fair_prob_home || 0.5)}
                          </div>
                        </td>

                        {/* Edge */}
                        <td className="px-3 py-2 text-center">
                          <div className={`font-mono font-bold text-sm ${getEdgeColor(edge)}`}>
                            {edge >= 0 ? '+' : ''}{formatPercent(edge)}
                          </div>
                        </td>

                        {/* Signal */}
                        <td className="px-3 py-2 text-center">
                          <Badge className={`${getSignalColor(signal?.signal_type)} text-xs`}>
                            {signal?.signal_type?.replace('_', ' ') || 'N/A'}
                          </Badge>
                        </td>

                        {/* Signal Score */}
                        <td className="px-3 py-2 text-center">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger>
                                <div className="font-mono text-sm">
                                  {Math.round(signal?.signal_score || 0)}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Composite Signal Score (0-100)</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </td>

                        {/* Risk Tier */}
                        <td className="px-3 py-2 text-center">
                          <span className={`text-xs font-medium capitalize ${getRiskTierColor(signal?.risk_tier)}`}>
                            {signal?.risk_tier || 'N/A'}
                          </span>
                        </td>

                        {/* Momentum */}
                        <td className="px-3 py-2 text-center">
                          {getMomentumIcon(intelligence.momentum)}
                        </td>

                        {/* Action */}
                        <td className="px-3 py-2 text-center">
                          <Link to={`/game/${game.id}`}>
                            <Button size="sm" variant="ghost" className="h-7 text-xs">
                              <Zap className="w-3 h-3 mr-1" />
                              Trade
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
