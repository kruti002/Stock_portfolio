'use client';

import React, { useState } from 'react';
import Papa from 'papaparse';
import GlassCard from '@/components/GlassCard';
import { usePortfolioStore } from '@/lib/store';
import { Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { Transaction } from '@/lib/types';

export default function ImportsPage() {
    const { addTransaction, setTransactions, transactions } = usePortfolioStore();
    const [logs, setLogs] = useState<string[]>([]);
    const [isImporting, setIsImporting] = useState(false);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsImporting(true);
        setLogs(prev => [...prev, `Starting import of ${file.name}...`]);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                const rawData = results.data as any[];
                const newTransactions: Transaction[] = [];

                rawData.forEach((row, index) => {
                    try {
                        // Basic mapping logic (can be extended for specialized brokers)
                        const tx: Transaction = {
                            id: crypto.randomUUID(),
                            assetSymbol: row.Symbol || row.Ticker || '',
                            assetName: row.Name || row.Asset || '',
                            type: (row.Type || row.Action || 'buy').toLowerCase() as any,
                            quantity: parseFloat(row.Quantity || row.Amount || '0'),
                            pricePerUnit: parseFloat(row.Price || '0'),
                            fee: parseFloat(row.Fee || '0'),
                            date: row.Date || new Date().toISOString(),
                            broker: row.Broker || 'Manual Import',
                            currency: row.Currency || 'USD'
                        };

                        if (tx.assetSymbol && tx.quantity > 0) {
                            newTransactions.push(tx);
                        }
                    } catch (err) {
                        setLogs(prev => [...prev, `Row ${index + 1}: Error parsing`]);
                    }
                });

                if (newTransactions.length > 0) {
                    // Add to store
                    const updatedTxs = [...transactions, ...newTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
                    setTransactions(updatedTxs);
                    setLogs(prev => [...prev, `Successfully imported ${newTransactions.length} transactions!`]);
                } else {
                    setLogs(prev => [...prev, `No valid transactions found in file.`]);
                }
                setIsImporting(false);
            },
            error: (err) => {
                setLogs(prev => [...prev, `Error reading file: ${err.message}`]);
                setIsImporting(false);
            }
        });
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <header>
                <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Data Imports</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Import your data from brokers, exchanges, or CSV files.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <GlassCard title="CSV Import">
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                        Upload a CSV file with headers: Symbol, Name, Type (buy/sell), Quantity, Price, Date, Fee.
                    </p>

                    <label style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '200px',
                        border: '2px dashed var(--border-glass)',
                        borderRadius: '16px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        background: 'rgba(255,255,255,0.02)'
                    }} className="glass-card-hover">
                        <Upload size={48} color="var(--accent-primary)" style={{ marginBottom: '16px' }} />
                        <span style={{ fontWeight: 600 }}>Click to upload or drag and drop</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>CSV only</span>
                        <input type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
                    </label>
                </GlassCard>

                <GlassCard title="Automatic Connections">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <BrokerConnection name="Degiro" status="Coming Soon" />
                        <BrokerConnection name="Interactive Brokers" status="Coming Soon" />
                        <BrokerConnection name="Binance" status="Coming Soon" />
                        <BrokerConnection name="Coinbase" status="Coming Soon" />
                        <BrokerConnection name="Kraken" status="Coming Soon" />
                    </div>
                </GlassCard>
            </div>

            <GlassCard title="Import History & Logs">
                <div style={{
                    background: '#020617',
                    padding: '16px',
                    borderRadius: '8px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '13px',
                    maxHeight: '300px',
                    overflowY: 'auto'
                }}>
                    {logs.length === 0 ? (
                        <span style={{ color: 'var(--text-muted)' }}>No logs yet...</span>
                    ) : (
                        logs.map((log, i) => (
                            <div key={i} style={{ marginBottom: '4px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <CheckCircle2 size={14} color="var(--accent-success)" />
                                <span>{log}</span>
                            </div>
                        ))
                    )}
                </div>
            </GlassCard>
        </div>
    );
}

function BrokerConnection({ name, status }: { name: string, status: string }) {
    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '12px',
            border: '1px solid var(--border-glass)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '32px', height: '32px', background: 'var(--bg-main)', borderRadius: '8px' }}></div>
                <span style={{ fontWeight: 600 }}>{name}</span>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.2)', padding: '4px 8px', borderRadius: '4px' }}>
                {status}
            </span>
        </div>
    );
}
