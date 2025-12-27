import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { PortfolioState, Transaction } from './types';

export const usePortfolioStore = create<PortfolioState>()(
    persist(
        (set) => ({
            transactions: [],
            watchlist: ['AAPL', 'BTC', 'ETH', 'TSLA'],
            livePrices: {},

            addTransaction: (tx) => set((state) => ({
                transactions: [...state.transactions, tx].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            })),

            removeTransaction: (id) => set((state) => ({
                transactions: state.transactions.filter(t => t.id !== id)
            })),

            setTransactions: (txs) => set({ transactions: txs }),

            updateLivePrice: (symbol, price) => set((state) => ({
                livePrices: { ...state.livePrices, [symbol]: price }
            })),

            addToWatchlist: (symbol) => set((state) => ({
                watchlist: state.watchlist.includes(symbol) ? state.watchlist : [...state.watchlist, symbol]
            })),

            removeFromWatchlist: (symbol) => set((state) => ({
                watchlist: state.watchlist.filter(s => s !== symbol)
            })),
        }),
        {
            name: 'portfolio-storage',
        }
    )
);
