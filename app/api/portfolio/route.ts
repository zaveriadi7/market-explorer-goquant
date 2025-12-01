import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const portfolio = await prisma.portfolio.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" }
    });

    return NextResponse.json(portfolio);
  } catch (error) {
    console.error("Portfolio fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { symbol, amount, avgPrice } = await request.json();

    if (!symbol || !amount || !avgPrice) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if user already has this coin in portfolio
    const existingHolding = await prisma.portfolio.findUnique({
      where: {
        userId_symbol: {
          userId: session.user.id,
          symbol: symbol
        }
      }
    });

    if (existingHolding) {
      // Update existing holding
      const newAmount = existingHolding.amount + amount;
      const newAvgPrice = ((existingHolding.amount * existingHolding.avgPrice) + (amount * avgPrice)) / newAmount;

      const updatedHolding = await prisma.portfolio.update({
        where: {
          userId_symbol: {
            userId: session.user.id,
            symbol: symbol
          }
        },
        data: {
          amount: newAmount,
          avgPrice: newAvgPrice
        }
      });

      return NextResponse.json(updatedHolding);
    } else {
      // Create new holding
      const newHolding = await prisma.portfolio.create({
        data: {
          userId: session.user.id,
          symbol,
          amount,
          avgPrice
        }
      });

      return NextResponse.json(newHolding);
    }
  } catch (error) {
    console.error("Portfolio update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
