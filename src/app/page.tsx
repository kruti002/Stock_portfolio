'use client';

import React, { useEffect } from 'react';
import GlassCard from '@/components/GlassCard';
import { usePortfolioStore } from '@/lib/store';
import { calculatePortfolioDetails } from '@/lib/tax-engine';
import { TrendingUp, TrendingDown, DollarSign, PieChart as PieChartIcon, Activity } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

export default function Dashboard() {
  const { transactions, livePrices } = usePortfolioStore();

  // Calculate portfolio summary
  const assets = calculatePortfolioDetails(transactions, livePrices);

  const totalValue = assets.reduce((sum, a) => sum + a.currentValue, 0);
  const totalCost = assets.reduce((sum, a) => sum + a.totalCost, 0);
  const realizedPnL = assets.reduce((sum, a) => sum + a.realizedPnL, 0);
  const unrealizedPnL = totalValue - totalCost;

  // Chart Data
  const allocationData = assets.map(a => ({ name: a.symbol, value: a.currentValue }));
  const COLORS = ['#38bdf8', '#818cf8', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <header>
        <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back, here is your portfolio overview.</p>
      </header>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px'
      }}>
        <StatCard
          title="Total Net Worth"
          value={`$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={<DollarSign size={24} color="var(--accent-primary)" />}
        />
        <StatCard
          title="Unrealized P&L"
          value={`$${unrealizedPnL.toLocaleString()}`}
          trend={unrealizedPnL >= 0 ? 'up' : 'down'}
          icon={<Activity size={24} color={unrealizedPnL >= 0 ? "var(--accent-success)" : "var(--accent-danger)"} />}
        />
        <StatCard
          title="Realized P&L"
          value={`$${realizedPnL.toLocaleString()}`}
          icon={<TrendingUp size={24} color="var(--accent-secondary)" />}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <GlassCard title="Asset Allocation">
          <div style={{ height: '300px', width: '100%' }}>
            {assets.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={assets}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="symbol" stroke="var(--text-muted)" />
                  <YAxis stroke="var(--text-muted)" />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-sidebar)', border: '1px solid var(--border-glass)' }}
                    itemStyle={{ color: 'var(--text-primary)' }}
                  />
                  <Bar dataKey="currentValue" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No assets found. Import transactions to see allocation." />
            )}
          </div>
        </GlassCard>

        <GlassCard title="Distribution">
          <div style={{ height: '300px', width: '100%' }}>
            {assets.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={allocationData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {allocationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState message="No data" />
            )}
          </div>
        </GlassCard>
      </div>

      <GlassCard title="Portfolio Holdings">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-glass)', height: '48px' }}>
              <th style={{ color: 'var(--text-secondary)' }}>Asset</th>
              <th style={{ color: 'var(--text-secondary)' }}>Balance</th>
              <th style={{ color: 'var(--text-secondary)' }}>Avg Price</th>
              <th style={{ color: 'var(--text-secondary)' }}>Current Price</th>
              <th style={{ color: 'var(--text-secondary)' }}>Value</th>
              <th style={{ color: 'var(--text-secondary)' }}>unrealized P&L</th>
            </tr>
          </thead>
          <tbody>
            {assets.map(asset => (
              <tr key={asset.symbol} style={{ height: '64px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ fontWeight: 600 }}>{asset.symbol} <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>- {asset.name}</span></td>
                <td>{asset.quantity.toLocaleString(undefined, { maximumFractionDigits: 4 })}</td>
                <td>${asset.averagePrice.toLocaleString()}</td>
                <td>${asset.currentPrice.toLocaleString()}</td>
                <td style={{ fontWeight: 600 }}>${asset.currentValue.toLocaleString()}</td>
                <td style={{ color: asset.unrealizedPnL >= 0 ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                  {asset.unrealizedPnL >= 0 ? '+' : ''}{asset.unrealizedPnL.toLocaleString()} ({asset.unrealizedPnLPercentage.toFixed(2)}%)
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {assets.length === 0 && <p style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>No holdings to display.</p>}
      </GlassCard>
    </div>
  );
}

function StatCard({ title, value, icon, trend }: any) {
  return (
    <GlassCard className="glass-card-hover">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '8px' }}>{title}</p>
          <p style={{ fontSize: '24px', fontWeight: 800 }}>{value}</p>
        </div>
        <div style={{ padding: '8px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)' }}>
          {icon}
        </div>
      </div>
    </GlassCard>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
      {message}
    </div>
  );
}
