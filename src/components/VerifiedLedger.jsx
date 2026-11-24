import React, { useState, useMemo } from 'react';
import { useCredit } from '../context/CreditContext';
import {
  Layers,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Tag,
  Repeat,
  ShieldCheck,
} from 'lucide-react';

export default function VerifiedLedger() {
  const { transactions } = useCredit();
  const [filter, setFilter] = useState('ALL'); // 'ALL' | 'INCOME' | 'BILLS' | 'DEBITS'
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);

  // Filter & Search Logic
  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      // Filter tab check
      let matchesFilter = true;
      if (filter === 'INCOME') {
        matchesFilter = tx.type === 'Credit' && (tx.periodic || tx.category === 'Income');
      } else if (filter === 'BILLS') {
        matchesFilter =
          tx.category === 'Utility Bill' ||
          tx.description.toLowerCase().includes('bill') ||
          (tx.cadence && tx.cadence.toLowerCase().includes('utility')) ||
          tx.category === 'Rent';
      } else if (filter === 'DEBITS') {
        matchesFilter = tx.type === 'Debit';
      }

      if (!matchesFilter) return false;

      // Search query check
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const descMatch = tx.description?.toLowerCase().includes(q);
      const catMatch = tx.category?.toLowerCase().includes(q);
      const cadenceMatch = tx.cadence?.toLowerCase().includes(q);
      const dateMatch = tx.date?.includes(q);
      return descMatch || catMatch || cadenceMatch || dateMatch;
    });
  }, [transactions, filter, searchQuery]);

  const filterTabs = [
    { key: 'ALL', label: 'All' },
    { key: 'INCOME', label: 'Periodic Income' },
    { key: 'BILLS', label: 'Recurring Bills' },
    { key: 'DEBITS', label: 'Debits' },
  ];

  return (
    <div className="neu-raised rounded-2xl sm:rounded-[24px] p-5 sm:p-7 border border-white/60 flex flex-col gap-5 bg-[#E6E4DF] select-none">
      {/* Top Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-black/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl neu-inset flex items-center justify-center text-accent-blue shrink-0">
            <Layers className="w-5 h-5 text-accent-blue" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-text-main">
                Detected 6-Month Periodic Transactions Ledger
              </h2>
              <span className="neu-pill px-2.5 py-0.5 text-[10px] font-bold text-accent-blue bg-blue-50/70 border border-blue-200/50">
                {filtered.length} of {transactions.length} Records
              </span>
            </div>
            <p className="text-xs text-text-muted mt-0.5">
              Sanitized periodic transaction flow extracted 100% on-device with Indian PII redaction.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="neu-btn neu-pill px-3 py-1.5 text-xs font-bold text-text-muted self-start sm:self-auto flex items-center gap-1.5 bg-canvas"
          title="Toggle Transaction Ledger View"
        >
          <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {isExpanded && (
        <>
          {/* Search Bar & Filter Pills Row */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Filter Pills */}
            <div className="flex items-center p-1 rounded-full neu-inset bg-[#E1DFDA]/70 overflow-x-auto text-xs font-bold shrink-0">
              {filterTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-full transition-all whitespace-nowrap ${
                    filter === tab.key
                      ? 'neu-raised text-accent-blue bg-[#E6E4DF] font-black shadow-sm'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search description, merchant, or category..."
                className="w-full pl-9 pr-8 py-2 rounded-xl neu-inset bg-[#E2DFD9]/70 text-xs font-semibold text-text-main placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-accent-blue border border-white/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-text-muted hover:text-text-main"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Desktop 6-Column Table (>= 768px) */}
          <div className="hidden md:block rounded-xl neu-inset p-3 bg-stone-100/50 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-black/10 text-text-muted font-bold">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Description (PII Scrubbed)</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Frequency</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5 font-medium">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-text-muted">
                      <p className="text-sm font-bold text-text-main">No matching transactions found</p>
                      <p className="text-xs mt-1">Try adjusting your search query or selected filter tab.</p>
                      {(searchQuery || filter !== 'ALL') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setFilter('ALL');
                          }}
                          className="mt-3 neu-btn neu-pill px-3 py-1 text-xs font-bold text-accent-blue bg-canvas"
                        >
                          Reset Filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  filtered.map((tx) => {
                    const isCredit = tx.type === 'Credit';
                    const frequency = tx.cadence || (tx.periodic ? 'Monthly' : 'One-Off');
                    return (
                      <tr key={tx.id} className="hover:bg-white/40 transition-colors">
                        {/* 1. Date */}
                        <td className="py-2.5 px-3 tabular-nums text-text-muted whitespace-nowrap font-semibold">
                          {tx.date}
                        </td>

                        {/* 2. Description */}
                        <td className="py-2.5 px-3 text-text-main font-bold">
                          <span>{tx.description}</span>
                        </td>

                        {/* 3. Category */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="neu-pill px-2.5 py-0.5 text-[10px] font-semibold text-text-main bg-white/70 border border-black/5">
                            {tx.category}
                          </span>
                        </td>

                        {/* 4. Frequency */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`neu-pill px-2 py-0.5 text-[10px] font-bold ${
                              tx.periodic
                                ? 'text-accent-blue bg-blue-50/70 border border-blue-200/50'
                                : 'text-text-muted bg-stone-100/70 border border-stone-200/50'
                            }`}
                          >
                            {frequency}
                          </span>
                        </td>

                        {/* 5. Type (Sage for Credit, Terracotta for Debit) */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`neu-pill px-2.5 py-0.5 text-[10px] font-extrabold inline-flex items-center gap-1 border ${
                              isCredit
                                ? 'text-[#4F7A65] bg-[#DCE6DF] border-[#4F7A65]/40'
                                : 'text-[#C46D4E] bg-[#EFE0DA] border-[#C46D4E]/40'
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

                        {/* 6. Amount */}
                        <td className="py-2.5 px-3 text-right tabular-nums font-black whitespace-nowrap">
                          <span
                            className={
                              isCredit
                                ? 'text-[#4F7A65] text-sm font-extrabold'
                                : 'text-text-main text-sm font-extrabold'
                            }
                          >
                            {isCredit ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Phone View: Clean Stacked Cards (< 768px) */}
          <div className="md:hidden flex flex-col gap-3">
            {filtered.length === 0 ? (
              <div className="neu-inset rounded-xl p-6 text-center text-text-muted bg-stone-100/50">
                <p className="text-sm font-bold text-text-main">No transactions match</p>
                <p className="text-xs mt-1">Try resetting the filter tab or search keywords.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilter('ALL');
                  }}
                  className="mt-3 neu-btn neu-pill px-3 py-1 text-xs font-bold text-accent-blue bg-canvas"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              filtered.map((tx) => {
                const isCredit = tx.type === 'Credit';
                const frequency = tx.cadence || (tx.periodic ? 'Monthly' : 'One-Off');
                return (
                  <div
                    key={tx.id}
                    className="neu-inset rounded-xl p-3.5 bg-stone-100/60 border border-white/50 flex flex-col gap-2"
                  >
                    {/* Top Row: Date & Pills */}
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="tabular-nums font-semibold text-text-muted flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-text-muted" />
                        <span>{tx.date}</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="neu-pill px-2 py-0.5 text-[9px] font-bold text-text-muted bg-white/70">
                          {tx.category}
                        </span>
                        <span
                          className={`neu-pill px-1.5 py-0.5 text-[9px] font-bold ${
                            tx.periodic
                              ? 'text-accent-blue bg-blue-50/70'
                              : 'text-text-muted bg-stone-100'
                          }`}
                        >
                          {frequency}
                        </span>
                      </div>
                    </div>

                    {/* Middle Row: Description */}
                    <div className="text-xs font-bold text-text-main leading-snug">
                      {tx.description}
                    </div>

                    {/* Bottom Row: Type & Amount (Sage for Credit, Terracotta for Debit) */}
                    <div className="flex items-center justify-between pt-1 border-t border-black/5">
                      <span
                        className={`neu-pill px-2.5 py-0.5 text-[10px] font-extrabold inline-flex items-center gap-1 border ${
                          isCredit
                            ? 'text-[#4F7A65] bg-[#DCE6DF] border-[#4F7A65]/40'
                            : 'text-[#C46D4E] bg-[#EFE0DA] border-[#C46D4E]/40'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="w-3 h-3 text-[#4F7A65]" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3 text-[#C46D4E]" />
                        )}
                        <span>{tx.type}</span>
                      </span>

                      <div className="text-right">
                        <span
                          className={`tabular-nums text-sm font-black ${
                            isCredit ? 'text-[#4F7A65]' : 'text-text-main'
                          }`}
                        >
                          {isCredit ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
