const safepayCore = require("@sfpy/node-core");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed. Use POST request.",
    });
  }

  try {
    const { amount, donationId } = req.body;

    if (!amount || !donationId) {
      return res.status(400).json({
        error: "Amount and donationId are required.",
      });
    }

    const amountNumber = Number(amount);

    if (Number.isNaN(amountNumber) || amountNumber <= 0) {
      return res.status(400).json({
        error: "Invalid donation amount.",
      });
    }

    const SAFEPAY_API_KEY = process.env.SAFEPAY_API_KEY;
    const SAFEPAY_SECRET_KEY = process.env.SAFEPAY_SECRET_KEY;
    const SITE_URL = process.env.SITE_URL || "http://localhost:3000";

    if (!SAFEPAY_API_KEY || !SAFEPAY_SECRET_KEY) {
      return res.status(500).json({
        error: "Safepay API key or secret key is missing in environment variables.",
      });
    }

    const safepay = safepayCore(SAFEPAY_SECRET_KEY, {
      authType: "secret",
      host: "https://sandbox.api.getsafepay.com",
    });

    // Safepay amount lowest denomination me leta hai.
    // Example: PKR 1000 => 100000
    const amountInLowestDenomination = Math.round(amountNumber * 100);

    // 1. Create payment session / tracker
    const sessionResponse = await safepay.payments.session.setup({
      merchant_api_key: SAFEPAY_API_KEY,
      intent: "CYBERSOURCE",
      mode: "payment",
      entry_mode: "raw",
      currency: "PKR",
      amount: amountInLowestDenomination,
      metadata: {
        donation_id: String(donationId),
        project: "Share For Good",
      },
      include_fees: false,
    });

    const tracker =
      sessionResponse?.data?.tracker?.token ||
      sessionResponse?.tracker?.token;

    if (!tracker) {
      return res.status(500).json({
        error: "Safepay tracker was not created.",
        details: sessionResponse,
      });
    }

    // 2. Create authentication token
    const passportResponse = await safepay.auth.passport.create();

    const tbt =
      passportResponse?.data ||
      passportResponse?.token ||
      passportResponse;

    if (!tbt) {
      return res.status(500).json({
        error: "Safepay authentication token was not created.",
        details: passportResponse,
      });
    }

    // 3. Generate hosted checkout URL
    const checkoutURL = safepay.checkouts.payment.create({
      tracker,
      tbt,
      environment: "sandbox",
      source: "hosted",
      redirect_url: `${SITE_URL}/payment-success/${donationId}`,
      cancel_url: `${SITE_URL}/payment-cancel/${donationId}`,
    });

    const url =
      typeof checkoutURL === "string"
        ? checkoutURL
        : checkoutURL?.url || checkoutURL?.data?.url;

    if (!url) {
      return res.status(500).json({
        error: "Safepay checkout URL was not created.",
        details: checkoutURL,
      });
    }

    return res.status(200).json({
      url,
      tracker,
    });
  } catch (error) {
    console.error("Safepay checkout error:", error);

    return res.status(500).json({
      error:
        error?.message ||
        "Something went wrong while creating Safepay checkout.",
    });
  }
};