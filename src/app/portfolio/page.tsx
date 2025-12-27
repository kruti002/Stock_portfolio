'use client';

import React, { useState } from 'react';
import GlassCard from '@/components/GlassCard';
import { usePortfolioStore } from '@/lib/store';
import { calculatePortfolioDetails } from '@/lib/tax-engine';
import TradingViewChart from '@/components/TradingViewChart';
import { Search, ChevronRight } from 'lucide-react';

export default function PortfolioPage() {
    const { transactions, livePrices } = usePortfolioStore();
    const assets = calculatePortfolioDetails(transactions, livePrices);
    const [selectedSymbol, setSelectedSymbol] = useState(assets[0]?.symbol || 'BTC');

    // Mock historical data for the chart
    const generateMockHistory = (baseValue: number) => {
        const data = [];
        const now = new Date();
        for (let i = 30; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            data.push({
                time: date.toISOString().split('T')[0],
                value: baseValue * (0.9 + Math.random() * 0.2)
            });
        }
        return data;
    };

    const chartData = generateMockHistory(livePrices[selectedSymbol] || 50000);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <header>
                <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Portfolio Explorer</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Detailed view of your holdings and performance.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '24px' }}>
                {/* Asset List Sidebar */}
                <GlassCard title="Holdings" className="glass-card-hover">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {assets.map(asset => (
                            <div
                                key={asset.symbol}
                                onClick={() => setSelectedSymbol(asset.symbol)}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: selectedSymbol === asset.symbol ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                                    border: selectedSymbol === asset.symbol ? '1px solid rgba(56, 189, 248, 0.2)' : '1px solid transparent',
                                    cursor: 'pointer'
                                }}
                            >
                                <div>
                                    <div style={{ fontWeight: 600 }}>{asset.symbol}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{asset.quantity.toFixed(4)} {asset.symbol}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontWeight: 600 }}>${asset.currentValue.toLocaleString()}</div>
                                    <div style={{ fontSize: '12px', color: asset.unrealizedPnL >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                                        {asset.unrealizedPnLPercentage.toFixed(2)}%
                                    </div>
                                </div>
                            </div>
                        ))}
                        {assets.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No holdings yet.</p>}
                    </div>
                </GlassCard>

                {/* Main Chart & Details Area */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <GlassCard title={`${selectedSymbol} Performance`}>
                        <TradingViewChart data={chartData} containerId="main-portfolio-chart" />
                    </GlassCard>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
                        <StatSmall title="Average Buy Price" value={`$${(assets.find(a => a.symbol === selectedSymbol)?.averagePrice || 0).toLocaleString()}`} />
                        <StatSmall title="Total Cost" value={`$${(assets.find(a => a.symbol === selectedSymbol)?.totalCost || 0).toLocaleString()}`} />
                        <StatSmall title="Realized Profit" value={`$${(assets.find(a => a.symbol === selectedSymbol)?.realizedPnL || 0).toLocaleString()}`} />
                    </div>

                    <GlassCard title="Recent Transactions">
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-glass)', height: '40px' }}>
                                    <th style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Date</th>
                                    <th style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Type</th>
                                    <th style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Quantity</th>
                                    <th style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Price</th>
                                    <th style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Fee</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.filter(t => t.assetSymbol === selectedSymbol).slice(-5).reverse().map(tx => (
                                    <tr key={tx.id} style={{ height: '48px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ fontSize: '14px' }}>{new Date(tx.date).toLocaleDateString()}</td>
                                        <td style={{ fontSize: '14px', textTransform: 'capitalize', color: tx.type === 'buy' ? 'var(--accent-success)' : 'var(--accent-danger)' }}>{tx.type}</td>
                                        <td style={{ fontSize: '14px' }}>{tx.quantity}</td>
                                        <td style={{ fontSize: '14px' }}>${tx.pricePerUnit.toLocaleString()}</td>
                                        <td style={{ fontSize: '14px' }}>${tx.fee}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
}

function StatSmall({ title, value }: { title: string, value: string }) {
    return (
        <GlassCard>
            <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{title}</div>
            <div style={{ fontSize: '20px', fontWeight: 700 }}>{value}</div>
        </GlassCard>
    );
}
