# PredictPod - Probability Intelligence Terminal

## Current Status: Phase 5 - Kalshi Data Ingestion + Capital Intelligence

**Last Updated**: February 12, 2026
**Release Tag**: `predictpod-v0.9-paper`

---

## What's Been Implemented

### Phase 1: Core Platform (Complete)
- Real-time NBA game data from ESPN API
- Probability engine with fair probability calculations
- Signal generation (5 types: edge, momentum, divergence, mean-reversion, volatility)
- WebSocket real-time updates

### Phase 2: Paper Trading & Sandbox (Complete)
- Paper trading mode (default)
- Order lifecycle state machine (7 states)
- Position tracking and reconciliation
- Secure credential storage (AES/Fernet encryption)
- Capital deployment modes
- Kill switch and risk controls

### Phase 3: Multi-Model Parallel Auto-Execution (Complete)
- **StrategyEngineManager**: Orchestrates 3 models in parallel
- **Model A** (Disciplined), **Model B** (High Frequency), **Model C** (Institutional)
- **VirtualPortfolio**: Independent capital tracking per model ($10,000 each)
- **Strategy Command Center**: Real-time dashboard

### Phase 4: Rules Transparency + Auto-Tuner (Complete)
- **Rule Chips**: 7-9 key parameters displayed on each model card
- **View Rules Drawer**: Human-readable summary, JSON config, version history, rollback
- **Config Versioning**: MongoDB storage with deterministic version IDs (MODEL_A_NBA_v0012)
- **Auto-Tuner Service**:
  - Daily runs at 03:00 UTC (configurable)
  - Optional mid-day runs every 6 hours
  - Bounded parameter optimization per league
  - Propose Only (default) or Auto-Apply (paper only) modes
  - Walk-forward validation
  - Minimum sample size and improvement thresholds
- **Optimization Center**: Admin UI for tuner control and proposal management

### Phase 5: Kalshi Data Ingestion + Capital Intelligence (VALIDATED ✅)
- **KalshiBasketballIngestorV2**: Production-grade data ingestion service
  - Uses authoritative series ticker mapping (no string guessing)
  - Full basketball category tree: NBA, WNBA, NCAA M/W, EuroLeague, ABA, BBL, FIBA, etc.
  - 1,630 events, 27,829 markets synced
  - MongoDB persistence with proper indexes
  - Incremental upsert (cold restart safe)
- **CapitalPreviewEngine**: "What To Expect" projection system
  - Per-game, per-model capital allocation projections
  - Kelly criterion bet sizing with configurable 5% cap
  - Slippage estimate (2¢) + Spread penalty included
  - Conservative fill assumptions
  - Entry/exit price targets with stop losses
- **PerformanceTracker**: Comprehensive performance tracking
  - Expected vs Actual profit comparison
  - Slippage analysis
  - Performance by League, Game Phase, Volatility, Liquidity
- **Enhanced Strategy Command Center** (`/strategy-command-center`)
  - Side-by-side model comparison with ALL metrics
  - Tabs: Overview, Comparison, By League, Positions
- **All Games Page** (`/all-games`)
  - Kalshi market tree navigation
  - Search, filter, grid/list view modes
- **CapitalPreviewEngine**: "What To Expect" projection system
  - Per-game, per-model capital allocation projections
  - Kelly criterion bet sizing
  - Entry/exit price targets with stop losses
  - Expected profit, max risk, EV calculations
  - Risk/reward ratio analysis
  - Confidence scoring
- **PerformanceTracker**: Comprehensive performance tracking
  - Expected vs Actual profit comparison
  - Slippage analysis
  - Performance by League, Game Phase, Volatility, Liquidity
- **Enhanced Strategy Command Center** (`/strategy-command-center`)
  - Side-by-side model comparison with ALL metrics
  - Tabs: Overview, Comparison, By League, Positions
  - Expected PnL, Slippage, Target/Stop hit rates
  - Sharpe-like scores per model
- **All Games Page** (`/all-games`)
  - Kalshi market tree navigation
  - Search, filter, grid/list view modes
  - Sync button for data refresh

---

## Architecture

```
/app
├── backend/
│   ├── strategies/
│   │   ├── configs/
│   │   │   ├── model_a.json
│   │   │   ├── model_b.json
│   │   │   ├── model_c.json
│   │   │   └── parameter_bounds.json
│   │   └── ...
│   ├── services/
│   │   ├── kalshi_ingestor.py           # NEW - Phase 5
│   │   ├── capital_preview_engine.py    # NEW - Phase 5
│   │   ├── performance_tracker.py       # NEW - Phase 5
│   │   ├── auto_tuner_service.py
│   │   └── config_version_service.py
│   ├── models/
│   │   └── config_version.py
│   ├── repositories/
│   │   └── config_version_repository.py
│   └── server.py
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── EnhancedStrategyCommandCenter.js  # NEW - Phase 5
│       │   ├── AllGamesPage.js                   # NEW - Phase 5
│       │   ├── CapitalPreviewPage.js             # NEW - Phase 5
│       │   ├── StrategyCommandCenter.js
│       │   └── OptimizationCenter.js
│       └── components/
│           └── RulesDrawer.js
```

---

## New API Endpoints (Phase 5)

### Kalshi Data Ingestion
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/kalshi/status` | GET | Get ingestor status |
| `/api/kalshi/sync` | POST | Trigger full data sync |
| `/api/kalshi/categories` | GET | Get basketball category tree |
| `/api/kalshi/events` | GET | Get events with filtering |
| `/api/kalshi/markets` | GET | Get markets with pagination |
| `/api/kalshi/markets/{ticker}` | GET | Get market detail + orderbook |
| `/api/kalshi/orderbook/{ticker}` | GET | Get orderbook for market |

### Capital Preview Engine
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/capital/preview/{game_id}` | GET | Get cached preview |
| `/api/capital/previews` | GET | Get all previews |
| `/api/capital/generate/{game_id}` | POST | Generate new preview |

### Performance Tracking
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/performance/models` | GET | Get all model metrics |
| `/api/performance/models/{id}` | GET | Get specific model metrics |
| `/api/performance/comparison` | GET | Side-by-side comparison table |
| `/api/performance/league/{model_id}` | GET | Performance by league |
| `/api/performance/trades` | GET | Recent trade records |

---

## Parameter Bounds (Auto-Tuner)

### NBA
| Parameter | Min | Max | Step |
|-----------|-----|-----|------|
| edge_threshold | 0.015 | 0.060 | 0.005 |
| signal_score_min | 40 | 80 | 5 |
| persistence_ticks | 1 | 4 | 1 |
| cooldown_sec | 30 | 300 | 30 |
| max_spread_prob | 0.03 | 0.10 | 0.01 |
| max_trades_per_game | 1 | 8 | 1 |

### NCAA_M
- Wider ranges, higher minimums
- edge_threshold: 0.020-0.080

### NCAA_W
- Widest ranges, highest minimums
- edge_threshold: 0.025-0.090

---

## Tuner Operation Modes

1. **OFF**: Tuner disabled
2. **PROPOSE ONLY** (default): Generates proposals, requires manual approval
3. **AUTO-APPLY (PAPER ONLY)**: Automatically applies changes if criteria met:
   - Sample size ≥ 50 trades
   - Improvement ≥ 5%
   - Drawdown increase ≤ 10%

---

## Remaining Tasks

### Phase 5 - P0 Complete ✅
- [x] Kalshi Basketball Ingestor V2 with authoritative filtering
- [x] MongoDB persistence with indexes
- [x] Capital Preview Engine with slippage/spread penalties
- [x] Enhanced Strategy Command Center UI
- [x] All Games page with category tree

### Release Gate Testing Complete ✅
- [x] Multi-Model Release Gate Report - ALL PASSED
- [x] Rules Transparency Release Gate Report - ALL PASSED  
- [x] Auto-Tuner Validation Report - ALL PASSED

### P0 Alive Indicators Complete ✅ (Feb 12, 2026)
- [x] `/api/health` endpoint with all P0 required fields:
  - autonomous_enabled, strategy_loop_last_tick_at, strategy_loop_ticks_total
  - discovery_loop_last_tick_at, discovery_loop_ticks_total
  - uptime_sec, db_ping, ws_connections
- [x] `/api/autonomous/metrics` endpoint with:
  - events_scanned_last_min, markets_scanned_last_min
  - events_next_24h_count, markets_next_24h_count
  - open_markets_found_last_min, next_open_market_eta
  - filtered_out_reason_counts
- [x] Two-loop scheduler (Discovery 30s, Trading 3s)
- [x] Frontend EngineStatusBanner: "ENGINE: RUNNING ✅ / STOPPED ❌"
- [x] Real-time "Last tick: Xs ago" countdown
- [x] Markets scanned and open markets display
- [x] WhyNotTradingCard with filter reason breakdown
- [x] Smoke test: `/app/backend/tests/test_alive_indicators.py`
- [x] Release Gate Report: `/app/reports/ALIVE_INDICATORS_RELEASE_GATE_REPORT.md`

### Autonomous Mode Deployed ✅
- [x] All 3 models enabled in AUTO mode
- [x] 24-Hour System Metrics Dashboard live
- [x] Audit logging active (/app/logs/autonomous_trading/)
- [x] Metrics tracked: markets/signals/trades per minute, capital/risk utilization
- [x] System health: uptime, CPU, memory, disk

### Hourly Metric Snapshots Complete ✅ (Feb 12, 2026)
- [x] `HourlyMetricsSnapshotService` - auto-captures metrics every hour
- [x] Snapshots saved to `/app/logs/metrics_snapshots/`
- [x] Metrics captured: timestamp, CPU, memory, uptime, ticks, scanned counts, open markets, trades, P&L, safe mode state
- [x] API endpoints: `/api/snapshots/status`, `/api/snapshots/list`, `/api/snapshots/take`, `/api/snapshots/{filename}`
- [x] Summary report auto-generated on stop
- [ ] Running 24-hour unattended evaluation period (P1 - Ready to start)

### P1 Tasks (Next)
- [ ] 24-hour unattended system run with hourly metric snapshots
- [ ] Memory/CPU trend monitoring during run
- [ ] Audit log growth verification
- [ ] Generate `24H_STABILITY_REPORT.md` after run

### Future Phases
- [ ] Kalshi Demo API for live trading sandbox
- [ ] PostgreSQL migration
- [ ] Multi-day paper execution evaluation
- [ ] ML-based probability engine upgrade
- [ ] Deprecate old kalshi_ingestor.py (after 24h run validation)
