import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Zap,
  ArrowRight,
  ShieldCheck,
  FileCheck2,
  Languages,
  CheckCircle2,
  FileText,
  Clock,
  Sparkles,
  Search,
  Check,
  Building,
  Coins,
  Cpu
} from "lucide-react";
import { getRoleFromUser, getRedirectPath } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const role = getRoleFromUser(user);
    redirect(getRedirectPath(role));
  }

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-gray-900 selection:bg-[#F97316]/20 selection:text-[#EA580C]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#FFF9F2]/85 border-b border-orange-100/60 px-4 sm:px-8 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div
              className="w-11 h-11 rounded-2xl bg-[#7C6FF7] flex items-center justify-center transition-transform group-hover:scale-105"
              style={{
                boxShadow:
                  "inset 2px 2px 5px rgba(255,255,255,0.4), 0 8px 16px rgba(124,111,247,0.25)",
              }}
            >
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-gray-900">
                Tender<span className="text-[#7C6FF7]">Copilot</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded-full bg-orange-100 text-[#C2410C] text-[11px] font-bold">
                Theme 2: Samriddh Annadata
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/explorer"
              className="hidden md:flex items-center gap-1.5 text-sm font-bold text-gray-600 hover:text-gray-900 px-3 py-2 rounded-xl hover:bg-orange-50 transition"
            >
              <Search className="w-4 h-4 text-gray-400" /> Browse Tenders
            </Link>
            <Link
              href="/login"
              className="text-sm font-bold text-gray-700 hover:text-gray-900 px-4 py-2 rounded-xl hover:bg-black/5 transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="clay-btn bg-[#F97316] text-white font-extrabold text-sm px-5 py-2.5 rounded-2xl hover:bg-[#EA580C] transition shadow-md flex items-center gap-2"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 px-4 sm:px-8 overflow-hidden">
        {/* Ambient subtle background blurs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-amber-200/40 via-orange-200/25 to-violet-200/30 blur-3xl rounded-full -z-10 pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-7">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-orange-200/70 shadow-sm text-xs sm:text-sm font-bold text-gray-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>₹7.5 Lakh Crore reserved for MSMEs every single year</span>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-gray-900 tracking-tight leading-[1.12]">
            Government tenders were meant for you.{" "}
            <span className="bg-gradient-to-r from-[#F97316] via-[#EA580C] to-[#7C6FF7] bg-clip-text text-transparent">
              Now they speak your language.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-600 font-medium max-w-3xl mx-auto leading-relaxed">
            25% of all public procurement in India is mandated by law for MSMEs,
            FPOs, and local producers. Yet 98% of small enterprises walk away
            because 100-page tenders feel like impenetrable legal maze.
            TenderCopilot changes the equation.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/signup"
              className="clay-btn bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-base sm:text-lg px-8 py-4 rounded-2xl w-full sm:w-auto shadow-lg flex items-center justify-center gap-2.5 hover:scale-[1.02] transition"
            >
              Get Started <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/explorer"
              className="clay-card bg-white hover:bg-orange-50/50 text-gray-800 font-extrabold text-base px-7 py-4 rounded-2xl w-full sm:w-auto flex items-center justify-center gap-2 transition"
            >
              Browse Live Tenders
            </Link>
          </div>

          {/* Social Proof Bar */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm font-bold text-gray-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Full Kannada & English Support</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Two-Envelope Bid Generator</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Startup & MSME Exemptions Flagged</span>
            </div>
          </div>
        </div>
      </section>

      {/* The Story & Problem Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-8 bg-white border-y border-orange-100">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-black tracking-widest uppercase text-[#F97316]">
              The Invisible Wall
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
              Why most small enterprises never submit a single bid
            </h2>
            <p className="text-gray-500 font-medium">
              The policy was made to empower grassroots Bharat. The execution was
              buried under 150-page PDFs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="clay-card p-8 bg-[#FFF9F5] border border-orange-100 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-[#F97316]">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black text-gray-900">
                  Dense Bureaucratic Jargon
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Tenders are written in archaic legal prose. Finding your core
                  eligibility criteria — turnover, required experience, EMD, and
                  mandatory certifications — takes days of painstaking reading.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-orange-200/40 text-xs font-bold text-red-500">
                Avg. tender length: 80+ pages
              </div>
            </div>

            <div className="clay-card p-8 bg-[#F5F8FF] border border-blue-100 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-[#3B82F6]">
                  <Languages className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black text-gray-900">
                  Zero Vernacular Support
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  CPPP and GeM operate strictly in formal English. For an agro-producer
                  in rural Karnataka or a handloom cluster in Andhra Pradesh,
                  participating without an expensive agent is virtually impossible.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-blue-200/40 text-xs font-bold text-red-500">
                22 official languages, 0 native portals
              </div>
            </div>

            <div className="clay-card p-8 bg-[#FBF7FF] border border-violet-100 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-violet-100 flex items-center justify-center text-[#7C6FF7]">
                  <Coins className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black text-gray-900">
                  Exorbitant Consultant Fees
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Tender consultants charge between ₹15,000 and ₹50,000 just to prepare
                  the standard two-envelope packet. Small margins cannot absorb
                  that speculative cost.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-violet-200/40 text-xs font-bold text-red-500">
                ₹15k – ₹50k cost per bid
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How TenderCopilot Solves It - Step by Step Story */}
      <section className="py-20 sm:py-28 px-4 sm:px-8 bg-[#FFF9F2]">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black tracking-widest uppercase text-[#7C6FF7]">
              The TenderCopilot Way
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight">
              From 80-page document to print-ready bid in 15 minutes
            </h2>
            <p className="text-gray-600 font-medium">
              We built an intelligent pipeline that does the heavy lifting so you
              can focus on delivering great work.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {/* Step 1 */}
            <div className="clay-card p-8 sm:p-10 bg-white flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-orange-100 text-[#C2410C] text-xs font-extrabold mb-4">
                  Step 01
                </span>
                <h3 className="text-2xl font-black text-gray-900 mb-3">
                  Instant Profile-Based Match
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  Tell us your domain, annual turnover, years in business, and
                  certifications. Our semantic fuzzy-matching algorithm scans active
                  tenders and filters out everything you cannot bid for. No wasted
                  time on false hopes.
                </p>
              </div>
              <div className="mt-6 p-4 rounded-2xl bg-orange-50/70 border border-orange-100 flex items-center gap-3">
                <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-gray-700">
                  Automatically flags startup & MSME turnover exemptions
                </span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="clay-card p-8 sm:p-10 bg-white flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-violet-100 text-[#6D28D9] text-xs font-extrabold mb-4">
                  Step 02
                </span>
                <h3 className="text-2xl font-black text-gray-900 mb-3">
                  AI Tender Breakdown in Plain Language
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  Every tender is distilled into four clear components: Scope of Work,
                  Financial Terms (EMD & payment milestones), Personalized Eligibility,
                  and Strategic Bidding Tips. Available in Kannada and English with
                  integrated audio playback.
                </p>
              </div>
              <div className="mt-6 p-4 rounded-2xl bg-violet-50/70 border border-violet-100 flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#7C6FF7] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-gray-700">
                  Read time slashed from 3 hours to 3 minutes
                </span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="clay-card p-8 sm:p-10 bg-white flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-[#1D4ED8] text-xs font-extrabold mb-4">
                  Step 03
                </span>
                <h3 className="text-2xl font-black text-gray-900 mb-3">
                  Pre-Flight Compliance Verification
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  Before you submit your bid on the government portal, upload your
                  draft folder. TenderCopilot audits every mandatory document, solvency
                  declaration, and registration certificate, alerting you to missing
                  items before you face disqualification.
                </p>
              </div>
              <div className="mt-6 p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-gray-700">
                  Zero bids rejected on procedural clericalities
                </span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="clay-card p-8 sm:p-10 bg-white flex flex-col justify-between">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-[#047857] text-xs font-extrabold mb-4">
                  Step 04
                </span>
                <h3 className="text-2xl font-black text-gray-900 mb-3">
                  Two-Envelope Bid Document Generator
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  Enter your quote and brief technical approach. The system compiles
                  a full print-ready bid packet formatted to the official standard:
                  cover letter, technical methodology, financial quote, integrity pact,
                  and past-project portfolio.
                </p>
              </div>
              <div className="mt-6 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center gap-3">
                <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-gray-700">
                  Ready to sign, seal, and submit
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Samriddh Annadata Highlight */}
      <section className="py-16 px-4 sm:px-8 bg-gradient-to-br from-[#FFF5EC] to-[#FFF0E2] border-t border-orange-200/60">
        <div className="max-w-5xl mx-auto clay-card p-8 sm:p-12 bg-white/90 border border-orange-200">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-[#F97316] to-[#EA580C] flex items-center justify-center shrink-0 shadow-lg text-white">
              <Building className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <div className="space-y-3 text-center md:text-left">
              <span className="px-3 py-1 rounded-full bg-orange-100 text-[#C2410C] text-xs font-black uppercase tracking-wider">
                Seva First Innovation Challenge 2026
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-gray-900">
                Built for the Annadatas of Bharat
              </h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Whether you are an agricultural cooperative bidding for grain storage
                construction, a rural solar pump provider, or a traditional handloom
                society supplying uniforms, TenderCopilot democratizes access to
                institutional procurement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-20 px-4 sm:px-8 bg-gray-900 text-white text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            Ready to claim your share of public tenders?
          </h2>
          <p className="text-gray-400 font-medium text-base sm:text-lg">
            Create your MSME profile in under two minutes and discover active
            opportunities tailored to your capacity.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="clay-btn bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold text-base px-8 py-4 rounded-2xl w-full sm:w-auto transition shadow-lg"
            >
              Get Started
            </Link>
            <Link
              href="/explorer"
              className="px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-extrabold text-base w-full sm:w-auto transition border border-white/10"
            >
              Public Tender Explorer
            </Link>
          </div>
          <p className="text-xs text-gray-500 pt-6">
            IIITDM Kurnool • Open Level Track A • Seva First Innovation Challenge 2026
          </p>
        </div>
      </section>
    </div>
  );
}