import React, { useState, useMemo } from 'react';
import { useCredit } from '../context/CreditContext';
import { NavLink } from 'react-router-dom';
import {
  Layers,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Filter,
  Download,
  Building2,
  TrendingUp,
  TrendingDown,
  Wallet,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export default function LedgerPage() {
  const { transactions, selectedAccount, uploadedFileName } = useCredit();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL'); // 'ALL' | 'INCOME' | 'BILLS' | 'OTHER'
  const [sortOrder, setSortOrder] = useState('NEWEST'); // 'NEWEST' | 'OLDEST' | 'AMOUNT_DESC' | 'AMOUNT_ASC'

  // Summary Metrics calculations
  const summaryMetrics = useMemo(() => {
    let totalCredits = 0;
    let totalDebits = 0;
    let creditCount = 0;
    let debitCount = 0;

    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'Credit' || tx.type === 'credit') {
        totalCredits += amt;
        creditCount += 1;
      } else {
        totalDebits += amt;
        debitCount += 1;
      }
    });

    const netSurplus = totalCredits - totalDebits;

    return {
      totalRecords: transactions.length,
      totalCredits,
      creditCount,
      totalDebits,
      debitCount,
      netSurplus,
    };
  }, [transactions]);

  // Filtered & Sorted Transactions
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        // Category Filter
        if (categoryFilter === 'INCOME') {
          const isIncome =
            tx.type === 'Credit' ||
            tx.type === 'credit' ||
            (tx.category && tx.category.toLowerCase().includes('income'));
          if (!isIncome) return false;
        } else if (categoryFilter === 'BILLS') {
          const isBill =
            tx.type === 'Debit' ||
            tx.type === 'debit' ||
            (tx.category &&
              (tx.category.toLowerCase().includes('bill') ||
                tx.category.toLowerCase().includes('utility') ||
                tx.category.toLowerCase().includes('telecom') ||
                tx.category.toLowerCase().includes('rent')));
          if (!isBill) return false;
        } else if (categoryFilter === 'OTHER') {
          const isIncome =
            tx.category && tx.category.toLowerCase().includes('income');
          const isBill =
            tx.category &&
            (tx.category.toLowerCase().includes('bill') ||
              tx.category.toLowerCase().includes('utility') ||
              tx.category.toLowerCase().includes('telecom'));
          if (isIncome || isBill) return false;
        }

        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchDesc = tx.description?.toLowerCase().includes(q);
          const matchCat = tx.category?.toLowerCase().includes(q);
          const matchCadence = tx.cadence?.toLowerCase().includes(q);
          const matchStatus = tx.status?.toLowerCase().includes(q);
          const matchAmount = tx.amount?.toString().includes(q);
          const matchDate = tx.date?.toLowerCase().includes(q);
          return (
            matchDesc ||
            matchCat ||
            matchCadence ||
            matchStatus ||
            matchAmount ||
            matchDate
          );
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'NEWEST') {
          return (b.date || '').localeCompare(a.date || '');
        }
        if (sortOrder === 'OLDEST') {
          return (a.date || '').localeCompare(b.date || '');
        }
        if (sortOrder === 'AMOUNT_DESC') {
          return (Number(b.amount) || 0) - (Number(a.amount) || 0);
        }
        if (sortOrder === 'AMOUNT_ASC') {
          return (Number(a.amount) || 0) - (Number(b.amount) || 0);
        }
        return 0;
      });
  }, [transactions, categoryFilter, searchQuery, sortOrder]);

  // CSV Export utility
  const handleExportCsv = () => {
    if (!transactions.length) return;
    const headers = ['ID', 'Date', 'Description', 'Category', 'Type', 'Amount (INR)', 'Cadence', 'Status'];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.date,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.category || 'General',
      t.type,
      t.amount,
      t.cadence || 'Periodic',
      t.status || 'Verified',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CredMitra_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full max-w-7xl mx-auto select-none pb-28 md:pb-12">
      {/* 1. Page Header */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
            <Layers className="w-6 h-6 text-accent-blue" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl md:text-2xl font-black text-text-main tracking-tight">
                6-Month Periodic Activity Ledger
              </h1>
              <span className="neu-pill px-3 py-1 text-[10px] font-bold text-accent-blue bg-blue-50/70 border border-blue-200/50 whitespace-nowrap shrink-0">
                Verified Records
              </span>
            </div>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Sanitized transaction records extracted from your verified bank feeds for underwriting review.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
          <NavLink
            to="/your-data"
            className="neu-btn neu-pill min-h-[44px] flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-text-muted hover:text-text-main flex items-center justify-center gap-1.5 bg-canvas"
          >
            <span>Your Data</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </NavLink>

          <NavLink
            to="/"
            className="neu-btn neu-pill min-h-[44px] flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-accent-blue flex items-center justify-center gap-1.5 bg-canvas"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Back to Home</span>
          </NavLink>
        </div>
      </div>

      {/* 2. Top 4-Card Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* Card 1: Total Records */}
        <div className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col justify-between border border-white/70 bg-[#E6E4DF] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-text-muted uppercase tracking-wider">
              Total Records
            </span>
            <div className="w-7 h-7 rounded-lg neu-inset flex items-center justify-center text-text-muted">
              <Layers className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-text-main tabular-nums">
              {summaryMetrics.totalRecords}
            </span>
            <span className="text-[11px] text-text-muted block mt-0.5 truncate">
              {selectedAccount}
            </span>
          </div>
        </div>

        {/* Card 2: Total 6-Month Inflows (Sage Green Surface) */}
        <div className="neu-surface-sage rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#3F6F58]" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-text-muted uppercase tracking-wider">
              6-Month Inflow Credits
            </span>
            <div className="w-7 h-7 rounded-lg neu-inset flex items-center justify-center text-[#3F6F58] bg-white/60">
              <ArrowDownLeft className="w-3.5 h-3.5 text-[#3F6F58]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl sm:text-2xl font-black text-[#3F6F58] tabular-nums">
              ₹{summaryMetrics.totalCredits.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-text-muted block mt-0.5">
              {summaryMetrics.creditCount} Inflow Settlements
            </span>
          </div>
        </div>

        {/* Card 3: Total 6-Month Outflows (Terracotta Surface) */}
        <div className="neu-surface-terracotta rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#B85D40]" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-text-muted uppercase tracking-wider">
              6-Month Outflow Debits
            </span>
            <div className="w-7 h-7 rounded-lg neu-inset flex items-center justify-center text-[#B85D40] bg-white/60">
              <ArrowUpRight className="w-3.5 h-3.5 text-[#B85D40]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl sm:text-2xl font-black text-[#B85D40] tabular-nums">
              ₹{summaryMetrics.totalDebits.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-text-muted block mt-0.5">
              {summaryMetrics.debitCount} Outflow Payments
            </span>
          </div>
        </div>

        {/* Card 4: Net Operating Cash Surplus (Slate Blue Surface) */}
        <div className="neu-surface-slate rounded-2xl p-4 sm:p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#2F5D8A]" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-text-muted uppercase tracking-wider">
              Operating Cash Surplus
            </span>
            <div className="w-7 h-7 rounded-lg neu-inset flex items-center justify-center text-[#2F5D8A] bg-white/60">
              <Wallet className="w-3.5 h-3.5 text-[#2F5D8A]" />
            </div>
          </div>
          <div className="mt-3">
            <span
              className={`text-xl sm:text-2xl font-black tabular-nums ${
                summaryMetrics.netSurplus >= 0 ? 'text-[#2F5D8A]' : 'text-[#B85D40]'
              }`}
            >
              {summaryMetrics.netSurplus >= 0 ? '+' : ''}₹{summaryMetrics.netSurplus.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-text-muted block mt-0.5">
              Net 6-Month Inflow Retention
            </span>
          </div>
        </div>
      </div>

      {/* 3. Search Bar, Filter Tabs & Export Action */}
      <div className="neu-raised rounded-2xl p-4 sm:p-5 border border-white/70 bg-[#E6E4DF] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search description, category, cadence, or amount..."
            className="w-full pl-10 pr-4 py-2 rounded-xl neu-inset bg-stone-100/60 text-xs font-semibold text-text-main focus:outline-none focus:ring-1 focus:ring-accent-blue border border-white/40 placeholder-text-muted"
          />
        </div>

        {/* Filter Pills with Cohesive Earthy Accent Colors */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 p-1.5 rounded-2xl sm:rounded-full neu-inset w-full md:w-auto bg-[#CFD4CE]/60">
          {[
            { id: 'ALL', label: 'All Records', activeClass: 'bg-[#2F5D8A] text-[#FAF8F5] shadow-xs' },
            { id: 'INCOME', label: 'Periodic Income', activeClass: 'bg-[#3F6F58] text-[#FAF8F5] shadow-xs' },
            { id: 'BILLS', label: 'Recurring Bills', activeClass: 'bg-[#B85D40] text-[#FAF8F5] shadow-xs' },
            { id: 'OTHER', label: 'Other', activeClass: 'bg-[#B87D28] text-[#FAF8F5] shadow-xs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-black transition-all text-center whitespace-nowrap ${
                categoryFilter === tab.id
                  ? `${tab.activeClass} font-black`
                  : 'text-[#575D66] hover:text-[#1C2026] hover:bg-white/40 font-bold'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sort & Export Actions */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="neu-inset rounded-xl min-h-[44px] flex-1 sm:flex-none px-3 py-2 text-xs font-bold text-text-main bg-stone-100/60 focus:outline-none border border-white/40 cursor-pointer"
          >
            <option value="NEWEST">Newest First</option>
            <option value="OLDEST">Oldest First</option>
            <option value="AMOUNT_DESC">Amount (High to Low)</option>
            <option value="AMOUNT_ASC">Amount (Low to High)</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredTransactions.length === 0}
            className="neu-btn neu-pill min-h-[44px] px-4 py-2 text-xs font-extrabold text-accent-blue bg-canvas flex items-center justify-center gap-1.5 border border-white/60 shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
            title="Export filtered records to CSV"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4. Transactions Ledger: Desktop Table & Mobile Stacked Cards */}
      <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border border-white/70 bg-[#E6E4DF] flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-black/5 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-text-main">
              Sanitized Periodic Cash Flow Feed
            </span>
            <span className="neu-pill px-2 py-0.5 text-[10px] font-bold text-text-muted bg-stone-100/50">
              Showing {filteredTransactions.length} of {transactions.length}
            </span>
          </div>

          <span className="text-[11px] text-text-muted hidden sm:inline">
            100% Client-Side In-Memory
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-text-muted">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-black text-text-main">No transactions found</p>
              <p className="text-xs text-text-muted mt-0.5">
                Try adjusting your search query or switching the category filter.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('ALL');
              }}
              className="neu-btn neu-pill px-4 py-2 text-xs font-bold text-accent-blue bg-canvas mt-1"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop 6-Column Table (Hidden on Phone < 768px) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-black/10 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Description</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Frequency</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3 text-right">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {filteredTransactions.map((tx) => {
                    const isCredit = tx.type === 'Credit' || tx.type === 'credit';
                    return (
                      <tr
                        key={tx.id}
                        className="hover:bg-white/30 transition-colors group"
                      >
                        {/* Date */}
                        <td className="py-3.5 px-3 font-mono font-medium text-text-muted whitespace-nowrap">
                          {tx.date}
                        </td>

                        {/* Description */}
                        <td className="py-3.5 px-3">
                          <span className="font-extrabold text-text-main block">
                            {tx.description}
                          </span>
                          {tx.status && (
                            <span className="text-[10px] text-text-muted block mt-0.5">
                              {tx.status}
                            </span>
                          )}
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className="neu-pill px-2.5 py-1 text-[11px] font-semibold text-text-main bg-stone-100/70 border border-black/5">
                            {tx.category || 'General'}
                          </span>
                        </td>

                        {/* Frequency / Cadence */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className="neu-pill px-2 py-0.5 text-[10px] font-medium text-text-muted bg-white/50 border border-black/5">
                            {tx.cadence || 'Periodic'}
                          </span>
                        </td>

                        {/* Type Badge */}
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`neu-pill px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 w-fit ${
                              isCredit
                                ? 'text-[#4F7A65] bg-[#DCE6DF] border border-[#4F7A65]/30'
                                : 'text-[#C46D4E] bg-[#EFE0DA] border border-[#C46D4E]/30'
                            }`}
                          >
                            {isCredit ? (
                              <ArrowDownLeft className="w-3 h-3 text-[#4F7A65]" />
                            ) : (
                              <ArrowUpRight className="w-3 h-3 text-[#C46D4E]" />
                            )}
                            <span>{tx.type}</span>
                          </span>
                        </td>

                        {/* Amount */}
                        <td className="py-3.5 px-3 text-right whitespace-nowrap">
                          <span
                            className={`font-black text-sm tabular-nums ${
                              isCredit ? 'text-[#4F7A65]' : 'text-[#C46D4E]'
                            }`}
                          >
                            {isCredit ? '+' : '-'}₹{(Number(tx.amount) || 0).toLocaleString('en-IN')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards (Visible on Phone < 768px) */}
            <div className="md:hidden flex flex-col gap-3">
              {filteredTransactions.map((tx) => {
                const isCredit = tx.type === 'Credit' || tx.type === 'credit';
                return (
                  <div
                    key={tx.id}
                    className="p-3.5 rounded-xl neu-inset bg-stone-100/50 flex flex-col gap-2 border border-white/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <span className="text-xs font-black text-text-main block leading-tight">
                          {tx.description}
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-mono text-text-muted">
                            {tx.date}
                          </span>
                          <span className="neu-pill px-1.5 py-0.5 text-[9px] font-semibold text-text-muted bg-white/60">
                            {tx.category}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`font-black text-sm tabular-nums shrink-0 ${
                          isCredit ? 'text-[#4F7A65]' : 'text-[#C46D4E]'
                        }`}
                      >
                        {isCredit ? '+' : '-'}₹{(Number(tx.amount) || 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1.5 border-t border-black/5 text-[10px]">
                      <span className="text-text-muted">
                        {tx.cadence || 'Periodic Flow'}
                      </span>
                      <span
                        className={`font-bold flex items-center gap-0.5 ${
                          isCredit ? 'text-[#4F7A65]' : 'text-[#C46D4E]'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-3 h-3" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3" />
                        )}
                        <span>{tx.type}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* 5. Bottom Navigation Bar */}
      <div className="neu-raised rounded-2xl p-4 sm:p-5 border border-white/70 bg-[#E6E4DF] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
            <Building2 className="w-4 h-4 text-accent-blue" />
          </div>
          <div>
            <span className="text-xs font-black text-text-main block">
              Active Banking Source: {selectedAccount}
            </span>
            <span className="text-[11px] text-text-muted block">
              File feed: {uploadedFileName || 'Verified Periodic History'}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <NavLink
            to="/your-data"
            className="neu-btn neu-pill min-h-[48px] px-4 py-2.5 text-xs font-bold text-accent-blue bg-canvas flex items-center justify-center gap-1.5"
          >
            <span>View Health Signals</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </NavLink>

          <NavLink
            to="/"
            className="neu-btn-primary neu-pill min-h-[48px] px-4 py-2.5 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm"
          >
            <span>Go to Dashboard</span>
          </NavLink>
        </div>
      </div>
    </div>
  );
}