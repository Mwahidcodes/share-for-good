import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Package, FileText, CheckCircle, AlertCircle, Info, ArrowRight, MapPin, MessageCircle } from "lucide-react";
import AuthenticatedNavbar from "../components/AuthenticatedNavbar";
import { supabase } from "../supabaseClient";

function ProductRequestForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reason, setReason] = useState("");
  const [address, setAddress] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [hasPending, setHasPending] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const isLoggedIn = !!currentUser;

  // Get productId from query params
  const searchParams = new URLSearchParams(location.search);
  const productId = searchParams.get("productId");

  useEffect(() => {
    const user = localStorage.getItem("currentUser");
    if (user) setCurrentUser(JSON.parse(user));
  }, []);

  useEffect(() => {
    if (!productId) {
      navigate("/browse");
      return;
    }
    loadProductData();
    checkExistingPending();
  }, [productId]);

  const loadProductData = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("product_donations")
        .select("*")
        .eq("id", productId)
        .single();

      if (error) throw error;
      setProduct(data);
    } catch (err) {
      console.error("Error loading product:", err);
      setFeedback({ type: "error", message: "Failed to load product details." });
    } finally {
      setLoading(false);
    }
  };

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
        .from("product_requests")
        .select("id")
        .eq("user_id", userData.id)
        .eq("status", "pending")
        .limit(1);

      if (data && data.length > 0) {
        setHasPending(true);
        setFeedback({ type: "warning", message: "You already have a pending product request. Please wait for its approval." });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || hasPending) return;

    if (!reason.trim() || !address.trim()) {
      setFeedback({ type: "error", message: "Please provide both a reason and your delivery address." });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const user = localStorage.getItem("currentUser");
      if (!user) throw new Error("Please login first.");
      const userData = JSON.parse(user);

      if (!userData.is_verified) {
        throw new Error("Your account must be verified to request products.");
      }

      const { error } = await supabase.from("product_requests").insert([
        {
          user_id: userData.id,
          user_name: userData.name,
          user_email: userData.email,
          product_donation_id: product.id,
          product_name: product.product_name,
          product_category: product.category,
          reason: `${reason.trim()} [DELIVERY ADDRESS] ${address.trim()}`,
          status: "pending",
        },
      ]);

      if (error) throw error;

      setFeedback({ type: "success", message: "Your request has been submitted successfully! Admin will review it shortly." });
      setTimeout(() => navigate("/dashboard"), 2000);
    } catch (error) {
      setFeedback({ type: "error", message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-white flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#124074]"></div>
        <p className="mt-4 text-slate-400 font-medium tracking-widest uppercase text-xs">Loading Request Form...</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white text-slate-900 flex flex-col font-poppins overflow-hidden">
      <AuthenticatedNavbar />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Panel: How it Works Sidebar */}
        <aside className="w-[480px] bg-slate-50 border-r border-slate-200 p-16 flex flex-col overflow-y-auto animate-fade-in shrink-0">
          <button
            onClick={() => navigate("/browse")}
            className="flex items-center gap-2 text-slate-400 hover:text-[#124074] transition-all group mb-12"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
            <span className="text-[10px] font-black uppercase tracking-widest">Back</span>
          </button>

          <div className="mb-10">
            <h2 className="text-4xl font-black tracking-tighter text-slate-900 leading-none">How it <span className="text-slate-300">Works</span></h2>
          </div>

          <div className="space-y-10">
            <div className="flex items-start gap-6 group">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                <span className="text-base font-black">01</span>
              </div>
              <div className="pt-1">
                <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Select Item</p>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">Browse the marketplace and select the product you truly need.</p>
              </div>
            </div>

            <div className="flex items-start gap-6 group">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                <span className="text-base font-black">02</span>
              </div>
              <div className="pt-1">
                <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Valid Reason</p>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">Provide a clear reason and delivery address for the admin to review.</p>
              </div>
            </div>

            <div className="flex items-start gap-6 group">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:bg-[#124074] group-hover:text-white transition-all">
                <span className="text-base font-black">03</span>
              </div>
              <div className="pt-1">
                <p className="text-lg font-black uppercase tracking-widest text-slate-900 mb-2">Get Verified</p>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">Wait for admin review and approval.</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Panel: Form Area */}
        <main className="flex-1 relative flex flex-col pt-10 pb-4 px-8 lg:px-12 overflow-y-auto bg-slate-50/30">
          <div className="max-w-5xl w-full animate-slide-up">
            <h1 className="text-4xl md:text-5xl font-light tracking-tighter leading-[1.1] text-[#124074] mb-6 animate-slide-up">
              Product <br />
              <span className="text-[#124074] font-black">Request</span>
            </h1>

            {feedback && (
              <div className={`max-w-2xl mb-4 p-4 rounded-[1rem] border flex items-start gap-4 animate-fade-in ${feedback.type === "success" ? "bg-emerald-50 border-emerald-100 text-emerald-800" :
                  feedback.type === "warning" ? "bg-amber-50 border-amber-100 text-amber-800" :
                    "bg-rose-50 border-rose-100 text-rose-800"
                }`}>
                {feedback.type === "success" ? <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />}
                <span className="font-bold text-sm leading-relaxed">{feedback.message}</span>
              </div>
            )}

            <div className="max-w-2xl">
              <form onSubmit={handleSubmit} className="space-y-4 animate-slide-up">
                <div className="space-y-2">
                  <label className="text-lg font-medium text-slate-900 ml-1">Reason for Request</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder=""
                    rows="3"
                    className="w-full bg-white border border-slate-200 rounded-[1rem] p-4 text-sm font-light focus:border-[#124074] transition-all outline-none resize-none shadow-sm"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-lg font-medium text-slate-900 ml-1">Enter your full address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your full street address, city, and nearest landmark"
                    rows="3"
                    className="w-full bg-white border border-slate-200 rounded-[1rem] p-4 text-sm font-light focus:border-[#124074] transition-all outline-none resize-none shadow-sm"
                    required
                  />
                </div>

                {!isLoggedIn && (
                  <div className="p-4 bg-yellow-50 rounded-[1rem] border border-yellow-100">
                    <p className="text-sm text-yellow-800 font-medium">Please login to submit your request.</p>
                  </div>
                )}

                <div className="flex justify-start">
                  <button
                    type="submit"
                    disabled={submitting || !isLoggedIn}
                    className={`py-3 px-12 bg-[#124074] text-white rounded-full font-light uppercase tracking-[0.2em] text-base shadow-xl shadow-[#124074]/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 ${
                      (submitting || !isLoggedIn) ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {submitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Processing...</span>
                      </>
                    ) : (
                      "Submit Request"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default ProductRequestForm;
