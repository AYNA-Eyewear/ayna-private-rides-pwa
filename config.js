/*
  PERSONALIZE THIS FILE BEFORE PUBLISHING.
  Fare values are sample starting settings only. Set prices that you are legally
  permitted to charge and that match your actual vehicle/service costs.
*/
window.PRIVATE_DRIVE_CONFIG = {
  businessName: "AYNA",
  serviceArea: "Chicago, Illinois",
  currency: "USD",
  // Distance fare = baseFare + (perMile * miles) + (perMinute * estimatedMinutes)
  distance: { baseFare: 8, perMile: 2.00, perMinute: 0.28, minimumFare: 20 },
  // Hourly fare = hourlyRate * selected hours
  hourly: { hourlyRate: 45, minimumHours: 2 },
  // Custom stop fee: set your own amount here before publishing.
  // null means booking requests are not accepted until you configure it.
  additionalStopFee: null,
  // Waiting charge: $5 per 10 minutes (charged in 10-minute increments).
  waiting: { feePerBlock: 5, blockMinutes: 10 },
  uberSurgeDiscountPercent: 10,
  // Booking delivery: set a Formspree endpoint (https://formspree.io) to receive
  // reservation requests and receive email notifications. Keep this endpoint public-safe.
  // Until configured, the app opens the customer's email app with a pre-filled request.
  bookingEndpoint: "",
  bookingEmail: "YOUR_BOOKING_EMAIL@example.com",
  payments: {
    zelle: { display: "YOUR ZELLE EMAIL OR PHONE", url: "" },
    venmo: { display: "@YOUR_VENMO_USERNAME", url: "https://venmo.com/u/YOUR_VENMO_USERNAME" },
    cashapp: { display: "$YOUR_CASHTAG", url: "https://cash.app/$YOUR_CASHTAG" }
  }
};