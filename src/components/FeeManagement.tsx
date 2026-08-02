import React, { useState } from 'react';
import {
  CreditCard,
  DollarSign,
  Download,
  CheckCircle2,
  Clock,
  AlertCircle,
  Receipt,
  ArrowUpRight,
  Send,
  Sparkles,
  QrCode,
  ShieldCheck,
  FileText,
  Filter,
  Search,
  Check
} from 'lucide-react';
import { User } from '../types';

interface FeeManagementProps {
  user: User;
}

interface FeeTransaction {
  id: string;
  receiptNo: string;
  date: string;
  description: string;
  amount: number;
  paymentMethod: 'UPI' | 'NetBanking' | 'CreditCard' | 'DebitCard';
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

export const FeeManagement: React.FC<FeeManagementProps> = ({ user }) => {
  const [totalFee] = useState(12500);
  const [paidAmount, setPaidAmount] = useState(8500);
  const remainingBalance = totalFee - paidAmount;
  const dueDate = '2026-08-15';

  const [transactions, setTransactions] = useState<FeeTransaction[]>([
    {
      id: 'tx-101',
      receiptNo: 'REC-2026-8891',
      date: '2026-06-10',
      description: 'Semester 5 Tuition & Lab Fee - Partial',
      amount: 5000,
      paymentMethod: 'UPI',
      status: 'COMPLETED'
    },
    {
      id: 'tx-102',
      receiptNo: 'REC-2026-9214',
      date: '2026-07-02',
      description: 'Library & Sports Infrastructure Deposit',
      amount: 3500,
      paymentMethod: 'NetBanking',
      status: 'COMPLETED'
    }
  ]);

  const [showPayModal, setShowPayModal] = useState(false);
  const [payAmountInput, setPayAmountInput] = useState('4000');
  const [payMethod, setPayMethod] = useState<'UPI' | 'CreditCard' | 'NetBanking'>('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<FeeTransaction | null>(null);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const numericAmount = parseFloat(payAmountInput) || remainingBalance;
      const newTx: FeeTransaction = {
        id: `tx-${Date.now()}`,
        receiptNo: `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        description: `Online Payment - ${payMethod}`,
        amount: numericAmount,
        paymentMethod: payMethod === 'CreditCard' ? 'CreditCard' : payMethod,
        status: 'COMPLETED'
      };

      setTransactions(prev => [newTx, ...prev]);
      setPaidAmount(prev => prev + numericAmount);
      setIsProcessing(false);
      setPaySuccess(true);

      setTimeout(() => {
        setPaySuccess(false);
        setShowPayModal(false);
      }, 1500);
    }, 1200);
  };

  const filteredTx = transactions.filter(t =>
    t.receiptNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
            <CreditCard className="w-3 h-3 text-emerald-400" />
            Institutional Fee Ledger & Gateway
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white font-mono">
            FEE MANAGEMENT <span className="text-zinc-500">& RECEIPTS</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Real-time balance tracking, online payment portal, and instant verified tax receipts.
          </p>
        </div>

        {user.role === 'student' && (
          <button
            onClick={() => setShowPayModal(true)}
            disabled={remainingBalance <= 0}
            className="px-5 py-2.5 rounded-2xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all shadow-lg flex items-center justify-center gap-2 font-mono disabled:opacity-50 shrink-0"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            {remainingBalance <= 0 ? 'Fees Fully Cleared' : 'Pay Remaining Fee'}
          </button>
        )}
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Fee */}
        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-mono">
            <span>TOTAL ACADEMIC FEE</span>
            <DollarSign className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">${totalFee.toLocaleString()}</div>
          <div className="text-[11px] text-zinc-500">2025-2026 Academic Session</div>
        </div>

        {/* Paid Fee */}
        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-emerald-500/30 bg-emerald-500/5 space-y-2">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-mono">
            <span>TOTAL PAID</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">${paidAmount.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-400/80">
            {((paidAmount / totalFee) * 100).toFixed(1)}% Cleared
          </div>
        </div>

        {/* Balance Due */}
        <div className={`p-5 rounded-3xl bg-[#0A0A0B] border space-y-2 ${
          remainingBalance > 0 ? 'border-amber-500/40 bg-amber-500/5' : 'border-zinc-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-amber-400 font-mono">
            <span>REMAINING BALANCE</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">${remainingBalance.toLocaleString()}</div>
          <div className="text-[11px] text-amber-400/80">
            {remainingBalance > 0 ? `Due by ${dueDate}` : 'No Pending Due'}
          </div>
        </div>

        {/* Status */}
        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-mono">
            <span>FINANCIAL STATUS</span>
            <ShieldCheck className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-base font-bold font-mono text-white">
            {remainingBalance <= 0 ? (
              <span className="text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> GOOD STANDING
              </span>
            ) : (
              <span className="text-amber-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" /> DUE IN 15 DAYS
              </span>
            )}
          </div>
          <div className="text-[11px] text-zinc-500">Hall Ticket clearance active</div>
        </div>

      </div>

      {/* Transaction History & Receipt Explorer */}
      <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white font-mono">PAYMENT HISTORY & RECEIPTS</h3>
            <p className="text-xs text-zinc-400">View transaction ledgers and download verified receipts.</p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search receipt no or mode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-700 font-mono"
            />
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3">RECEIPT NO</th>
                <th className="py-3 px-3">DATE</th>
                <th className="py-3 px-3">DESCRIPTION</th>
                <th className="py-3 px-3">PAYMENT MODE</th>
                <th className="py-3 px-3 text-right">AMOUNT</th>
                <th className="py-3 px-3 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredTx.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-zinc-500">
                    No matching fee payment receipts found.
                  </td>
                </tr>
              ) : (
                filteredTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-zinc-900/50 transition-colors">
                    <td className="py-3 px-3 text-white font-bold flex items-center gap-2">
                      <Receipt className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      {tx.receiptNo}
                    </td>
                    <td className="py-3 px-3 text-zinc-400">{tx.date}</td>
                    <td className="py-3 px-3 text-zinc-300">{tx.description}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px]">
                        {tx.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-400">
                      ${tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => setSelectedReceipt(tx)}
                        className="p-1.5 rounded-lg bg-zinc-900 hover:bg-white hover:text-black border border-zinc-800 text-zinc-300 transition-all"
                        title="View & Download Receipt"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ONLINE PAYMENT MODAL */}
      {showPayModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-6 text-white relative">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold font-mono">ONLINE FEE GATEWAY</h3>
              </div>
              <button
                onClick={() => setShowPayModal(false)}
                className="text-zinc-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            {paySuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <div className="text-lg font-bold font-mono">PAYMENT SUCCESSFUL!</div>
                <div className="text-xs text-zinc-400">Receipt generated & logged into database.</div>
              </div>
            ) : (
              <form onSubmit={handlePaySubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                    Amount to Pay ($)
                  </label>
                  <input
                    type="number"
                    max={remainingBalance}
                    value={payAmountInput}
                    onChange={(e) => setPayAmountInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                  />
                  <div className="text-[10px] text-zinc-500 mt-1">Remaining balance: ${remainingBalance}</div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                    Select Payment Gateway
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI', 'CreditCard', 'NetBanking'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPayMethod(method)}
                        className={`py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                          payMethod === method
                            ? 'bg-white text-black border-white'
                            : 'bg-[#020203] border-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {payMethod === 'UPI' && (
                  <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 text-center space-y-2">
                    <QrCode className="w-20 h-20 text-white mx-auto border border-zinc-800 p-2 bg-white/5 rounded-xl" />
                    <div className="text-[10px] font-mono text-zinc-400">Scan QR via UPI App or tap Pay below</div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3 rounded-xl bg-emerald-400 text-black font-bold text-xs uppercase font-mono tracking-wider hover:bg-emerald-300 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isProcessing ? 'Processing Secure Transaction...' : `Confirm & Pay $${payAmountInput}`}
                </button>
              </form>
            )}

          </div>
        </div>
      )}

      {/* RECEIPT PREVIEW MODAL */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4 text-white relative">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold font-mono">OFFICIAL TAX RECEIPT</h3>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="text-zinc-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-[#020203] border border-zinc-800 space-y-4 text-xs font-mono">
              <div className="flex justify-between border-b border-zinc-800 pb-3">
                <div>
                  <div className="text-sm font-bold text-white">AttendX University ERP</div>
                  <div className="text-[10px] text-zinc-500">Official Fee Acknowledgment</div>
                </div>
                <div className="text-right">
                  <div className="text-amber-400 font-bold">{selectedReceipt.receiptNo}</div>
                  <div className="text-zinc-500">{selectedReceipt.date}</div>
                </div>
              </div>

              <div className="space-y-1 text-zinc-300">
                <div><span className="text-zinc-500">Student:</span> {user.name} ({user.studentId || 'CS2024-042'})</div>
                <div><span className="text-zinc-500">Department:</span> {user.department || 'Computer Science'}</div>
                <div><span className="text-zinc-500">Payment Description:</span> {selectedReceipt.description}</div>
                <div><span className="text-zinc-500">Mode:</span> {selectedReceipt.paymentMethod}</div>
              </div>

              <div className="border-t border-zinc-800 pt-3 flex justify-between items-center text-sm font-bold text-white">
                <span>TOTAL PAID AMOUNT:</span>
                <span className="text-emerald-400">${selectedReceipt.amount.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => {
                alert(`Receipt ${selectedReceipt.receiptNo} downloaded to device.`);
                setSelectedReceipt(null);
              }}
              className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase font-mono tracking-wider hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" /> Download PDF Receipt
            </button>

          </div>
        </div>
      )}

    </div>
  );
};
