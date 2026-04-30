import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import AuthenticatedNavbar from "../components/AuthenticatedNavbar";
import { supabase } from "../supabaseClient";

function PaymentSuccess() {
  const navigate = useNavigate();
  const { donationId } = useParams();
  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("Verifying your payment. Please wait...");

  useEffect(() => {
    verifyPayment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [donationId]);

  const getTrackerFromUrl = () => {
    return (
      searchParams.get("tracker") ||
      searchParams.get("token") ||
      searchParams.get("tracker_token") ||
      searchParams.get("reference") ||
      searchParams.get("reference_id")
    );
  };

  const getDonationTrackerFromDatabase = async () => {
    const { data, error } = await supabase
      .from("cash_donations")
      .select("gateway_tracker")
      .eq("id", donationId)
      .single();

    if (error) throw error;

    return data?.gateway_tracker;
  };

  const markDonationAsPaid = async (tracker) => {
    const updatePayload = {
      status: "paid",
      payment_method: "safepay",
      payment_gateway: "safepay",
    };

    if (tracker) {
      updatePayload.gateway_tracker = tracker;
    }

    const { error } = await supabase
      .from("cash_donations")
      .update(updatePayload)
      .eq("id", donationId);

    if (error) throw error;
  };

  const verifyPayment = async () => {
    try {
      if (!donationId) {
        throw new Error("Donation ID not found.");
      }

      let tracker = getTrackerFromUrl();

      if (!tracker) {
        tracker = await getDonationTrackerFromDatabase();
      }

      if (!tracker) {
        throw new Error("Payment tracker not found. Please contact admin.");
      }

      const response = await fetch(
        `/api/verify-safepay-payment?tracker=${encodeURIComponent(tracker)}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Payment verification failed.");
      }

      if (result.success) {
        await markDonationAsPaid(tracker);

        setStatus("success");
        setMessage("Payment successful! Your cash donation has been submitted.");
        return;
      }

      setStatus("warning");
      setMessage(
        `Payment was received but could not be fully verified yet. Current status: ${
          result.state || "unknown"
        }. Please contact admin if this remains unchanged.`
      );
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "Something went wrong while verifying payment.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-poppins">
      <AuthenticatedNavbar />

      <div className="max-w-xl mx-auto mt-24 bg-white rounded-[2rem] shadow-xl border border-slate-100 p-10 text-center">
        {status === "verifying" ? (
          <Loader2 className="w-16 h-16 text-[#124074] mx-auto mb-6 animate-spin" />
        ) : status === "success" ? (
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
        ) : (
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
        )}

        <h1 className="text-3xl font-black text-[#124074] mb-4">
          {status === "verifying"
            ? "Verifying Payment"
            : status === "success"
            ? "Payment Successful"
            : "Payment Status"}
        </h1>

        <p className="text-slate-500 font-medium mb-8 leading-relaxed">
          {message}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-[#124074] text-white rounded-[1.5rem] py-3 px-8 text-sm font-bold uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all"
          >
            Go to Dashboard
          </button>

          <button
            onClick={() => navigate("/cash-donation")}
            className="bg-slate-100 text-slate-700 rounded-[1.5rem] py-3 px-8 text-sm font-bold uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all"
          >
            Donate Again
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentSuccess;