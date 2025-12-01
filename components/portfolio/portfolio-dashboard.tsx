"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, DollarSign, PieChart, Plus, Minus } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn } from "@/lib/utils";

interface PortfolioItem {
  id: string;
  symbol: string;
  amount: number;
  avgPrice: number;
  currentPrice?: number;
  value?: number;
  pnl?: number;
  pnlPercent?: number;
}

interface PortfolioDashboardProps {
  portfolio: PortfolioItem[];
  onBuy: (symbol: string) => void;
  onSell: (symbol: string) => void;
}

export function PortfolioDashboard({ portfolio, onBuy, onSell }: PortfolioDashboardProps) {
  const [totalValue, setTotalValue] = useState(0);
  const [totalPnl, setTotalPnl] = useState(0);
  const [totalPnlPercent, setTotalPnlPercent] = useState(0);

  useEffect(() => {
    const total = portfolio.reduce((sum, item) => sum + (item.value || 0), 0);
    const pnl = portfolio.reduce((sum, item) => sum + (item.pnl || 0), 0);
    const pnlPercent = total > 0 ? (pnl / (total - pnl)) * 100 : 0;

    setTotalValue(total);
    setTotalPnl(pnl);
    setTotalPnlPercent(pnlPercent);
  }, [portfolio]);

  if (portfolio.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
          <PieChart className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">No Holdings Yet</h3>
        <p className="text-gray-400 mb-6">Start building your portfolio by buying some cryptocurrencies</p>
        <Button 
          onClick={() => onBuy("BTC")}
          className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Start Trading
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-green-900/20 to-green-800/10 border-green-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-400">Total Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              <AnimatedNumber value={totalValue} prefix="$" />
            </div>
            <p className="text-xs text-green-400 mt-1">Portfolio Value</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-900/20 to-blue-800/10 border-blue-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-400">Total P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl font-bold flex items-center",
              totalPnl >= 0 ? "text-green-400" : "text-red-400"
            )}>
              <AnimatedNumber value={totalPnl} prefix={totalPnl >= 0 ? "+$" : "-$"} />
              {totalPnl >= 0 ? (
                <TrendingUp className="w-5 h-5 ml-1" />
              ) : (
                <TrendingDown className="w-5 h-5 ml-1" />
              )}
            </div>
            <p className="text-xs text-blue-400 mt-1">Unrealized P&L</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-900/20 to-purple-800/10 border-purple-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-400">P&L %</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl font-bold flex items-center",
              totalPnlPercent >= 0 ? "text-green-400" : "text-red-400"
            )}>
              <AnimatedNumber value={totalPnlPercent} suffix="%" />
              {totalPnlPercent >= 0 ? (
                <TrendingUp className="w-5 h-5 ml-1" />
              ) : (
                <TrendingDown className="w-5 h-5 ml-1" />
              )}
            </div>
            <p className="text-xs text-purple-400 mt-1">Percentage Change</p>
          </CardContent>
        </Card>
      </div>

      {/* Holdings List */}
      <Card className="bg-gray-900/50 backdrop-blur-xl border-gray-700/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <PieChart className="w-5 h-5 mr-2" />
            Your Holdings
          </CardTitle>
          <CardDescription className="text-gray-400">
            {portfolio.length} {portfolio.length === 1 ? 'holding' : 'holdings'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {portfolio.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 bg-gray-800/30 rounded-lg border border-gray-700/30 hover:border-gray-600/50 transition-all duration-300"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {item.symbol.substring(0, 2)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{item.symbol}</h3>
                      <p className="text-sm text-gray-400">
                        {item.amount.toFixed(6)} {item.symbol.split('/')[0]}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-lg font-semibold text-white">
                    <AnimatedNumber value={item.value || 0} prefix="$" />
                  </div>
                  <div className="text-sm text-gray-400">
                    Avg: ${item.avgPrice.toFixed(2)}
                  </div>
                  {item.pnl !== undefined && (
                    <div className={cn(
                      "text-sm font-medium flex items-center justify-end",
                      item.pnl >= 0 ? "text-green-400" : "text-red-400"
                    )}>
                      <AnimatedNumber value={item.pnl} prefix={item.pnl >= 0 ? "+$" : "-$"} />
                      {item.pnlPercent !== undefined && (
                        <span className="ml-1">
                          ({item.pnlPercent >= 0 ? "+" : ""}{item.pnlPercent.toFixed(2)}%)
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex space-x-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onBuy(item.symbol)}
                    className="bg-green-600/20 border-green-500/50 text-green-400 hover:bg-green-600/30"
                  >
                    <Plus className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onSell(item.symbol)}
                    className="bg-red-600/20 border-red-500/50 text-red-400 hover:bg-red-600/30"
                  >
                    <Minus className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
