'use client';

import React, { useState } from 'react';
import GlassCard from '@/components/GlassCard';
import { usePortfolioStore } from '@/lib/store';
import { Search, Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';

export default function WatchlistPage() {
    const { watchlist, addToWatchlist, removeFromWatchlist, livePrices, updateLivePrice } = usePortfolioStore();
    const [search, setSearch] = useState('');

    const handleAdd = () => {
        if (search) {
            addToWatchlist(search.toUpperCase());
            // Mock price for new asset
            if (!livePrices[search.toUpperCase()]) {
                updateLivePrice(search.toUpperCase(), Math.random() * 1000);
            }
            setSearch('');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <header>
                <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Watchlist</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Keep track of interesting assets and market movements.</p>
            </header>

            <div style={{ display: 'flex', gap: '12px', maxWidth: '500px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search symbol (e.g. SOL, MSFT)..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
                        style={{
                            width: '100%',
                            padding: '12px 12px 12px 40px',
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-glass)',
                            borderRadius: '12px',
                            color: 'var(--text-primary)',
                            outline: 'none'
                        }}
                    />
                </div>
                <button
                    onClick={handleAdd}
                    style={{
                        padding: '0 24px',
                        background: 'var(--accent-primary)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    Add
                </button>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '24px'
            }}>
                {watchlist.map(symbol => {
                    const price = livePrices[symbol] || 0;
                    const change = (Math.random() * 10 - 5); // Mock change

                    return (
                        <GlassCard key={symbol} className="glass-card-hover">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ fontSize: '20px', fontWeight: 800 }}>{symbol}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                                        <span style={{ fontSize: '24px', fontWeight: 700 }}>${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        <span style={{
                                            fontSize: '14px',
                                            color: change >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '2px'
                                        }}>
                                            {change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                            {Math.abs(change).toFixed(2)}%
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeFromWatchlist(symbol)}
                                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div style={{ marginTop: '16px', height: '60px', width: '100%', opacity: 0.5 }}>
                                {/* Mini Chart Mock */}
                                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', gap: '2px' }}>
                                    {[...Array(20)].map((_, i) => (
                                        <div key={i} style={{
                                            flex: 1,
                                            height: `${Math.random() * 100}%`,
                                            background: 'var(--accent-primary)',
                                            borderRadius: '2px',
                                            opacity: (i + 1) / 20
                                        }} />
                                    ))}
                                </div>
                            </div>
                        </GlassCard>
                    );
                })}
            </div>
        </div>
    );
}
