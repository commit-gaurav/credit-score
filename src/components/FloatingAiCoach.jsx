import React, { useState, useRef, useEffect } from 'react';
import { useCredit } from '../context/CreditContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  TrendingUp,
  ShieldCheck,
  ChevronDown,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';

export default function FloatingAiCoach() {
  const {
    simulatedData,
    simulatedMetrics,
    currentBaseline,
    deltas,
  } = useCredit();

  const { user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const { score, probability, riskTier, microLine } = simulatedData;
  const applicantName = user?.name || 'Borrower';

  // Find weakest behavioral pillar
  const getWeakestMetric = () => {
    const { incomeStability, billConsistency, paymentRegularity, liquidityBuffer } = simulatedMetrics;
    const scores = [
      { name: 'Emergency Liquidity Buffer', key: 'liquidityBuffer', ratio: liquidityBuffer / 6.0, val: `${liquidityBuffer.toFixed(1)} months`, target: '3.5+ months', advice: 'Maintaining ₹8,000–₹12,000 in your savings runway provides the fastest score resilience.' },
      { name: 'Bill Payment Consistency', key: 'billConsistency', ratio: billConsistency, val: `${(billConsistency * 100).toFixed(0)}%`, target: '100% on-time', advice: 'Bill consistency carries the single highest scoring weight. Setting UPI autopay guarantees maximum contribution.' },
      { name: 'Income Flow Stability', key: 'incomeStability', ratio: incomeStability, val: `${(incomeStability * 100).toFixed(0)}%`, target: '90%+', advice: 'Smoothing client payouts to reduce month-over-month income volatility builds algorithmic confidence.' },
      { name: 'Payment Regularity', key: 'paymentRegularity', ratio: paymentRegularity, val: `${(paymentRegularity * 100).toFixed(0)}%`, target: '100% active months', advice: 'Avoid non-earning calendar gap months by recording regular digital deposits.' },
    ];
    scores.sort((a, b) => a.ratio - b.ratio);
    return scores[0];
  };

  const weakest = getWeakestMetric();

  // Initialize or update conversation with contextual greeting
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'coach',
          text: `Namaste ${applicantName}! I am your CredMitra AI Coach. Your alternative credit score is currently ${score}/900 (${riskTier} Tier) with an assessed ₹${microLine.toLocaleString('en-IN')} micro-line. How can I help you strengthen your credit readiness today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [applicantName, score, riskTier, microLine]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  // Generate dynamic contextual answer based on current live state
  const generateReply = (query) => {
    const q = query.toLowerCase();

    if (q.includes('850') || q.includes('raise') || q.includes('increase') || q.includes('improve')) {
      return `To reach 850+ (Prime Tier), focus on your lowest pillar: **${weakest.name}** (currently at **${weakest.val}**). ${weakest.advice} In addition, keeping utility bills 100% on-time delivers the single largest credit score boost, easily lifting your score into the top Prime tier!`;
    }

    if (q.includes('utility') || q.includes('bill') || q.includes('important')) {
      return `In alternative credit scoring, **Bill Payment Consistency** carries the highest scoring weight. Because utility and electricity bills are non-negotiable living obligations, on-time settlements prove strong repayment discipline even when an applicant lacks formal payslips!`;
    }

    if (q.includes('bank') || q.includes('manager') || q.includes('passbook') || q.includes('show') || q.includes('appeal')) {
      return `When appealing to your Bank Branch Manager or NBFC Credit Officer:
1. Click **Download My Credit Report (PDF)** to export your verified on-device borrower report.
2. Direct the credit manager to **Section 1: Verified 6-Month Cash-Flow**, highlighting your total turnover and net operating surplus.
3. Reference **Section 2: Verified Behavioral Health Signals**, showing that your cash flow meets the statistical 70%+ non-default threshold without requiring salary slips.`;
    }

    if (q.includes('micro-line') || q.includes('limit') || q.includes('loan')) {
      return `Your current assessed pre-approved micro-line is **₹${microLine.toLocaleString('en-IN')}** at an estimated interest rate of **${riskTier === 'Prime' ? '10.5%' : riskTier === 'Near-Prime' ? '13.5%' : '18.0%'} p.a.** Dragging your sliders up to 90%+ stability and consistency will dynamically increase this facility up to **₹1,00,000**!`;
    }

    // Default intelligent response
    return `Based on your live profile (${score} points, ${riskTier} Tier), your strongest signal is cash-flow activity. Your top opportunity is **${weakest.name}** (${weakest.val} vs target ${weakest.target}). You can use the What-If sliders above to simulate exact point changes before saving your passbook!`;
  };

  const handleSendMessage = (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    setTimeout(() => {
      const replyText = generateReply(text);
      const coachMsg = {
        id: `coach-${Date.now()}`,
        sender: 'coach',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, coachMsg]);
      setIsTyping(false);
    }, 450);
  };

  const quickPrompts = [
    'How can I raise my score to 850?',
    'Why is my utility bill consistency so important?',
    'How do I show this passbook to my bank branch manager?',
  ];

  return (
    <>
      {/* Collapsed State: Fixed Floating Pill Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-24 right-4 sm:bottom-6 sm:right-6 z-30 select-none"
          >
            <button
              onClick={() => setIsOpen(true)}
              className="neu-btn neu-pill min-h-[48px] px-4 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-center gap-2.5 shadow-xl border border-white/90 bg-[#E6E4DF] text-text-main group hover:border-accent-blue/50"
            >
              {/* Pulsing Emerald Readiness Dot */}
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>

              <Sparkles className="w-4 h-4 text-accent-blue group-hover:rotate-12 transition-transform" />
              <span className="text-xs sm:text-sm font-extrabold text-text-main">
                Ask Financial Coach
              </span>
              <span className="neu-pill px-2 py-0.5 text-[10px] font-bold text-accent-blue bg-blue-50/70 hidden sm:inline-block">
                AI Powered
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded State: Drawer / Window */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 sm:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 bottom-0 sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[400px] h-[82vh] sm:h-[540px] z-50 neu-raised rounded-t-[28px] sm:rounded-[24px] border border-white/90 shadow-2xl flex flex-col overflow-hidden bg-[#E6E4DF]"
            >
              {/* Mobile Drawer Pull Indicator */}
              <div
                className="w-12 h-1.5 rounded-full bg-stone-300 mx-auto mt-2.5 sm:hidden cursor-pointer"
                onClick={() => setIsOpen(false)}
              />

              {/* Chat Header */}
              <div className="px-4 sm:px-5 py-3 border-b border-black/10 flex items-center justify-between bg-canvas/80">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl neu-inset flex items-center justify-center text-accent-blue">
                    <Bot className="w-4 h-4 text-accent-blue" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-text-main flex items-center gap-1.5">
                      <span>CredMitra AI Coach</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </h3>
                    <p className="text-[10px] text-text-muted">
                      Live Plain-English Credit Advisor • {score} Score
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-full neu-btn flex items-center justify-center text-text-muted hover:text-text-main"
                  title="Close Coach"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Messages Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-accent-blue text-white rounded-tr-none shadow-md'
                          : 'neu-inset bg-[#E2DFD9] text-text-main rounded-tl-none border border-white/60'
                      }`}
                    >
                      {msg.text.split('\n').map((line, i) => (
                        <p key={i} className={i > 0 ? 'mt-1.5' : ''}>
                          {line}
                        </p>
                      ))}
                    </div>
                    <span className="text-[9px] text-text-muted mt-1 px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-1.5 neu-inset px-3 py-2 rounded-xl text-text-muted w-fit text-xs">
                    <span className="animate-bounce">•</span>
                    <span className="animate-bounce delay-100">•</span>
                    <span className="animate-bounce delay-200">•</span>
                    <span className="text-[10px] ml-1">Analyzing cash flow...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Pills Bar */}
              <div className="px-3 pt-2 pb-1 border-t border-black/5 bg-[#E2DFD9]/50 flex gap-1.5 overflow-x-auto scrollbar-none">
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="neu-btn neu-pill px-2.5 py-1 text-[10px] font-bold text-accent-blue bg-white/70 whitespace-nowrap shrink-0 hover:bg-white transition-all"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Bottom Input Field */}
              <div className="p-3 border-t border-black/10 bg-canvas flex items-center gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask a question about your score..."
                  className="flex-1 neu-inset rounded-xl px-3.5 py-2.5 text-xs text-text-main placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-accent-blue/50 bg-[#E2DFD9]"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim()}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                    inputMessage.trim()
                      ? 'neu-btn bg-accent-blue text-white cursor-pointer hover:bg-blue-700'
                      : 'neu-inset text-text-muted opacity-50 cursor-not-allowed'
                  }`}
                  title="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
