import Link from 'next/link';
import Image from 'next/image';
import { 
  ShieldCheck, Lock, Trash2, UserCheck, 
  FileText, Mail, ArrowLeft, EyeOff, CheckCircle2, AlertCircle 
} from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy – Shamaa Lottery',
  description: 'Learn how Shamaa Lottery collects, protects, and handles your personal data, and how you can request data deletion.',
};

export default function PrivacyPolicyPage() {
  const lastUpdated = 'September 22, 2026';

  return (
    <div className="min-h-screen bg-[#090C1F] text-gray-200 antialiased selection:bg-yellow-500/20 selection:text-yellow-400">
      
      {/* Top Header */}
      <header className="border-b border-[#2A3166] bg-[#090C1F]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image 
              src="/images/shamaa-logo.png" 
              alt="Shamaa Lottery" 
              width={150} 
              height={45} 
              className="h-9 w-auto object-contain hover:scale-105 transition-transform" 
            />
          </Link>

          <Link 
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-400 hover:text-white transition-colors bg-[#131633] px-4 py-2 rounded-xl border border-[#2A3166]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative py-16 sm:py-20 border-b border-[#2A3166]/60 bg-gradient-to-b from-[#0D102A] to-[#090C1F]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-xs font-bold tracking-widest uppercase mb-4">
            <ShieldCheck className="w-4 h-4" />
            TRUST & SECURITY
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-400 text-sm sm:text-base max-w-2xl mx-auto">
            This policy outlines how <strong className="text-white">Shamaa Lottery</strong> handles your personal information, protects your privacy, and ensures compliance with global privacy standards and Google Play policies.
          </p>
          <div className="mt-4 text-xs font-mono text-gray-500">
            Last Updated: {lastUpdated}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">

        {/* Quick Highlights Box */}
        <div className="bg-[#131633] border border-[#2A3166] rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#2AE89C]" />
            Privacy At A Glance
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-[#090C1F] p-4 rounded-2xl border border-[#2A3166]/60 flex items-start gap-3">
              <Lock className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-white">256-Bit SSL Encryption</h3>
                <p className="text-xs text-gray-400 mt-1">All data transmitted between your device and our servers is strictly encrypted in transit.</p>
              </div>
            </div>

            <div className="bg-[#090C1F] p-4 rounded-2xl border border-[#2A3166]/60 flex items-start gap-3">
              <EyeOff className="w-5 h-5 text-[#2AE89C] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-white">No 3rd-Party Data Selling</h3>
                <p className="text-xs text-gray-400 mt-1">We never sell, rent, or trade your personal information to third-party advertisers or data brokers.</p>
              </div>
            </div>

            <div className="bg-[#090C1F] p-4 rounded-2xl border border-[#2A3166]/60 flex items-start gap-3">
              <UserCheck className="w-5 h-5 text-[#8CE0FF] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-white">Collected For App Functionality</h3>
                <p className="text-xs text-gray-400 mt-1">Data is used only for account creation, ticket management, and lottery wallet balances.</p>
              </div>
            </div>

            <div className="bg-[#090C1F] p-4 rounded-2xl border border-[#2A3166]/60 flex items-start gap-3">
              <Trash2 className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-white">Full Right to Erasure</h3>
                <p className="text-xs text-gray-400 mt-1">You can request full deletion of your account and personal data at any time.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold text-sm">
              1
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Information We Collect</h2>
          </div>
          <div className="text-gray-300 text-sm sm:text-base leading-relaxed space-y-3 pl-11">
            <p>
              When you use Shamaa Lottery (via our mobile application or web portal), we collect information that is strictly necessary to provide you with secure lottery and gaming services:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-gray-300">
              <li>
                <strong className="text-white">Account Identification:</strong> When registering, you provide your full name, email address, username, optional phone number, and account country/city.
              </li>
              <li>
                <strong className="text-white">Financial & Transaction Ledger:</strong> To operate your digital wallet, we store your wallet balance, deposit and withdrawal transaction histories, and ticket purchase receipts. <em>We do not collect or store raw debit or credit card numbers.</em>
              </li>
              <li>
                <strong className="text-white">Device Permissions & Photos (Optional):</strong> If you choose to upload a payment proof receipt or profile image, the app may request permission to access your camera or photo library. This data is used solely for verification.
              </li>
              <li>
                <strong className="text-white">Technical & Log Data:</strong> Device model, operating system version, anonymous crash logs, and IP addresses are recorded to protect your account against unauthorized logins, fraud, and system errors.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 2 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold text-sm">
              2
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">How We Use Your Information</h2>
          </div>
          <div className="text-gray-300 text-sm sm:text-base leading-relaxed space-y-3 pl-11">
            <p>We use the collected information exclusively for the following purposes:</p>
            <ul className="list-disc pl-5 space-y-2 text-gray-300">
              <li>Managing your user profile, authentication, and secure login sessions.</li>
              <li>Issuing provably fair lottery tickets and recording winning payouts.</li>
              <li>Crediting wallet deposits (crypto USDT-TRC20 or verified bank transfer) and processing requested balance withdrawals.</li>
              <li>Detecting and preventing fraudulent transactions, automated bots, and duplicate accounts.</li>
              <li>Sending essential service notifications, including live draw announcements and security alerts.</li>
            </ul>
          </div>
        </section>

        {/* Section 3 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold text-sm">
              3
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Data Sharing & Disclosure</h2>
          </div>
          <div className="text-gray-300 text-sm sm:text-base leading-relaxed space-y-3 pl-11">
            <div className="bg-[#0D102A] p-4 rounded-2xl border border-yellow-500/30 text-sm">
              <strong className="text-yellow-400 font-bold">Important Google Play Policy Statement:</strong>
              <p className="mt-1 text-gray-300">
                Shamaa Lottery <strong className="text-white">DOES NOT share or sell user data</strong> with third-party advertisers, data brokers, or marketing networks.
              </p>
            </div>
            <p>
              Your data is only processed by trusted infrastructure service providers (such as our secure cloud hosting provider Fly.io) acting strictly on our behalf to deliver the service. We may only disclose personal information if required by court order, applicable regulatory authority, or legal law enforcement processes.
            </p>
          </div>
        </section>

        {/* Section 4 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold text-sm">
              4
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Data Security & Encryption</h2>
          </div>
          <div className="text-gray-300 text-sm sm:text-base leading-relaxed space-y-3 pl-11">
            <p>
              We implement enterprise-grade technical and organizational safeguards to protect your personal information:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-gray-300">
              <li><strong>Encryption in Transit:</strong> 100% of network traffic between our mobile application, web portal, and backend server is encrypted using Transport Layer Security (TLS/HTTPS with 256-bit encryption).</li>
              <li><strong>Cryptographic Password Hashing:</strong> Passwords are never stored in plaintext and are securely hashed using industry-standard algorithms (PBKDF2 / Argon2).</li>
              <li><strong>Provably Fair Architecture:</strong> Game and lottery draw outcomes utilize cryptographic hashes (SHA-256) ensuring fairness and tamper-proof verification.</li>
            </ul>
          </div>
        </section>

        {/* Section 5 - Data Deletion Instructions (Google Play Requirement) */}
        <section id="delete-data" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 font-bold text-sm">
              5
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Account & Data Deletion Policy</h2>
          </div>
          <div className="text-gray-300 text-sm sm:text-base leading-relaxed space-y-3 pl-11">
            <p>
              In compliance with Google Play Developer policies and global privacy laws (including GDPR and CCPA), you have the right to request the complete deletion of your account and all associated personal data.
            </p>

            <div className="bg-[#131633] border border-[#2A3166] rounded-2xl p-5 space-y-3">
              <h3 className="text-white font-bold text-base flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-400" />
                How to Request Account & Data Deletion:
              </h3>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-300">
                <li>
                  <strong>Method 1 (In-App):</strong> Navigate to your <em>Account & Settings</em> tab in the app, or use the Contact/Help section to submit an account closure request.
                </li>
                <li>
                  <strong>Method 2 (Email Request):</strong> Send an email from your registered email address to <a href="mailto:support@shamaa.site" className="text-yellow-400 underline font-semibold">support@shamaa.site</a> with the subject line <em>&ldquo;Data Deletion Request&rdquo;</em> and include your username.
                </li>
              </ol>
              <p className="text-xs text-gray-400 border-t border-[#2A3166]/60 pt-3">
                Upon receiving your verified request, we will permanently delete or anonymize your personal identifying information within 30 days. Please note that certain transaction records may be retained in anonymized form as required by financial auditing and anti-money laundering laws.
              </p>
            </div>
          </div>
        </section>

        {/* Section 6 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold text-sm">
              6
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Age Policy (Strictly 18+)</h2>
          </div>
          <div className="text-gray-300 text-sm sm:text-base leading-relaxed pl-11">
            <p>
              Shamaa Lottery is strictly restricted to users who are at least <strong>18 years old</strong> (or the legal age for participation in online gaming in your jurisdiction). We do not knowingly collect personal information from individuals under the age of 18. If we identify that a minor has created an account, the account and all associated data will be terminated immediately.
            </p>
          </div>
        </section>

        {/* Section 7 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold text-sm">
              7
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">Contact Our Privacy Team</h2>
          </div>
          <div className="text-gray-300 text-sm sm:text-base leading-relaxed pl-11">
            <p>
              If you have any questions, concerns, or requests regarding this Privacy Policy or your personal data, you can reach out to our privacy and support team:
            </p>
            <div className="mt-4 bg-[#131633] border border-[#2A3166] rounded-2xl p-5 inline-block space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-yellow-400" />
                <span className="text-gray-400">Email:</span>
                <a href="mailto:support@shamaa.site" className="text-white font-bold hover:underline">
                  support@shamaa.site
                </a>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-yellow-400" />
                <span className="text-gray-400">Website:</span>
                <Link href="/" className="text-white font-bold hover:underline">
                  Shamaa Lottery Platform
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-[#050716] border-t border-[#2A3166]/80 py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} Shamaa Lottery. All rights reserved. 18+ Only.</p>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-gray-400 hover:text-white transition-colors">Home</Link>
            <span>•</span>
            <Link href="/privacy" className="text-yellow-400 hover:underline">Privacy Policy</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
