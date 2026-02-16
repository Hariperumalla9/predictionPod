import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Dashboard from "./pages/Dashboard";
import GameDetail from "./pages/GameDetail";
import Portfolio from "./pages/Portfolio";
import Settings from "./pages/Settings";
import StrategyCommandCenter from "./pages/StrategyCommandCenter";
import EnhancedStrategyCommandCenter from "./pages/EnhancedStrategyCommandCenter";
import OptimizationCenter from "./pages/OptimizationCenter";
import AllGamesPage from "./pages/AllGamesPage";
import CapitalPreviewPage from "./pages/CapitalPreviewPage";

// Paper Trading Mode Banner Component
const PaperTradingBanner = () => (
  <div 
    data-testid="paper-trading-banner"
    className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-black px-4 py-2 text-center font-bold text-sm"
  >
    PAPER TRADING MODE - All trades are simulated. Live trading disabled until Kalshi API keys are configured.
  </div>
);

function App() {
  return (
    <ThemeProvider defaultTheme="dark">
      <div className="App min-h-screen bg-background text-foreground transition-colors duration-300">
        <PaperTradingBanner />
        <div className="pt-10"> {/* Offset for fixed banner */}
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/game/:gameId" element={<GameDetail />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/strategies" element={<StrategyCommandCenter />} />
              <Route path="/strategy-command-center" element={<EnhancedStrategyCommandCenter />} />
              <Route path="/optimization" element={<OptimizationCenter />} />
              <Route path="/all-games" element={<AllGamesPage />} />
              <Route path="/capital/:gameId" element={<CapitalPreviewPage />} />
            </Routes>
          </BrowserRouter>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
