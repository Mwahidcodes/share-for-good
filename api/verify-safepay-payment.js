const safepayCore = require("@sfpy/node-core");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed. Use GET request.",
    });
  }

  try {
    const { tracker } = req.query;

    if (!tracker) {
      return res.status(400).json({
        error: "Tracker is required.",
      });
    }

    const SAFEPAY_SECRET_KEY = process.env.SAFEPAY_SECRET_KEY;

    if (!SAFEPAY_SECRET_KEY) {
      return res.status(500).json({
        error: "Safepay secret key is missing in environment variables.",
      });
    }

    const safepay = safepayCore(SAFEPAY_SECRET_KEY, {
      authType: "secret",
      host: "https://sandbox.api.getsafepay.com",
    });

    const response = await safepay.reporter.payments.fetch(tracker);

    const state =
      response?.data?.tracker?.state ||
      response?.tracker?.state;

    return res.status(200).json({
      success: state === "TRACKER_ENDED",
      state,
      response,
    });
  } catch (error) {
    console.error("Safepay verification error:", error);

    return res.status(500).json({
      error:
        error?.message ||
        "Something went wrong while verifying Safepay payment.",
    });
  }
};