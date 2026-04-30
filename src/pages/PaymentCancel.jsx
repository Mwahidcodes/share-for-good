import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import AuthenticatedNavbar from "../components/AuthenticatedNavbar";
import { supabase } from "../supabaseClient";

function PaymentCancel() {
  const navigate = useNavigate();
  const { donationId } = useParams();

  const [message, setMessage] = useState(
    "Your Safepay payment was cancelled. No payment has been completed."
  );

  useEffect(() => {
    markDonationAsCancelled();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donationId]);

  const markDonationAsCancelled = async () => {
    try {
      if (!donationId) return;

      const { error } = await supabase
        .from("cash_donations")
        .update({
          status: "cancelled",
          payment_method: "safepay",
          payment_gateway: "safepay",
        })
        .eq("id", donationId);

      if (error) throw error;
    } catch (error) {
      setMessage(
        "Payment was cancelled, but we could not update the donation status. Please contact admin."
      );
      console.error("Cancel payment update error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-poppins">
      <AuthenticatedNavbar />

      <div className="max-w-xl mx-auto mt-24 bg-white rounded-[2rem] shadow-xl border border-slate-100 p-10 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />

        <h1 className="text-3xl font-black text-[#124074] mb-4">
          Payment Cancelled
        </h1>

        <p className="text-slate-500 font-medium mb-8 leading-relaxed">
          {message}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate("/cash-donation")}
            className="bg-[#124074] text-white rounded-[1.5rem] py-3 px-8 text-sm font-bold uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all"
          >
            Try Again
          </button>

          <button
            onClick={() => navigate("/dashboard")}
            className="bg-slate-100 text-slate-700 rounded-[1.5rem] py-3 px-8 text-sm font-bold uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentCancel;