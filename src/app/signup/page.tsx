"use client";
import { useState, useTransition, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Globe,
  TrendingUp,
  Shield,
  Plus,
  X,
  ChevronRight,
  Phone,
  MapPin,
  Users,
  FileText,
  Hash,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import { ClayButton } from "@/components/ui/ClayButton";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const DOMAINS = [
  "Agriculture & Farming",
  "Food Processing",
  "Handlooms & Textiles",
  "Civil & Rural Infrastructure",
  "IT & Software",
  "Education & Skilling",
  "Healthcare & Medical",
  "Manufacturing",
  "Logistics & Transport",
  "Renewable Energy & Water",
];

const CERTS = [
  "MSME Udyam",
  "FSSAI (Food)",
  "BIS / ISI",
  "ISO 9001",
  "DPIIT Startup",
  "ISO 27001",
  "NABH",
  "ZED Certification",
];

const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
];

type Step = "role" | "form";
type RoleChoice = "explorer" | "msme";

function InputField({
  label,
  icon: Icon,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
  hint,
}: {
  label: string;
  icon?: React.ElementType;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-gray-500" />}
        {label}
        {required && <span className="text-[#F97316] font-black">*</span>}
        {hint && <span className="text-gray-400 font-medium normal-case">{hint}</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full clay-inset px-4 py-3 text-sm text-gray-800 font-medium outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-[#F97316]/30 transition"
      />
    </div>
  );
}

function SignupInner() {
  const params = useSearchParams();
  const initialRole = (params.get("role") as RoleChoice) ?? null;

  const [step, setStep] = useState<Step>(initialRole ? "form" : "role");
  const [role, setRole] = useState<RoleChoice>(initialRole ?? "msme");

  // Common
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [phone, setPhone] = useState("");

  // MSME business identity
  const [companyName, setCompanyName] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [udyamNumber, setUdyamNumber] = useState("");

  // MSME business profile
  const [domain, setDomain] = useState("");
  const [turnover, setTurnover] = useState("");
  const [years, setYears] = useState("");
  const [employees, setEmployees] = useState("");
  const [certs, setCerts] = useState<string[]>([]);

  // Location
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const toggleCert = (c: string) =>
    setCerts((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]));

  const handleSubmit = () => {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please provide an email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (role === "msme") {
      if (!companyName.trim()) {
        setError("Company or enterprise name is required.");
        return;
      }
      if (!domain) {
        setError("Please choose your business domain.");
        return;
      }
      if (!turnover || isNaN(parseFloat(turnover))) {
        setError("Enter your approximate annual turnover (in ₹ Lakhs).");
        return;
      }
      if (!years || isNaN(parseInt(years))) {
        setError("Enter years of business operation.");
        return;
      }
      if (!state) {
        setError("Please select your operational state.");
        return;
      }
    }

    startTransition(async () => {
      const supabase = createClient();

      const metadata =
        role === "msme"
          ? {
              role,
              company_name: companyName.trim(),
              domain_category: domain,
              turnover_lakhs: parseFloat(turnover),
              years_in_business: parseInt(years),
              certifications: certs,
              gst_number: gstNumber.trim().toUpperCase(),
              pan_number: panNumber.trim().toUpperCase(),
              udyam_number: udyamNumber.trim().toUpperCase(),
              phone: phone.trim(),
              state,
              city: city.trim(),
              pincode: pincode.trim(),
              employee_count: employees ? parseInt(employees) : null,
            }
          : { role };

      const { data, error: authErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: metadata },
      });

      if (authErr) {
        setError(authErr.message);
        return;
      }
      if (!data.user) {
        setError("Signup failed. Please try again.");
        return;
      }

      if (role === "msme") {
        await supabase.from("msme_profiles").upsert({
          user_id: data.user.id,
          company_name: companyName.trim(),
          domain_category: domain,
          turnover_lakhs: parseFloat(turnover),
          years_in_business: parseInt(years),
          certifications: certs,
          gst_number: gstNumber.trim() || null,
          pan_number: panNumber.trim() || null,
          udyam_number: udyamNumber.trim() || null,
          phone: phone.trim() || null,
          state: state || null,
          city: city.trim() || null,
          pincode: pincode.trim() || null,
          employee_count: employees ? parseInt(employees) : null,
        });
      }

      window.location.href = role === "msme" ? "/dashboard" : "/explorer";
    });
  };

  // ─── Step 1: Select Profile Type ──────────────────────────────────────────
  if (step === "role") {
    return (
      <div className="min-h-screen bg-[#FFF9F2] flex flex-col justify-between p-4 sm:p-8">
        <header className="max-w-4xl mx-auto w-full flex items-center justify-between py-2">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-[#7C6FF7] flex items-center justify-center text-white">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            <span className="font-black text-gray-900 tracking-tight">
              Tender<span className="text-[#7C6FF7]">Copilot</span>
            </span>
          </Link>
          <Link
            href="/login"
            className="text-xs sm:text-sm font-bold text-gray-600 hover:text-gray-900"
          >
            Existing user? <span className="text-[#F97316] underline">Sign In</span>
          </Link>
        </header>

        <div className="w-full max-w-xl mx-auto my-auto space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100/80 text-[#C2410C] text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Fast Onboarding
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
              How would you like to participate?
            </h1>
            <p className="text-sm sm:text-base text-gray-500 font-medium">
              Select the account type that matches your mission
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => {
                setRole("msme");
                setStep("form");
              }}
              className="w-full p-6 sm:p-7 rounded-3xl border-2 border-[#F97316] bg-white text-left hover:scale-[1.01] transition-transform relative group shadow-sm hover:shadow-md"
            >
              <div className="absolute top-4 right-4">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F97316] text-white text-[11px] font-black uppercase tracking-wider">
                  Recommended
                </span>
              </div>
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-13 h-13 rounded-2xl bg-orange-500 flex items-center justify-center flex-shrink-0 text-white shadow-md">
                  <Building2 className="w-7 h-7" />
                </div>
                <div className="space-y-1 pr-14 sm:pr-8">
                  <h3 className="font-black text-gray-900 text-lg">
                    MSME, Cooperative, or Local Producer
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                    Designed for farming collectives, FPOs, artisans, and small
                    enterprises. Unlocks custom profile matching, instant eligibility
                    checks, and our automated bid generator.
                  </p>
                </div>
                <ChevronRight className="w-6 h-6 text-[#F97316] ml-auto self-center flex-shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            <button
              onClick={() => {
                setRole("explorer");
                setStep("form");
              }}
              className="w-full p-6 sm:p-7 rounded-3xl border border-gray-200 bg-white text-left hover:scale-[1.01] transition-transform group shadow-sm hover:shadow-md"
            >
              <div className="flex items-start gap-4 sm:gap-5">
                <div className="w-13 h-13 rounded-2xl bg-[#7C6FF7] flex items-center justify-center flex-shrink-0 text-white shadow-md">
                  <Globe className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-black text-gray-900 text-lg">Public Explorer</h3>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium leading-relaxed">
                    Browse active tenders and read public AI summaries across all
                    sectors. No business identity or registration numbers required.
                  </p>
                </div>
                <ChevronRight className="w-6 h-6 text-gray-400 ml-auto self-center flex-shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>
        </div>

        <footer className="text-center py-4 text-xs font-semibold text-gray-400">
          Theme 2: Samriddh Annadata, Samriddh Bharat • Seva First 2026
        </footer>
      </div>
    );
  }

  // ─── Step 2: The Structured Registration Form ─────────────────────────────
  return (
    <div className="min-h-screen bg-[#FFF9F2] text-gray-900 py-8 px-4 sm:px-6 flex flex-col justify-between">
      {/* Header bar */}
      <div className="max-w-3xl mx-auto w-full flex items-center justify-between pb-6">
        <button
          onClick={() => setStep("role")}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-xl bg-white border border-orange-100 shadow-sm transition"
        >
          <ArrowLeft className="w-4 h-4" /> Change Account Type
        </button>
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#7C6FF7] flex items-center justify-center text-white">
            <Zap className="w-4 h-4 fill-white" />
          </div>
          <span className="font-black text-gray-900 text-sm">
            Tender<span className="text-[#7C6FF7]">Copilot</span>
          </span>
        </Link>
      </div>

      <div className="w-full max-w-3xl mx-auto my-auto space-y-6">
        {/* Main Card */}
        <div className="clay-card bg-white p-6 sm:p-10 space-y-8 border border-orange-100 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-5">
            <div>
              <span className="text-xs font-black tracking-wider uppercase text-[#F97316]">
                {role === "msme" ? "Enterprise Onboarding" : "Explorer Setup"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
                {role === "msme"
                  ? "Build your MSME Bidding Profile"
                  : "Create Your Free Explorer Account"}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                {role === "msme"
                  ? "We use this profile to match you exclusively to tenders you are eligible for."
                  : "Quick setup to read and explore tenders across India."}
              </p>
            </div>
            <div className="self-start sm:self-center px-3.5 py-1.5 rounded-2xl bg-orange-100 text-[#C2410C] text-xs font-black">
              {role === "msme" ? "MSME Profile" : "Explorer"}
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* SECTION 1: Account Login Credentials */}
          <div className="space-y-4">
            <h2 className="text-xs font-black uppercase tracking-widest text-gray-400">
              01 • Account Login
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gray-500" />
                  Email Address <span className="text-[#F97316] font-black">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@enterprise.in"
                  className="w-full clay-inset px-4 py-3 text-sm text-gray-800 font-medium outline-none placeholder:text-gray-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-gray-500" />
                  Password <span className="text-[#F97316] font-black">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full clay-inset px-4 py-3 pr-11 text-sm text-gray-800 font-medium outline-none placeholder:text-gray-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <InputField
              label="Contact Phone / WhatsApp"
              icon={Phone}
              value={phone}
              onChange={setPhone}
              type="tel"
              placeholder="+91 98765 43210"
              hint="(recommended for tender notifications)"
            />
          </div>

          {/* SECTION 2: MSME Business Identity (Conditional) */}
          {role === "msme" && (
            <>
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-black uppercase tracking-widest text-gray-400">
                    02 • Enterprise Identity
                  </h2>
                  <span className="text-[11px] font-semibold text-gray-400">
                    Registration IDs can also be updated later
                  </span>
                </div>

                <InputField
                  label="Registered Enterprise / Business Name"
                  icon={Building2}
                  value={companyName}
                  onChange={setCompanyName}
                  placeholder="e.g. Sahyadri Agro Producers Co-operative Ltd."
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5 text-gray-500" /> GST Number
                    </label>
                    <input
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                      placeholder="29AAAAA0000A1Z5"
                      maxLength={15}
                      className="w-full clay-inset px-3 py-3 text-xs sm:text-sm text-gray-800 font-mono tracking-wider outline-none placeholder:text-gray-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-gray-500" /> PAN Number
                    </label>
                    <input
                      value={panNumber}
                      onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                      placeholder="ABCDE1234F"
                      maxLength={10}
                      className="w-full clay-inset px-3 py-3 text-xs sm:text-sm text-gray-800 font-mono tracking-wider outline-none placeholder:text-gray-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-gray-500" /> Udyam Reg.
                    </label>
                    <input
                      value={udyamNumber}
                      onChange={(e) => setUdyamNumber(e.target.value.toUpperCase())}
                      placeholder="UDYAM-XX-00-0000"
                      className="w-full clay-inset px-3 py-3 text-xs sm:text-sm text-gray-800 font-mono tracking-wider outline-none placeholder:text-gray-400"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: Capacity & Domain */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h2 className="text-xs font-black uppercase tracking-widest text-gray-400">
                  03 • Operational Capacity & Domain
                </h2>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1.5">
                    Primary Domain <span className="text-[#F97316] font-black">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DOMAINS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDomain(d)}
                        className={cn(
                          "px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all",
                          domain === d
                            ? "bg-[#F97316] text-white shadow-sm"
                            : "bg-orange-50 text-gray-700 hover:bg-orange-100/70"
                        )}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-gray-500" /> Turnover (₹L/yr){" "}
                      <span className="text-[#F97316] font-black">*</span>
                    </label>
                    <input
                      type="number"
                      value={turnover}
                      onChange={(e) => setTurnover(e.target.value)}
                      placeholder="e.g. 50"
                      min="0"
                      className="w-full clay-inset px-4 py-3 text-sm text-gray-800 font-medium outline-none placeholder:text-gray-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5 text-gray-500" /> Years in Ops{" "}
                      <span className="text-[#F97316] font-black">*</span>
                    </label>
                    <input
                      type="number"
                      value={years}
                      onChange={(e) => setYears(e.target.value)}
                      placeholder="e.g. 3"
                      min="0"
                      className="w-full clay-inset px-4 py-3 text-sm text-gray-800 font-medium outline-none placeholder:text-gray-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-gray-500" /> Employee Count
                    </label>
                    <input
                      type="number"
                      value={employees}
                      onChange={(e) => setEmployees(e.target.value)}
                      placeholder="e.g. 12"
                      min="1"
                      className="w-full clay-inset px-4 py-3 text-sm text-gray-800 font-medium outline-none placeholder:text-gray-400"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-600 uppercase tracking-wide">
                    Certifications & Compliance
                    <span className="text-gray-400 font-medium normal-case ml-1">
                      (Select whatever you currently hold)
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CERTS.map((c) => {
                      const isSelected = certs.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => toggleCert(c)}
                          className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold transition-all",
                            isSelected
                              ? "bg-emerald-600 text-white shadow-sm"
                              : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          )}
                        >
                          {isSelected ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SECTION 4: Location */}
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h2 className="text-xs font-black uppercase tracking-widest text-gray-400">
                  04 • Location & Jurisdiction
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wide flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-500" /> State{" "}
                      <span className="text-[#F97316] font-black">*</span>
                    </label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full clay-inset px-3 py-3 text-sm text-gray-800 font-medium outline-none bg-white"
                    >
                      <option value="">Select state…</option>
                      {STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <InputField
                    label="City / Town"
                    value={city}
                    onChange={setCity}
                    placeholder="e.g. Kurnool"
                  />

                  <InputField
                    label="Pincode"
                    value={pincode}
                    onChange={setPincode}
                    placeholder="e.g. 518002"
                  />
                </div>
              </div>
            </>
          )}

          {/* Submit Button */}
          <div className="pt-4 space-y-3">
            <ClayButton
              variant={role === "msme" ? "secondary" : "primary"}
              size="lg"
              onClick={handleSubmit}
              loading={isPending}
              className="w-full py-4 text-base font-extrabold shadow-lg"
            >
              {role === "msme"
                ? "Complete MSME Profile & Discover Tenders →"
                : "Create Explorer Account →"}
            </ClayButton>

            <p className="text-center text-xs text-gray-500 font-medium">
              By proceeding, your data is securely saved with Supabase Row-Level Security.
            </p>
          </div>
        </div>

        <p className="text-center text-xs sm:text-sm text-gray-500 font-medium">
          Already registered?{" "}
          <Link href="/login" className="text-[#F97316] font-black hover:underline">
            Sign in here
          </Link>
        </p>
      </div>

      <footer className="text-center py-4 text-xs font-medium text-gray-400">
        TenderCopilot • Theme 2: Samriddh Annadata, Samriddh Bharat
      </footer>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FFF9F2] flex items-center justify-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F97316] animate-pulse" />
        </div>
      }
    >
      <SignupInner />
    </Suspense>
  );
}
