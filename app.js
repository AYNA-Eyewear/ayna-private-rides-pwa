(() => {
  const cfg = window.PRIVATE_DRIVE_CONFIG;
  const $ = id => document.getElementById(id);
  let mode = "distance";
  const money = n => new Intl.NumberFormat("en-US", {style:"currency", currency:cfg.currency || "USD"}).format(n);
  const round = n => Math.round(n * 100) / 100;

  $("year").textContent = new Date().getFullYear();
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  $("date").min = localDate;
  $("date").value = localDate;

  function setMode(next) {
    mode = next;
    document.querySelectorAll(".mode").forEach(button => {
      const active = button.dataset.mode === mode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });
    $("distance-fields").classList.toggle("hidden", mode !== "distance");
    $("hourly-fields").classList.toggle("hidden", mode !== "hourly");
    updateEstimate();
  }
  document.querySelectorAll(".mode").forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));

  function calculate() {
    let regular;
    if (mode === "distance") {
      const miles = Math.max(0, Number($("miles").value) || 0);
      const mins = Math.max(0, Number($("minutes").value) || 0);
      const c = cfg.distance;
      const base = Number(c.baseFare) || 0;
      const distanceCost = (Number(c.perMile) || 0) * miles;
      const timeCost = (Number(c.perMinute) || 0) * mins;
      const subtotal = base + distanceCost + timeCost;
      const total = Math.max(Number(c.minimumFare) || 0, subtotal);
      regular = {total, note:"Distance-based estimate · USD", breakdown:`Base fare ${money(base)}<br>Distance ${money(distanceCost)}<br>Time ${money(timeCost)}${total > subtotal ? "<br>Minimum fare applied" : ""}`};
    } else {
      const hours = Math.max(Number(cfg.hourly.minimumHours) || 1, Number($("hours").value) || 1);
      const rate = Number(cfg.hourly.hourlyRate) || 0;
      regular = {total:hours * rate, note:`${hours} hours × ${money(rate)}/hour`, breakdown:`Hourly rate ${money(rate)}<br>Reserved time ${hours} hours<br>Minimum ${cfg.hourly.minimumHours || 1} hours`};
    }
    const uberFare = Number($("uber-fare").value) || 0;
    if ($("uber-surge").checked && uberFare > 0) {
      const percent = Number(cfg.uberSurgeDiscountPercent) || 10;
      const discounted = round(uberFare * (1 - percent / 100));
      return {total:discounted, note:`${percent}% below the Uber surge fare entered · pending approval`, breakdown:`Uber fare entered ${money(uberFare)}<br>AYNA discount ${percent}%<br>Regular AYNA estimate ${money(regular.total)}`};
    }
    return regular;
  }
  function updateEstimate() {
    const quote = calculate();
    $("estimate").textContent = money(quote.total);
    $("estimate-note").textContent = quote.note;
    $("breakdown").innerHTML = quote.breakdown;
  }
  ["miles", "minutes", "hours", "uber-fare"].forEach(id => $(id).addEventListener("input", updateEstimate));
  $("uber-surge").addEventListener("change", updateEstimate);
  updateEstimate();

  const payments = cfg.payments || {};
  [["zelle", "Zelle"], ["venmo", "Venmo"], ["cashapp", "Cash App"]].forEach(([key, label]) => {
    const item = payments[key] || {};
    const link = $(key + "-link");
    $(key + "-label").textContent = item.display || "Add payment details in config.js";
    if (item.url) link.href = item.url;
    else link.addEventListener("click", event => { event.preventDefault(); alert(`${label} payment details have not been configured yet.`); });
  });

  $("booking-form").addEventListener("submit", async event => {
    event.preventDefault();
    const status = $("form-status");
    const quote = calculate();
    const date = $("date").value;
    const start = new Date(`${date}T${$("time").value}`);
    const end = new Date(`${date}T${$("end-time").value}`);
    if (!Number.isFinite(start.getTime()) || start <= new Date()) { status.textContent = "Please choose a future reservation start time."; return; }
    if (!Number.isFinite(end.getTime()) || end <= start) { status.textContent = "End time must be later than start time. For overnight reservations, contact AYNA for a custom quote."; return; }

    const hasUberDiscount = $("uber-surge").checked && Number($("uber-fare").value) > 0;
    const data = {
      brand: "AYNA",
      bookingStatus: "REQUESTED — NOT CONFIRMED",
      bookingType: mode === "distance" ? "Distance ride" : "Hourly booking",
      tripType: $("trip-type").value,
      customerName: $("rider-name").value.trim(),
      customerEmail: $("email").value.trim(),
      pickup: $("pickup").value.trim(),
      destination: $("destination").value.trim(),
      reservationDate: date,
      reservationStartTime: $("time").value,
      reservationEndTime: $("end-time").value,
      reservationWindow: `${date}, ${$("time").value}–${$("end-time").value}`,
      passengers: $("passengers").value,
      estimatedMiles: mode === "distance" ? $("miles").value : "",
      estimatedMinutes: mode === "distance" ? $("minutes").value : "",
      hourlySelection: mode === "hourly" ? $("hours").value : "",
      uberDisplayedFare: $("uber-fare").value || "Not provided",
      uberSurgeDiscountApplied: hasUberDiscount,
      discountPercent: hasUberDiscount ? (Number(cfg.uberSurgeDiscountPercent) || 10) : 0,
      estimatedAYNAFare: money(quote.total),
      additionalNotes: $("notes").value.trim()
    };
    const subject = encodeURIComponent(`AYNA reservation request — ${data.customerName}`);
    const body = encodeURIComponent(Object.entries(data).map(([key, value]) => `${key}: ${value}`).join("\n") + "\n\nThis is a request only. AYNA must approve availability and final fare.");

    if (cfg.bookingEndpoint) {
      const button = event.submitter || $("booking-form").querySelector("button[type=submit]");
      button.disabled = true;
      button.textContent = "Sending request…";
      try {
        const response = await fetch(cfg.bookingEndpoint, {
          method: "POST",
          headers: {"Content-Type":"application/json", "Accept":"application/json"},
          body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error("Booking request failed");
        status.textContent = "Request sent. AYNA must approve your reservation window and final fare before it is confirmed.";
        $("booking-form").reset();
        $("date").value = localDate;
        updateEstimate();
      } catch (error) {
        status.textContent = "Online submission failed. Opening your email app as a fallback.";
        if (cfg.bookingEmail && !cfg.bookingEmail.includes("YOUR_")) window.location.href = `mailto:${cfg.bookingEmail}?subject=${subject}&body=${body}`;
      } finally {
        button.disabled = false;
        button.innerHTML = 'Request this ride <span>↗</span>';
      }
    } else if (cfg.bookingEmail && !cfg.bookingEmail.includes("YOUR_")) {
      status.textContent = "Opening your email app. Your reservation is not confirmed until AYNA approves it.";
      window.location.href = `mailto:${cfg.bookingEmail}?subject=${subject}&body=${body}`;
    } else {
      status.textContent = "Booking notifications are not configured yet. AYNA owner must add a booking email or Formspree endpoint in config.js.";
    }
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
  }
})();
