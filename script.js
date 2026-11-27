/**
 * Coffee Feedback & Product Validation Survey
 * Dynamic Form Handler & Google Sheets API Sync
 */

// ============================================================================
// 1. CONFIGURATION
// Replace the URL below with your Google Apps Script Web App URL after setup.
// Follow the instructions in "google_sheets_setup_guide.md".
// ============================================================================
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz96x_Nyz6m3BeYQK5jY1c8lA8DDivs8uebuBqlO3BO_Z80Mg0mPQnbCN2_sOs1jhiI/exec";

document.addEventListener("DOMContentLoaded", () => {
  // --- DOM Elements ---
  const form = document.getElementById("coffeeSurveyForm");
  const steps = document.querySelectorAll(".form-step");
  const progressBar = document.getElementById("progressBar");
  const progressPercent = document.getElementById("progressPercent");
  const stepIndicator = document.getElementById("stepIndicator");

  const submitBtn = document.getElementById("submitBtn");
  const btnText = submitBtn.querySelector(".btn-text");
  const spinner = submitBtn.querySelector(".spinner");

  let currentStep = 1;
  const totalSteps = steps.length;

  const stepTitles = {
    1: "Step 1 of 4: Taste & Experience",
    2: "Step 2 of 4: Buying & Pricing Intent",
    3: "Step 3 of 4: Flavours & Packaging Ideas",
    4: "Step 4 of 4: Early Access & Founder Notes"
  };

  // ============================================================================
  // 2. STEP NAVIGATION & PROGRESS BAR
  // ============================================================================
  function showStep(stepNumber) {
    steps.forEach((step) => {
      const stepIdx = parseInt(step.getAttribute("data-step"), 10);
      step.classList.toggle("active", stepIdx === stepNumber);
    });

    currentStep = stepNumber;
    const percent = Math.round((stepNumber / totalSteps) * 100);
    progressBar.style.width = `${percent}%`;
    progressPercent.textContent = `${percent}%`;
    stepIndicator.textContent = stepTitles[stepNumber] || `Step ${stepNumber} of ${totalSteps}`;

    // Smooth scroll to top of form
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Next step buttons
  document.querySelectorAll(".next-step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextStep = parseInt(btn.getAttribute("data-next"), 10);
      if (validateStep(currentStep)) {
        showStep(nextStep);
      }
    });
  });

  // Previous step buttons
  document.querySelectorAll(".prev-step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prevStep = parseInt(btn.getAttribute("data-prev"), 10);
      showStep(prevStep);
    });
  });

  // Simple validation for required fields on current step
  function validateStep(stepNum) {
    const activeSection = document.querySelector(`.form-step[data-step="${stepNum}"]`);
    const requiredInputs = activeSection.querySelectorAll("[required]");
    let valid = true;

    requiredInputs.forEach((input) => {
      if (input.type === "radio") {
        const name = input.name;
        const checked = activeSection.querySelector(`input[name="${name}"]:checked`);
        const cardGroup = input.closest(".question-card");
        if (!checked) {
          valid = false;
          highlightError(cardGroup);
        } else {
          removeHighlight(cardGroup);
        }
      } else if (!input.value.trim()) {
        valid = false;
        highlightError(input.closest(".question-card") || input);
      } else {
        removeHighlight(input.closest(".question-card") || input);
      }
    });

    return valid;
  }

  function highlightError(element) {
    if (!element) return;
    element.style.borderColor = "#c62828";
    element.style.boxShadow = "0 0 0 3px rgba(198, 40, 40, 0.15)";
    element.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function removeHighlight(element) {
    if (!element) return;
    element.style.borderColor = "";
    element.style.boxShadow = "";
  }

  // ============================================================================
  // 3. CONDITIONAL LOGIC (SMART SHOW / HIDE)
  // ============================================================================

  // Question 2: Would you consider buying?
  const wouldBuyRadios = document.querySelectorAll('input[name="would_buy"]');
  const buyYesBox = document.getElementById("buyYesCondition");
  const buyNoBox = document.getElementById("buyNoCondition");

  wouldBuyRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.value === "Yes") {
        buyYesBox.style.display = "block";
        buyNoBox.style.display = "none";
      } else if (e.target.value === "No") {
        buyYesBox.style.display = "none";
        buyNoBox.style.display = "block";
      } else {
        buyYesBox.style.display = "none";
        buyNoBox.style.display = "none";
      }
    });
  });

  // Question 7: Would you like to have this coffee while travelling? (Conditional logic like Q5)
  const travelRadios = document.querySelectorAll('input[name="travel_interest"]');
  const travelYesBox = document.getElementById("travelYesCondition");
  const travelNoBox = document.getElementById("travelNoCondition");
  const travelMaybeBox = document.getElementById("travelMaybeCondition");

  travelRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.value === "Yes") {
        travelYesBox.style.display = "block";
        travelNoBox.style.display = "none";
        travelMaybeBox.style.display = "none";
      } else if (e.target.value === "No") {
        travelYesBox.style.display = "none";
        travelNoBox.style.display = "block";
        travelMaybeBox.style.display = "none";
      } else if (e.target.value === "Maybe") {
        travelYesBox.style.display = "none";
        travelNoBox.style.display = "none";
        travelMaybeBox.style.display = "block";
      } else {
        travelYesBox.style.display = "none";
        travelNoBox.style.display = "none";
        travelMaybeBox.style.display = "none";
      }
    });
  });

  // Question 10: First 100 Early Packaging Access
  const first100Radios = document.querySelectorAll('input[name="first_100_access"]');
  const first100YesBox = document.getElementById("first100Yes");
  const first100NoBox = document.getElementById("first100No");

  first100Radios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.value === "Yes") {
        first100YesBox.style.display = "block";
        first100NoBox.style.display = "none";
      } else if (e.target.value === "No") {
        first100YesBox.style.display = "none";
        first100NoBox.style.display = "block";
      }
    });
  });

  // Question 11: Investor Interest
  const investorRadios = document.querySelectorAll('input[name="investor_interest"]');
  const investorYesBox = document.getElementById("investorYes");
  const investorNoBox = document.getElementById("investorNo");

  investorRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.value === "Yes") {
        investorYesBox.style.display = "block";
        investorNoBox.style.display = "none";
      } else if (e.target.value === "No") {
        investorYesBox.style.display = "none";
        investorNoBox.style.display = "block";
      }
    });
  });

  // ============================================================================
  // 4. MICRO-INTERACTIONS (RATINGS & PRICE TAGS)
  // ============================================================================

  // Clear error highlight on selecting any radio option
  document.querySelectorAll('input[type="radio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      removeHighlight(radio.closest(".question-card"));
    });
  });

  // Question 5: 1 to 10 Scale Badge
  const ratingPills = document.querySelectorAll('input[name="rating_1_to_10"]');
  const selectedRatingBadge = document.getElementById("selectedRatingBadge");
  const ratingValueText = document.getElementById("ratingValueText");

  ratingPills.forEach((pill) => {
    pill.addEventListener("change", (e) => {
      selectedRatingBadge.style.display = "inline-block";
      ratingValueText.textContent = e.target.value;
      removeHighlight(pill.closest(".question-card"));
    });
  });

  // Question 4: Quick price suggestion tags
  const priceInput = document.getElementById("q4");
  document.querySelectorAll("#priceTagSuggestions .tag-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      priceInput.value = chip.getAttribute("data-val");
      priceInput.focus();
    });
  });

  // ============================================================================
  // 5. DATA COLLECTION & GOOGLE SHEETS SUBMISSION
  // ============================================================================
  function collectFormData() {
    const formData = new FormData(form);

    // Multi-select tags joined with commas
    const flavourTags = Array.from(document.querySelectorAll('input[name="flavour_tags"]:checked'))
      .map((cb) => cb.value)
      .join(", ");

    const packagingProducts = Array.from(document.querySelectorAll('input[name="packaging_other_products"]:checked'))
      .map((cb) => cb.value)
      .join(", ");

    // Prepare JSON payload matching Google Sheet columns
    return {
      timestamp: new Date().toLocaleString(),
      liked_coffee: formData.get("liked_coffee") || "",
      first_impression: formData.get("first_impression") || "",
      rating_1_to_10: formData.get("rating_1_to_10") || "",
      delivers_promise: formData.get("delivers_promise") || "",
      would_buy: formData.get("would_buy") || "",
      buy_yes_reason: formData.get("buy_yes_reason") || "",
      buy_no_reason: formData.get("buy_no_reason") || "",
      ideal_price: formData.get("ideal_price") || "",
      travel_interest: formData.get("travel_interest") || "",
      travel_reason: formData.get("travel_yes_reason") || formData.get("travel_no_reason") || formData.get("travel_maybe_reason") || "",
      travel_yes_reason: formData.get("travel_yes_reason") || "",
      travel_no_reason: formData.get("travel_no_reason") || "",
      flavour_tags: flavourTags,
      custom_flavour_ideas: formData.get("custom_flavour_ideas") || "",
      unique_feature: formData.get("unique_feature") || "",
      packaging_other_products: packagingProducts,
      packaging_other_ideas: formData.get("packaging_other_ideas") || "",
      first_100_access: formData.get("first_100_access") || "",
      first_100_contact: formData.get("first_100_contact") || "",
      first_100_convince_reason: formData.get("first_100_convince_reason") || "",
      investor_interest: formData.get("investor_interest") || "",
      investor_contact: formData.get("investor_contact") || "",
      investor_feedback: formData.get("investor_feedback") || "",
      founder_feedback: formData.get("founder_feedback") || "",
      respondent_name: formData.get("respondent_name") || "Anonymous"
    };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!validateStep(currentStep)) {
      return;
    }

    const payload = collectFormData();

    // Save locally as immediate backup
    try {
      const localBackups = JSON.parse(localStorage.getItem("coffee_survey_responses") || "[]");
      localBackups.push(payload);
      localStorage.setItem("coffee_survey_responses", JSON.stringify(localBackups));
    } catch (err) {
      console.warn("Could not save to localStorage", err);
    }

    // Check if Google Apps Script URL is configured
    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes("YOUR_GOOGLE_APPS_SCRIPT_URL_HERE")) {
      renderSuccessScreen(payload, true);
      return;
    }

    // Set UI to loading state
    submitBtn.disabled = true;
    btnText.textContent = "Brewing & Submitting...";
    spinner.style.display = "inline-block";

    // Submit via a hidden iframe to prevent browser CORS/redirect errors on Google Apps Script
    submitViaHiddenIframe(GOOGLE_SCRIPT_URL, payload, () => {
      submitBtn.disabled = false;
      btnText.textContent = "Submit My Feedback ☕";
      spinner.style.display = "none";
      renderSuccessScreen(payload, false);
    });
  });

  /**
   * Submits form data via a hidden iframe.
   * Google Apps Script returns a 302 cross-origin redirect which causes browser fetch()
   * to throw a TypeError ('Failed to fetch') even when the data was successfully saved to Sheets.
   * Standard form submission into a hidden iframe bypasses this browser restriction completely.
   */
  function submitViaHiddenIframe(url, data, callback) {
    let iframe = document.getElementById("gscript_hidden_iframe");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "gscript_hidden_iframe";
      iframe.name = "gscript_hidden_iframe";
      iframe.style.display = "none";
      document.body.appendChild(iframe);
    }

    let finished = false;
    const onComplete = () => {
      if (!finished) {
        finished = true;
        if (callback) callback();
      }
    };

    // When the iframe finishes loading the Google redirect response
    iframe.onload = onComplete;
    // Safety fallback timer (Google Apps Script usually writes to sheets within 1-1.5s)
    setTimeout(onComplete, 1600);

    // Create temporary form
    const tempForm = document.createElement("form");
    tempForm.action = url;
    tempForm.method = "POST";
    tempForm.target = "gscript_hidden_iframe";
    tempForm.style.display = "none";

    Object.keys(data).forEach((key) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = data[key];
      tempForm.appendChild(input);
    });

    document.body.appendChild(tempForm);
    tempForm.submit();

    // Clean up temporary form element
    setTimeout(() => {
      tempForm.remove();
    }, 500);
  }

  // Navigate to Success Page
  function renderSuccessScreen(data, isDemoMode) {
    window.location.href = "success.html";
  }

  // Navigate to Error Page
  function showErrorScreen(savedData) {
    window.location.href = "error.html";
  }
});
