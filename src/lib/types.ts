export type AssetType = 'stock' | 'crypto';

export interface Transaction {
    id: string;
    assetSymbol: string;
    assetName: string;
    type: 'buy' | 'sell' | 'transfer_in' | 'transfer_out';
    quantity: number;
    pricePerUnit: number;
    fee: number;
    date: string;
    broker: string;
    currency: string;
}

export interface AssetBalance {
    symbol: string;
    name: string;
    type: AssetType;
    quantity: number;
    averagePrice: number;
    currentPrice: number;
    totalCost: number;
    currentValue: number;
    realizedPnL: number;
    unrealizedPnL: number;
    unrealizedPnLPercentage: number;
}

export interface PortfolioState {
    transactions: Transaction[];
    watchlist: string[];
    livePrices: Record<string, number>;
    addTransaction: (tx: Transaction) => void;
    removeTransaction: (id: string) => void;
    setTransactions: (txs: Transaction[]) => void;
    updateLivePrice: (symbol: string, price: number) => void;
    addToWatchlist: (symbol: string) => void;
    removeFromWatchlist: (symbol: string) => void;
}
