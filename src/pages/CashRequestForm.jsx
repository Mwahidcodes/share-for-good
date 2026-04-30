import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, DollarSign, FileText, Upload, CheckCircle, AlertCircle, MessageCircle, Landmark, User, CreditCard, Phone, ArrowRight } from "lucide-react";
import AuthenticatedNavbar from "../components/AuthenticatedNavbar";
import { supabase } from "../supabaseClient";
import CustomDropdown from "../components/CustomDropdown";

function CashRequestForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    description: "",
    paymentMethod: "bank",
    bankName: "",
    accountName: "",
    accountNumber: "",
    phoneNumber: "",
  });
  const [proof, setProof] = useState(null);
  const [proofName, setProofName] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = React.useState(null);
  const [hasPending, setHasPending] = React.useState(false);

  React.useEffect(() => {
    checkExistingPending();
  }, []);

  const checkExistingPending = async () => {
    try {
      const user = localStorage.getItem("currentUser");
      if (!user) {
        navigate("/");
        return;
      }
      const userData = JSON.parse(user);

      if (!userData.is_verified) {
        navigate("/dashboard");
        return;
      }

      const { data, error } = await supabase
        .from("cash_requests")
        .select("id")
        .eq("user_id", userData.id)
        .eq("status", "pending")
        .limit(1);

      if (data && data.length > 0) {
        setHasPending(true);
        setFeedback({ type: "warning", message: "Your request is already in pending." });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const categories = ["Medical Assistance", "Education Fees", "Utility Bills", "Marriage", "Debt Relief", "Other"];

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Validation for Phone Number (only numbers, max 11)
    if (name === "phoneNumber") {
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length > 11) return;
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    // Validation for Account Number (only numbers, max 14)
    if (name === "accountNumber") {
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length > 14) return;
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    // Validation for Bank Name (no numbers)
    if (name === "bankName") {
      const cleaned = value.replace(/[0-9]/g, "");
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    // Validation for Account Title (no numbers)
    if (name === "accountName") {
      const cleaned = value.replace(/[0-9]/g, "");
      setFormData((prev) => ({ ...prev, [name]: cleaned }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProof(file);
      setProofName(file.name);
    }
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.category || !formData.description) {
      setFeedback({ type: "error", message: "Please fill all required fields." });
      return;
    }
    setFeedback(null);
    setStep(2);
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

      if (!userData.is_verified) {
        throw new Error("Your account must be verified to request cash assistance.");
      }

      // Final validation checks
      if (formData.paymentMethod === "mobile") {
        if (!formData.phoneNumber.startsWith("03")) {
          throw new Error("Phone number must start with 03.");
        }
        if (formData.phoneNumber.length !== 11) {
          throw new Error("Phone number must be exactly 11 digits.");
        }
      } else {
        if (formData.accountNumber.length !== 14) {
          throw new Error("Account number must be exactly 14 digits.");
        }
      }

      let proofUrl = null;
      if (proof) {
        const fileExt = proof.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `requests/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("verification-documents")
          .upload(filePath, proof);

        if (uploadError) throw uploadError;
        proofUrl = filePath;
      }

      const { error } = await supabase.from("cash_requests").insert([
        {
          user_id: userData.id,
          user_name: userData.name,
          user_email: userData.email,
          amount: parseFloat(formData.amount),
          category: formData.category,
          description: formData.paymentMethod === "bank" 
            ? `${formData.description}\n\n[BANK DETAILS]\nMethod: bank\nBank: ${formData.bankName}\nAccount Name: ${formData.accountName}\nAccount Number: ${formData.accountNumber}`
            : `${formData.description}\n\n[PAYMENT DETAILS]\nMethod: EasyPaisa\nPhone Number: ${formData.phoneNumber}`,
          proof_url: proofUrl,
          status: "pending",
        },
      ]);

      if (error) throw error;

      setFeedback({ type: "success", message: "Request submitted successfully! Admin will verify your details." });
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (error) {
      setFeedback({ type: "error", message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: "Need", desc: "Define your requirements" },
    { title: "Payout", desc: "Where to send funds" },
  ];

  return (
    <div className="h-screen bg-white text-slate-900 flex flex-col font-poppins overflow-hidden">
      <AuthenticatedNavbar />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Panel: Stepper Sidebar */}
        <aside className="w-[480px] bg-slate-50 border-r border-slate-200 p-16 flex flex-col overflow-y-auto no-scrollbar animate-fade-in shrink-0">
          <button
            onClick={() => step === 1 ? navigate("/donate") : setStep(1)}
            className="flex items-center gap-2 text-slate-400 hover:text-[#124074] transition-all group mb-12"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-[10px] font-black uppercase tracking-widest">Back</span>
          </button>

          <div className="mb-10">
            <h2 className="text-4xl font-black tracking-tighter text-slate-900 leading-none">How it <span className="text-slate-300">Works</span></h2>
          </div>

          <div className="space-y-10">
            <div>
              <div className="space-y-10">
                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                    <span className="text-base font-black">01</span>
                  </div>
                  <div className="pt-1">
                    <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">State Need</p>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">Specify the amount you need and provide a valid reason.</p>
                  </div>
                </div>

                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                    <span className="text-base font-black">02</span>
                  </div>
                  <div className="pt-1">
                    <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Verification</p>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">Upload evidence (optional for verified members) for your request.</p>
                  </div>
                </div>

                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                    <span className="text-base font-black">03</span>
                  </div>
                  <div className="pt-1">
                    <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Admin Review</p>
                    <p className="text-sm text-slate-400 font-medium leading-relaxed">Upload your photo and wait for admin review and approval.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Panel: Form Area */}
        <main className="flex-1 relative flex flex-col pt-6 pb-4 px-8 lg:px-12 overflow-hidden bg-slate-50/30">
          <div className="relative">

            <div className="max-w-2xl w-full ml-0 animate-slide-up">
              <h1 className="text-4xl md:text-5xl font-medium tracking-tighter leading-[1.1] text-[#124074] mb-5">
                Cash <br />
                <span className="text-[#124074] font-black">Request</span>
              </h1>

              {feedback && (
                <div className={`mb-6 p-4 rounded-[1.5rem] border flex items-start gap-3 animate-fade-in ${feedback.type === "success" ? "bg-green-50 border-green-100 text-green-800" :
                  feedback.type === "warning" ? "bg-yellow-50 border-yellow-100 text-yellow-800" :
                    "bg-red-50 border-red-100 text-red-800"
                  }`}>
                  <AlertCircle className="w-5 h-5 shrink-0 mt-1" />
                  <span className="font-bold text-base">{feedback.message}</span>
                </div>
              )}

              <form onSubmit={step === 1 ? handleNextStep : handleSubmit} className={`space-y-2 ${hasPending ? 'opacity-50 pointer-events-none select-none' : ''}`}>
                {step === 1 ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-lg font-medium text-slate-900 ml-1">Amount (PKR)</label>
                        <div className="relative group">
                          <DollarSign className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-[#124074] transition-colors" />
                          <input
                            type="number"
                            name="amount"
                            placeholder="Amount"
                            value={formData.amount}
                            onChange={handleChange}
                            required
                            className="w-full bg-white border border-slate-200 rounded-[1rem] py-2.5 pl-12 pr-6 text-sm font-light focus:border-[#124074] transition-all outline-none"
                            min="1"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-lg font-medium text-slate-900 ml-1">Category</label>
                        <CustomDropdown
                          options={categories.map(cat => ({ value: cat, label: cat }))}
                          value={formData.category}
                          onChange={(val) => setFormData(prev => ({ ...prev, category: val }))}
                          placeholder="Category"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-lg font-medium text-slate-900 ml-1">Message</label>
                      <textarea
                        name="description"
                        placeholder="Why do you need this help? Be brief but specific."
                        value={formData.description}
                        onChange={handleChange}
                        rows="4"
                        required
                        className="w-full bg-white border border-slate-200 rounded-[1rem] py-2.5 px-8 text-sm font-light focus:border-[#124074] transition-all outline-none resize-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-lg font-medium text-slate-900 ml-1">Evidence / Proof</label>
                      <input
                        type="file"
                        id="proof"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <label htmlFor="proof" className="block cursor-pointer group">
                        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-[1.2rem] p-3 hover:border-[#124074] hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-[#124074]/5 transition-colors">
                              {proofName ? (
                                <FileText className="w-5 h-5 text-[#124074]" />
                              ) : (
                                <Upload className="w-5 h-5 text-slate-300 group-hover:text-[#124074]" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{proofName || "Upload Proof Document (Optional)"}</p>
                            </div>
                          </div>
                          {proofName ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500 animate-fade-in" />
                          ) : (
                            <ArrowRight className="w-5 h-5 text-slate-200 group-hover:text-[#124074] group-hover:translate-x-1 transition-all" />
                          )}
                        </div>
                      </label>
                    </div>

                    <div className="flex justify-start pt-2 !mt-6">
                      <button
                        type="submit"
                        className="w-max bg-[#124074] text-white rounded-[1.5rem] py-3.5 px-10 text-base font-light uppercase tracking-widest shadow-2xl shadow-blue-900/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                      >
                        <span>Next Step</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex gap-4 mb-6">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, paymentMethod: "bank" }))}
                        className={`flex-1 p-4 rounded-2xl border-2 transition-all text-center ${formData.paymentMethod === "bank" ? "border-[#124074] bg-[#124074]/5" : "border-slate-100 hover:border-slate-200"}`}
                      >
                        <Landmark className={`w-6 h-6 mx-auto mb-2 ${formData.paymentMethod === "bank" ? "text-[#124074]" : "text-slate-300"}`} />
                        <span className="text-xs font-black uppercase tracking-widest">Bank</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, paymentMethod: "mobile" }))}
                        className={`flex-1 p-4 rounded-2xl border-2 transition-all text-center ${formData.paymentMethod === "mobile" ? "border-[#124074] bg-[#124074]/5" : "border-slate-100 hover:border-slate-200"}`}
                      >
                        <Phone className={`w-6 h-6 mx-auto mb-2 ${formData.paymentMethod === "mobile" ? "text-[#124074]" : "text-slate-300"}`} />
                        <span className="text-xs font-black uppercase tracking-widest">Mobile</span>
                      </button>
                    </div>

                    {formData.paymentMethod === "bank" ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-lg font-medium text-slate-900 ml-1">Bank Name</label>
                          <input type="text" name="bankName" value={formData.bankName} onChange={handleChange} required className="w-full bg-white border border-slate-200 rounded-[1.5rem] py-4 px-8 text-lg font-light focus:border-[#124074] outline-none" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-lg font-medium text-slate-900 ml-1">Account Title</label>
                            <input type="text" name="accountName" value={formData.accountName} onChange={handleChange} required className="w-full bg-white border border-slate-200 rounded-[1.5rem] py-4 px-8 text-lg font-light focus:border-[#124074] outline-none" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-lg font-medium text-slate-900 ml-1">Account No.</label>
                            <input type="text" name="accountNumber" value={formData.accountNumber} onChange={handleChange} required className="w-full bg-white border border-slate-200 rounded-[1.5rem] py-4 px-8 text-lg font-light focus:border-[#124074] outline-none" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-lg font-medium text-slate-900 ml-1">Phone Number</label>
                        <input type="text" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required className="w-full bg-white border border-slate-200 rounded-[1.5rem] py-4 px-8 text-lg font-light focus:border-[#124074] outline-none" />
                      </div>
                    )}

                    <div className="flex justify-start pt-4 !mt-6">
                      <button
                        type="submit"
                        className={`w-max bg-[#124074] text-white rounded-[1.5rem] py-3.5 px-10 text-base font-light uppercase tracking-widest shadow-2xl shadow-blue-900/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-3 ${loading ? 'opacity-70 pointer-events-none' : ''}`}
                        disabled={loading}
                      >
                        {loading ? <span className="animate-pulse">Submitting...</span> : <span>Submit Request</span>}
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

export default CashRequestForm;
