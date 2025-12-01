import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol");

    if (!symbol) {
      return NextResponse.json(
        { error: "Missing required parameter: symbol" },
        { status: 400 }
      );
    }

    const binanceUrl = `https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`;
    
    const response = await fetch(binanceUrl);
    
    if (!response.ok) {
      throw new Error(`Binance API error: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error("Binance API proxy error:", error);
    return NextResponse.json(
      { error: "Failed to fetch ticker data from Binance API" },
      { status: 500 }
    );
  }
}
