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

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");
    const type = searchParams.get("type");

    const whereClause: any = { userId: session.user.id };
    if (type) {
      whereClause.type = type;
    }

    const transactions = await prisma.transaction.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: limit
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Transactions fetch error:", error);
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

    const { symbol, type, amount, price, total, fee = 0 } = await request.json();

    if (!symbol || !type || !amount || !price || !total) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        userId: session.user.id,
        symbol,
        type,
        amount,
        price,
        total,
        fee,
        status: "completed"
      }
    });

    // Update portfolio
    if (type === "buy") {
      // Add to portfolio
      const existingHolding = await prisma.portfolio.findUnique({
        where: {
          userId_symbol: {
            userId: session.user.id,
            symbol: symbol
          }
        }
      });

      if (existingHolding) {
        const newAmount = existingHolding.amount + amount;
        const newAvgPrice = ((existingHolding.amount * existingHolding.avgPrice) + (amount * price)) / newAmount;

        await prisma.portfolio.update({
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
      } else {
        await prisma.portfolio.create({
          data: {
            userId: session.user.id,
            symbol,
            amount,
            avgPrice: price
          }
        });
      }
    } else if (type === "sell") {
      // Remove from portfolio
      const existingHolding = await prisma.portfolio.findUnique({
        where: {
          userId_symbol: {
            userId: session.user.id,
            symbol: symbol
          }
        }
      });

      if (existingHolding) {
        const newAmount = existingHolding.amount - amount;
        
        if (newAmount <= 0) {
          await prisma.portfolio.delete({
            where: {
              userId_symbol: {
                userId: session.user.id,
                symbol: symbol
              }
            }
          });
        } else {
          await prisma.portfolio.update({
            where: {
              userId_symbol: {
                userId: session.user.id,
                symbol: symbol
              }
            },
            data: {
              amount: newAmount
            }
          });
        }
      }
    }

    return NextResponse.json(transaction);
  } catch (error) {
    console.error("Transaction creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
