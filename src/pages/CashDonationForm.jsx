import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  DollarSign,
  Upload,
  CheckCircle,
  AlertCircle,
  FileText,
  ArrowRight,
} from "lucide-react";
import AuthenticatedNavbar from "../components/AuthenticatedNavbar";
import { supabase } from "../supabaseClient";
import CustomDropdown from "../components/CustomDropdown";

function CashDonationForm() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");

  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    message: "",
  });

  const [screenshot, setScreenshot] = useState(null);
  const [screenshotName, setScreenshotName] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = React.useState(null);
  const [hasPending, setHasPending] = React.useState(false);

  React.useEffect(() => {
    checkExistingPending();
  }, []);

  const checkExistingPending = async () => {
    try {
      const user = localStorage.getItem("currentUser");
      if (!user) return;

      const userData = JSON.parse(user);

      const { data } = await supabase
        .from("cash_donations")
        .select("id")
        .eq("user_id", userData.id)
        .eq("status", "pending")
        .limit(1);

      if (data && data.length > 0) {
        setHasPending(true);
        setFeedback({
          type: "warning",
          message: "Your donation is already in pending.",
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const categories = [
    "Medical Assistance",
    "Education Fees",
    "Utility Bills",
    "Marriage",
    "Debt Relief",
    "Other",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNextStep = async (e) => {
    e.preventDefault();

    if (!formData.amount || !formData.category) {
      setFeedback({
        type: "error",
        message: "Please fill in all required fields.",
      });
      return;
    }

    if (Number(formData.amount) <= 0) {
      setFeedback({
        type: "error",
        message: "Please enter a valid donation amount.",
      });
      return;
    }

    setFeedback(null);

    if (paymentMethod === "bank_transfer") {
      setStep(2);
      return;
    }

    await handleSafepayPayment();
  };

  const handleSafepayPayment = async () => {
    if (loading) return;

    setLoading(true);
    setFeedback(null);

    try {
      const user = localStorage.getItem("currentUser");
      if (!user) throw new Error("Please login first.");

      const userData = JSON.parse(user);

      const { data, error } = await supabase
        .from("cash_donations")
        .insert([
          {
            user_id: userData.id,
            user_name: userData.name,
            user_email: userData.email,
            amount: parseFloat(formData.amount),
            category: formData.category,
            message: formData.message,
            screenshot_url: null,
            status: "pending",
            payment_method: "safepay",
            payment_gateway: "safepay",
          },
        ])
        .select("id")
        .single();

      if (error) throw error;

      const response = await fetch("/api/create-safepay-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: formData.amount,
          donationId: data.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not create Safepay checkout.");
      }

      if (result.tracker) {
        await supabase
          .from("cash_donations")
          .update({ gateway_tracker: result.tracker })
          .eq("id", data.id);
      }

      window.location.href = result.url;
    } catch (error) {
      setFeedback({ type: "error", message: error.message });
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setFeedback(null);

    try {
      const user = localStorage.getItem("currentUser");
      if (!user) throw new Error("Please login first.");

      const userData = JSON.parse(user);

      let screenshotUrl = null;

      if (screenshot) {
        const fileExt = screenshot.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `donations/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("verification-documents")
          .upload(filePath, screenshot);

        if (uploadError) throw uploadError;

        screenshotUrl = filePath;
      }

      const { error } = await supabase.from("cash_donations").insert([
        {
          user_id: userData.id,
          user_name: userData.name,
          user_email: userData.email,
          amount: parseFloat(formData.amount),
          category: formData.category,
          message: formData.message,
          screenshot_url: screenshotUrl,
          status: "pending",
          payment_method: "bank_transfer",
          payment_gateway: null,
        },
      ]);

      if (error) throw error;

      setFeedback({
        type: "success",
        message: "Donation submitted successfully! We will verify it soon.",
      });

      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (error) {
      setFeedback({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-white text-slate-900 flex flex-col font-poppins overflow-hidden">
      <AuthenticatedNavbar />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Panel */}
        <aside className="w-[480px] bg-slate-50 border-r border-slate-200 p-16 flex flex-col overflow-y-auto no-scrollbar animate-fade-in shrink-0">
          <button
            onClick={() => (step === 1 ? navigate("/donate") : setStep(1))}
            className="flex items-center gap-2 text-slate-400 hover:text-[#124074] transition-all group mb-12"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-[10px] font-black uppercase tracking-widest">
              Back
            </span>
          </button>

          <div className="mb-10">
            <h2 className="text-4xl font-black tracking-tighter text-slate-900 leading-none">
              How it <span className="text-slate-300">Works</span>
            </h2>
          </div>

          <div className="space-y-12">
            <div className="space-y-10">
              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                  <span className="text-base font-black">01</span>
                </div>
                <div className="pt-1">
                  <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">
                    Fill Details
                  </p>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">
                    Enter the amount and select the appropriate category for
                    your donation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                  <span className="text-base font-black">02</span>
                </div>
                <div className="pt-1">
                  <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">
                    Choose Method
                  </p>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">
                    Donate through bank transfer or Safepay sandbox payment
                    gateway.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6 group">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                  <span className="text-base font-black">03</span>
                </div>
                <div className="pt-1">
                  <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">
                    Admin Review
                  </p>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">
                    Bank transfers are reviewed by admin. Gateway payments are
                    verified after payment success.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Panel */}
        <main className="flex-1 relative flex flex-col pt-6 pb-4 px-8 lg:px-12 overflow-hidden bg-slate-50/30">
          <div className="relative">
            <div className="max-w-2xl w-full ml-0 animate-slide-up">
              <h1 className="text-4xl md:text-5xl font-medium tracking-tighter leading-[1.1] text-[#124074] mb-2">
                Cash <br />
                <span className="text-[#124074] font-black">
                  {step === 1 ? "Donation" : "Details"}
                </span>
              </h1>

              {feedback && (
                <div
                  className={`mb-6 p-4 rounded-[1.5rem] border flex items-start gap-3 animate-fade-in ${
                    feedback.type === "success"
                      ? "bg-green-50 border-green-100 text-green-800"
                      : feedback.type === "warning"
                      ? "bg-yellow-50 border-yellow-100 text-yellow-800"
                      : "bg-red-50 border-red-100 text-red-800"
                  }`}
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-1" />
                  <span className="font-bold text-base">
                    {feedback.message}
                  </span>
                </div>
              )}

              <form
                onSubmit={step === 1 ? handleNextStep : handleSubmit}
                className={`space-y-2 ${
                  hasPending ? "opacity-50 pointer-events-none select-none" : ""
                }`}
              >
                {step === 1 ? (
                  <>
                    <div className="space-y-2">
                      <label className="text-lg font-medium text-slate-900 ml-1">
                        Donation Amount (PKR)
                      </label>

                      <div className="relative group">
                        <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#124074] transition-colors" />
                        <input
                          type="number"
                          name="amount"
                          placeholder="Enter amount in PKR"
                          value={formData.amount}
                          onChange={handleChange}
                          required
                          min="1"
                          className="w-full bg-white border border-slate-200 rounded-[1rem] py-3 pl-12 pr-6 text-sm font-light focus:border-[#124074] transition-all outline-none placeholder:text-slate-200"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-900 ml-1">
                        Category
                      </label>

                      <CustomDropdown
                        options={categories.map((cat) => ({
                          value: cat,
                          label: cat,
                        }))}
                        value={formData.category}
                        onChange={(val) =>
                          setFormData((prev) => ({
                            ...prev,
                            category: val,
                          }))
                        }
                        placeholder="Select Donation Category"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-lg font-medium text-slate-900 ml-1">
                        Message
                      </label>

                      <div className="relative group">
                        <textarea
                          name="message"
                          placeholder="Leave a message of support (Optional)..."
                          value={formData.message}
                          onChange={handleChange}
                          rows="4"
                          className="w-full bg-white border border-slate-200 rounded-[1rem] py-2 px-8 text-sm font-light focus:border-[#124074] transition-all outline-none placeholder:text-slate-200 resize-none"
                        />
                      </div>
                    </div>

                    {/* Payment Method Selection */}
                    <div className="space-y-2 pt-2">
                      <label className="text-lg font-medium text-slate-900 ml-1">
                        Payment Method
                      </label>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("bank_transfer")}
                          className={`p-5 rounded-[1.5rem] border text-left transition-all ${
                            paymentMethod === "bank_transfer"
                              ? "border-[#124074] bg-[#124074]/5 shadow-lg"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <p className="text-base font-black text-slate-900">
                            Bank Transfer
                          </p>
                          <p className="text-xs font-medium text-slate-400 mt-1">
                            Transfer manually and upload payment screenshot.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod("safepay")}
                          className={`p-5 rounded-[1.5rem] border text-left transition-all ${
                            paymentMethod === "safepay"
                              ? "border-[#124074] bg-[#124074]/5 shadow-lg"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <p className="text-base font-black text-slate-900">
                            Safepay Gateway
                          </p>
                          <p className="text-xs font-medium text-slate-400 mt-1">
                            Pay online through sandbox payment gateway.
                          </p>
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-start pt-1 !mt-6">
                      <button
                        type="submit"
                        className={`w-max bg-[#124074] text-white rounded-[1.5rem] py-3.5 px-10 text-base font-light uppercase tracking-widest shadow-2xl shadow-blue-900/20 hover:scale-[1.02] hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-3 ${
                          loading ? "opacity-70 pointer-events-none" : ""
                        }`}
                        disabled={loading}
                      >
                        <span>
                          {loading
                            ? "Processing..."
                            : paymentMethod === "bank_transfer"
                            ? "Continue to Bank Transfer"
                            : "Pay with Safepay"}
                        </span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-[#124074]/5 rounded-[2rem] p-8 border border-[#124074]/10 mb-6">
                      <h3 className="text-xl font-black text-slate-900 tracking-tight mb-4">
                        Bank Details
                      </h3>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Bank
                          </span>
                          <span className="text-base font-bold text-[#124074]">
                            Meezan Bank
                          </span>
                        </div>

                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                          <span className="text-black font-black uppercase tracking-widest text-slate-400">
                            Title
                          </span>
                          <span className="text-base font-bold text-[#124074]">
                            Share For Good
                          </span>
                        </div>

                        <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                          <span className="text-black font-black uppercase tracking-widest text-slate-400">
                            Account
                          </span>
                          <span className="text-base font-bold text-[#124074]">
                            01234567890123
                          </span>
                        </div>

                        <div className="flex flex-col gap-1 pt-1">
                          <span className="text-black font-black uppercase tracking-widest text-slate-400">
                            IBAN
                          </span>
                          <span className="text-sm font-bold text-[#124074] break-all">
                            PK12MEZN0001234567890123
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-lg font-medium text-slate-900 ml-1">
                        Upload Payment Screenshot
                      </label>

                      <input
                        type="file"
                        id="screenshot"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];

                          if (file) {
                            setScreenshot(file);
                            setScreenshotName(file.name);
                          }
                        }}
                        required
                        className="hidden"
                      />

                      <label htmlFor="screenshot" className="block cursor-pointer group">
                        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-[1.5rem] p-4 hover:border-[#124074] hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-[#124074]/5 transition-colors">
                              {screenshotName ? (
                                <FileText className="w-6 h-6 text-[#124074]" />
                              ) : (
                                <Upload className="w-6 h-6 text-slate-300 group-hover:text-[#124074]" />
                              )}
                            </div>

                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {screenshotName || "Upload Proof"}
                              </p>
                              <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                                JPG, PNG (Max 10MB)
                              </p>
                            </div>
                          </div>

                          {screenshotName ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500 animate-fade-in" />
                          ) : (
                            <ArrowRight className="w-5 h-5 text-slate-200 group-hover:text-[#124074] group-hover:translate-x-1 transition-all" />
                          )}
                        </div>
                      </label>
                    </div>

                    <div className="flex justify-start pt-2 !mt-4">
                      <button
                        type="submit"
                        className={`w-max bg-[#124074] text-white rounded-[1.5rem] py-3.5 px-10 text-base font-light uppercase tracking-widest shadow-2xl shadow-blue-900/20 hover:scale-[1.02] hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-3 ${
                          loading ? "opacity-70 pointer-events-none" : ""
                        }`}
                        disabled={loading}
                      >
                        {loading ? (
                          <span className="animate-pulse">Processing...</span>
                        ) : (
                          <span>Submit Bank Transfer</span>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default CashDonationForm;