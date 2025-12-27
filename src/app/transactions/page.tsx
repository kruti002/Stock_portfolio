'use client';

import React, { useState } from 'react';
import GlassCard from '@/components/GlassCard';
import { usePortfolioStore } from '@/lib/store';
import { Plus, History, Trash2, Calendar, Tag, HardDrive } from 'lucide-react';
import { Transaction } from '@/lib/types';

export default function TransactionsPage() {
    const { transactions, addTransaction, removeTransaction } = usePortfolioStore();
    const [isAdding, setIsAdding] = useState(false);

    const [formData, setFormData] = useState({
        symbol: '',
        name: '',
        type: 'buy',
        quantity: '',
        price: '',
        fee: '0',
        date: new Date().toISOString().split('T')[0]
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const tx: Transaction = {
            id: crypto.randomUUID(),
            assetSymbol: formData.symbol.toUpperCase(),
            assetName: formData.name,
            type: formData.type as any,
            quantity: parseFloat(formData.quantity),
            pricePerUnit: parseFloat(formData.price),
            fee: parseFloat(formData.fee),
            date: formData.date,
            broker: 'Manual',
            currency: 'USD'
        };
        addTransaction(tx);
        setIsAdding(false);
        setFormData({ symbol: '', name: '', type: 'buy', quantity: '', price: '', fee: '0', date: new Date().toISOString().split('T')[0] });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Transactions</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage your history and add new movements.</p>
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 24px',
                        background: 'var(--accent-primary)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    <Plus size={20} />
                    Add Transaction
                </button>
            </header>

            {isAdding && (
                <GlassCard title="Add New Transaction">
                    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                        <div className="input-group">
                            <label>Symbol</label>
                            <input type="text" required value={formData.symbol} onChange={e => setFormData({ ...formData, symbol: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label>Asset Name</label>
                            <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label>Type</label>
                            <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                                <option value="buy">Buy</option>
                                <option value="sell">Sell</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label>Quantity</label>
                            <input type="number" step="any" required value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label>Price</label>
                            <input type="number" step="any" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label>Date</label>
                            <input type="date" required value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                        </div>
                        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px' }}>
                            <button type="submit" style={{ flex: 1, padding: '12px', background: 'var(--accent-primary)', border: 'none', borderRadius: '8px', color: 'white', fontWeight: 600 }}>Save</button>
                            <button type="button" onClick={() => setIsAdding(false)} style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px', color: 'white' }}>Cancel</button>
                        </div>
                    </form>
                    <style jsx>{`
            .input-group { display: flex; flex-direction: column; gap: 8px; }
            label { font-size: 14px; color: var(--text-secondary); }
            input, select { 
              padding: 10px; 
              background: #020617; 
              border: 1px solid var(--border-glass); 
              border-radius: 8px; 
              color: white; 
              outline: none;
            }
          `}</style>
                </GlassCard>
            )}

            <GlassCard title="Transaction History">
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-glass)', height: '48px' }}>
                                <th style={{ color: 'var(--text-secondary)' }}>Date</th>
                                <th style={{ color: 'var(--text-secondary)' }}>Asset</th>
                                <th style={{ color: 'var(--text-secondary)' }}>Type</th>
                                <th style={{ color: 'var(--text-secondary)' }}>Quantity</th>
                                <th style={{ color: 'var(--text-secondary)' }}>Price</th>
                                <th style={{ color: 'var(--text-secondary)' }}>Total</th>
                                <th style={{ color: 'var(--text-secondary)' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.slice().reverse().map(tx => (
                                <tr key={tx.id} style={{ height: '64px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td>{new Date(tx.date).toLocaleDateString()}</td>
                                    <td style={{ fontWeight: 600 }}>{tx.assetSymbol}</td>
                                    <td>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '12px',
                                            background: tx.type === 'buy' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                            color: tx.type === 'buy' ? 'var(--accent-success)' : 'var(--accent-danger)'
                                        }}>
                                            {tx.type.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>{tx.quantity}</td>
                                    <td>${tx.pricePerUnit.toLocaleString()}</td>
                                    <td>${(tx.quantity * tx.pricePerUnit).toLocaleString()}</td>
                                    <td>
                                        <button
                                            onClick={() => removeTransaction(tx.id)}
                                            style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan={7} style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
                                        No transactions found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </GlassCard>
        </div>
    );
}
