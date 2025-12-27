import { Transaction, AssetBalance, AssetType } from './types';

interface Lot {
    quantity: number;
    pricePerUnit: number;
    date: string;
}

export function calculatePortfolioDetails(transactions: Transaction[], livePrices: Record<string, number>): AssetBalance[] {
    const assetMap: Record<string, { lots: Lot[], realizedPnL: number, name: string }> = {};

    // Sort transactions by date just in case
    const sortedTxs = [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    for (const tx of sortedTxs) {
        if (!assetMap[tx.assetSymbol]) {
            assetMap[tx.assetSymbol] = { lots: [], realizedPnL: 0, name: tx.assetName };
        }

        const asset = assetMap[tx.assetSymbol];

        if (tx.type === 'buy' || tx.type === 'transfer_in') {
            asset.lots.push({
                quantity: tx.quantity,
                pricePerUnit: tx.pricePerUnit,
                date: tx.date
            });
        } else if (tx.type === 'sell' || tx.type === 'transfer_out') {
            let remainingToSell = tx.quantity;

            while (remainingToSell > 0 && asset.lots.length > 0) {
                const lot = asset.lots[0];

                if (lot.quantity <= remainingToSell) {
                    // Sell whole lot
                    const proceeds = lot.quantity * tx.pricePerUnit;
                    const costBasis = lot.quantity * lot.pricePerUnit;
                    asset.realizedPnL += (proceeds - costBasis - tx.fee);
                    remainingToSell -= lot.quantity;
                    asset.lots.shift();
                } else {
                    // Partial sell of lot
                    const proceeds = remainingToSell * tx.pricePerUnit;
                    const costBasis = remainingToSell * lot.pricePerUnit;
                    asset.realizedPnL += (proceeds - costBasis - tx.fee);
                    lot.quantity -= remainingToSell;
                    remainingToSell = 0;
                }
            }
        }
    }

    return Object.entries(assetMap).map(([symbol, data]) => {
        const totalQuantity = data.lots.reduce((sum, l) => sum + l.quantity, 0);
        const totalCostBasis = data.lots.reduce((sum, l) => sum + (l.quantity * l.pricePerUnit), 0);
        const averagePrice = totalQuantity > 0 ? totalCostBasis / totalQuantity : 0;
        const currentPrice = livePrices[symbol] || averagePrice; // Fallback to avg if no live price
        const currentValue = totalQuantity * currentPrice;
        const unrealizedPnL = currentValue - totalCostBasis;
        const unrealizedPnLPercentage = totalCostBasis > 0 ? (unrealizedPnL / totalCostBasis) * 100 : 0;

        return {
            symbol,
            name: data.name,
            type: (symbol.includes('/') || symbol.length > 5 ? 'crypto' : 'stock') as AssetType,
            quantity: totalQuantity,
            averagePrice,
            currentPrice,
            totalCost: totalCostBasis,
            currentValue,
            realizedPnL: data.realizedPnL,
            unrealizedPnL,
            unrealizedPnLPercentage
        };
    }).filter(asset => asset.quantity > 0 || asset.realizedPnL !== 0);
}
