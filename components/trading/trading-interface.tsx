"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, DollarSign, Calculator, Zap } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface TradingInterfaceProps {
  symbol: string;
  currentPrice: number | undefined;
  onTrade: (type: 'buy' | 'sell', amount: number, price: number) => void;
  portfolio?: {
    amount: number;
    avgPrice: number;
  };
}

export function TradingInterface({ symbol, currentPrice, onTrade, portfolio }: TradingInterfaceProps) {
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState(currentPrice?.toString() || '0');
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentPrice) {
      setPrice(currentPrice.toString());
    }
  }, [currentPrice]);

  useEffect(() => {
    const amountNum = parseFloat(amount) || 0;
    const priceNum = parseFloat(price) || 0;
    setTotal(amountNum * priceNum);
  }, [amount, price]);

  const handleTrade = async () => {
    if (!amount || !price) {
      toast.error("Please enter amount and price");
      return;
    }

    const amountNum = parseFloat(amount);
    const priceNum = parseFloat(price);

    if (amountNum <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    if (priceNum <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }

    if (tradeType === 'sell' && portfolio && amountNum > portfolio.amount) {
      toast.error("Insufficient balance");
      return;
    }

    setIsLoading(true);
    try {
      await onTrade(tradeType, amountNum, priceNum);
      toast.success(`${tradeType === 'buy' ? 'Buy' : 'Sell'} order placed successfully!`);
      setAmount('');
    } catch (error) {
      toast.error("Trade failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const setAmountByPercentage = (percentage: number) => {
    if (tradeType === 'buy') {
      // For buy orders, we'll use a mock balance
      const balance = 10000; // This should come from user's actual balance
      setAmount((balance * percentage / 100 / (currentPrice || 1)).toString());
    } else if (portfolio) {
      setAmount((portfolio.amount * percentage / 100).toString());
    }
  };

  return (
    <Card className="bg-gray-900/50 backdrop-blur-xl border-gray-700/50">
      <CardHeader>
        <CardTitle className="text-white flex items-center">
          <Zap className="w-5 h-5 mr-2" />
          Trade {symbol}
        </CardTitle>
        <CardDescription className="text-gray-400">
          Current Price: <span className="text-green-400 font-semibold">${currentPrice?.toFixed(2) || '0.00'}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={tradeType} onValueChange={(value) => setTradeType(value as 'buy' | 'sell')}>
          <TabsList className="grid w-full grid-cols-2 bg-gray-800/50">
            <TabsTrigger 
              value="buy" 
              className={cn(
                "data-[state=active]:bg-green-600 data-[state=active]:text-white",
                tradeType === 'buy' && "bg-green-600 text-white"
              )}
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Buy
            </TabsTrigger>
            <TabsTrigger 
              value="sell"
              className={cn(
                "data-[state=active]:bg-red-600 data-[state=active]:text-white",
                tradeType === 'sell' && "bg-red-600 text-white"
              )}
            >
              <TrendingDown className="w-4 h-4 mr-2" />
              Sell
            </TabsTrigger>
          </TabsList>

          <TabsContent value="buy" className="space-y-4 mt-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-gray-300">Amount ({symbol.split('/')[0]})</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-green-500/50"
                />
                <div className="flex space-x-2">
                  {[25, 50, 75, 100].map((percentage) => (
                    <Button
                      key={percentage}
                      size="sm"
                      variant="outline"
                      onClick={() => setAmountByPercentage(percentage)}
                      className="text-xs bg-gray-700/50 border-gray-600/50 text-gray-300 hover:bg-gray-600/50"
                    >
                      {percentage}%
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price" className="text-gray-300">Price (USDT)</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-green-500/50"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPrice(currentPrice?.toString() || '0')}
                  className="text-xs bg-gray-700/50 border-gray-600/50 text-gray-300 hover:bg-gray-600/50"
                >
                  Use Current Price
                </Button>
              </div>

              <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700/30">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Total</span>
                  <span className="text-white font-semibold">
                    <AnimatedNumber value={total} prefix="$" />
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Fee (0.1%)</span>
                  <span className="text-gray-300">
                    <AnimatedNumber value={total * 0.001} prefix="$" />
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm mt-2 pt-2 border-t border-gray-700/50">
                  <span className="text-gray-400">Total Cost</span>
                  <span className="text-green-400 font-semibold">
                    <AnimatedNumber value={total + (total * 0.001)} prefix="$" />
                  </span>
                </div>
              </div>

              <Button
                onClick={handleTrade}
                disabled={isLoading || !amount || !price}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 h-12 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Buy {symbol.split('/')[0]}
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="sell" className="space-y-4 mt-6">
            <div className="space-y-4">
              {portfolio && (
                <div className="p-4 bg-blue-900/20 rounded-lg border border-blue-500/20">
                  <div className="flex items-center justify-between">
                    <span className="text-blue-400 font-medium">Available Balance</span>
                    <span className="text-white font-semibold">
                      {portfolio.amount.toFixed(6)} {symbol.split('/')[0]}
                    </span>
                  </div>
                  <div className="text-sm text-blue-300 mt-1">
                    Avg Price: ${portfolio.avgPrice.toFixed(2)}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="sell-amount" className="text-gray-300">Amount ({symbol.split('/')[0]})</Label>
                <Input
                  id="sell-amount"
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-red-500/50"
                />
                <div className="flex space-x-2">
                  {[25, 50, 75, 100].map((percentage) => (
                    <Button
                      key={percentage}
                      size="sm"
                      variant="outline"
                      onClick={() => setAmountByPercentage(percentage)}
                      className="text-xs bg-gray-700/50 border-gray-600/50 text-gray-300 hover:bg-gray-600/50"
                    >
                      {percentage}%
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sell-price" className="text-gray-300">Price (USDT)</Label>
                <Input
                  id="sell-price"
                  type="number"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="bg-gray-800/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-red-500/50"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPrice(currentPrice?.toString() || '0')}
                  className="text-xs bg-gray-700/50 border-gray-600/50 text-gray-300 hover:bg-gray-600/50"
                >
                  Use Current Price
                </Button>
              </div>

              <div className="p-4 bg-gray-800/30 rounded-lg border border-gray-700/30">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400">Total</span>
                  <span className="text-white font-semibold">
                    <AnimatedNumber value={total} prefix="$" />
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Fee (0.1%)</span>
                  <span className="text-gray-300">
                    <AnimatedNumber value={total * 0.001} prefix="$" />
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm mt-2 pt-2 border-t border-gray-700/50">
                  <span className="text-gray-400">You'll Receive</span>
                  <span className="text-red-400 font-semibold">
                    <AnimatedNumber value={total - (total * 0.001)} prefix="$" />
                  </span>
                </div>
              </div>

              <Button
                onClick={handleTrade}
                disabled={isLoading || !amount || !price || (portfolio && parseFloat(amount) > portfolio.amount)}
                className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-3 h-12 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-4 h-4 mr-2" />
                    Sell {symbol.split('/')[0]}
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
