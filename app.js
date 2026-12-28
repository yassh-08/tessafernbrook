(function () {
  const cfg = window.SITE_CONFIG || {};

  // 1. Dynamic Amazon CTA button
  const amazonCta = document.getElementById("amazon-cta");
  if (amazonCta && cfg.amazonBook1Url && cfg.amazonBook1Url.trim() !== "") {
    amazonCta.href = cfg.amazonBook1Url.trim();
    amazonCta.target = "_blank";
    amazonCta.rel = "noopener noreferrer";
    amazonCta.textContent = "Buy on Amazon";
  }

  // 2. Freebie PDF download link
  const downloadPdfLink = document.getElementById("download-pdf-link");
  if (downloadPdfLink && cfg.freebiePdfUrl) {
    downloadPdfLink.href = cfg.freebiePdfUrl;
  }

  // 3. Pageclip email capture form
  const form = document.getElementById("freebie-form");
  const emailInput = document.getElementById("email-input");
  const submitBtn = document.getElementById("submit-btn");
  const statusEl = document.getElementById("form-status");
  const downloadBox = document.getElementById("download-box");

  if (!form || !emailInput || !submitBtn || !statusEl || !downloadBox) {
    return;
  }

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = "form-status" + (type ? " " + type : "");
  }

  function revealDownload() {
    form.hidden = true;
    downloadBox.hidden = false;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const email = emailInput.value.trim();

    if (!isValidEmail(email)) {
      setStatus("Please enter a valid email address.", "error");
      emailInput.focus();
      return;
    }

    const pageclipKey = (cfg.pageclipKey || "").trim();
    const formName = (cfg.pageclipFormName || "").trim();

    if (!pageclipKey) {
      console.info(
        "[Tessa Fernbrook site] pageclipKey is empty in config.js — revealing PDF locally for preview."
      );
      setStatus("Preview mode: revealing your download.", "success");
      revealDownload();
      return;
    }

    const endpoint =
      "https://send.pageclip.co/" +
      encodeURIComponent(pageclipKey) +
      (formName ? "/" + encodeURIComponent(formName) : "");

    const body = new URLSearchParams();
    body.append("email", email);
    body.append("source", "tessafernbrook.me");
    body.append("book", "Pippin & Clover's Glasshouse");

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = "Sending...";
    setStatus("", "");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: body.toString()
      });

      if (!response.ok) {
        throw new Error("Server returned " + response.status);
      }

      setStatus("You're in! Here are your free coloring pages.", "success");
      revealDownload();
    } catch (err) {
      console.error("Pageclip submission error:", err);
      setStatus(
        "Could not save your email right now. Please try again in a moment.",
        "error"
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
})();
