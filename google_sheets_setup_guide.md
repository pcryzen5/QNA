# ☕ Google Sheets Integration Guide (Zero-Cost, No API Keys Needed)

This guide walks you through connecting your custom HTML Coffee Survey form directly to a **Google Sheet**. Every time someone submits the form, a new row is automatically added with all their answers and a timestamp.

---

## 🚀 How It Works (The Easiest & Most Reliable Way)
Instead of setting up Google Cloud Console, OAuth credentials, or paid backend servers, we use **Google Apps Script Web App**.
- **100% Free** & official Google feature.
- **Zero CORS issues** or complex authentication.
- **Auto-creates columns** on the first submission (you don't even have to type headers manually!).

---

## 📋 Step-by-Step Instructions

### Step 1: Create a New Google Sheet
1. Go to [sheets.new](https://sheets.new) in your browser.
2. Name the spreadsheet (e.g., `Single Serve Coffee - Feedback & Early Access`).
3. Rename the first tab at the bottom to `Responses` (or keep it as `Sheet1`).

---

### Step 2: Open Apps Script
1. Inside your Google Sheet, click **Extensions** in the top menu.
2. Select **Apps Script**.
3. A new tab will open with a code editor.
4. Delete any default code inside `Code.gs`.

---

### Step 3: Paste the Apps Script Code
Copy and paste this entire code block into the editor:

```javascript
/**
 * Single Serve Coffee Survey - Google Sheets Web App Handler
 * Automatically creates headers and appends responses.
 */

// Handles incoming form POST requests
function doPost(e) {
  var lock = LockService.getScriptLock();
  // Wait up to 30 seconds for other concurrent submissions
  lock.tryLock(30000);

  try {
    var doc = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = doc.getActiveSheet();

    // The order of columns in Google Sheets
    var headers = [
      "Timestamp",
      "Respondent Name",
      "1. Liked Coffee?",
      "2. First Impression",
      "3. Rating (1-10)",
      "4. Delivers Promise?",
      "5. Would Consider Buying?",
      "Why Buy (If Yes)",
      "Dislike / To Improve (If No)",
      "6. Ideal Price",
      "7. Travel Coffee Interest",
      "Travel Reason",
      "8. Flavour Variations",
      "Other Flavour Ideas",
      "9. Most Unique Feature",
      "10. Other Packaging Products",
      "Other Packaging Ideas",
      "11. First 100 VIP Packaging?",
      "First 100 Contact (Email/IG)",
      "First 100 Convince Factor",
      "12. Interested in Investing?",
      "Investor Contact Info",
      "Investor Suggestions",
      "13. Founder Advice & Feedback"
    ];

    // If sheet is completely empty, insert the header row
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
      // Format headers: bold with a stylish warm coffee background
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setFontWeight("bold");
      headerRange.setBackground("#ecd0c3");
      headerRange.setFontColor("#251814");
      sheet.setFrozenRows(1);
    }

    // Extract form parameters
    var p = e.parameter;

    // Row data aligned with headers
    var row = [
      p.timestamp || new Date().toLocaleString(),
      p.respondent_name || "Anonymous",
      p.liked_coffee || "",
      p.first_impression || "",
      p.rating_1_to_10 || "",
      p.delivers_promise || "",
      p.would_buy || "",
      p.buy_yes_reason || "",
      p.buy_no_reason || "",
      p.ideal_price || "",
      p.travel_interest || "",
      p.travel_reason || "",
      p.flavour_tags || "",
      p.custom_flavour_ideas || "",
      p.unique_feature || "",
      p.packaging_other_products || "",
      p.packaging_other_ideas || "",
      p.first_100_access || "",
      p.first_100_contact || "",
      p.first_100_convince_reason || "",
      p.investor_interest || "",
      p.investor_contact || "",
      p.investor_feedback || "",
      p.founder_feedback || ""
    ];

    sheet.appendRow(row);

    return ContentService
      .createTextOutput(JSON.stringify({ result: "success", row: sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}
```

5. Click the **Save** floppy icon (or press `Ctrl + S`).

---

### Step 4: Deploy as a Web App (Crucial Step)
1. Click the blue **Deploy** button at top-right -> click **New deployment**.
2. Next to "Select type", click the gear icon ⚙️ and pick **Web app**.
3. Fill in the fields:
   - **Description**: `Coffee Survey Form Handler`
   - **Execute as**: `Me (your email)`
   - **Who has access**: `Anyone` *(⚠️ Important: must be "Anyone", otherwise anonymous users without Google logins cannot submit)*.
4. Click **Deploy**.
5. Google may show a pop-up saying **"Authorization Required"**:
   - Click **Authorize access**.
   - Select your Google account.
   - If you see *"Google hasn't verified this app"*, click **Advanced** at the bottom left, then click **"Go to Untitled project (unsafe)"**.
   - Click **Allow**.
6. You will see a box with your **Web App URL** (looks like `https://script.google.com/macros/s/AKfycb.../exec`).
7. **Copy this URL**.

---

### Step 5: Link the URL to your Code
1. Open `script.js` in your code editor.
2. At the top (line 11), find:
   ```javascript
   const GOOGLE_SCRIPT_URL = "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE";
   ```
3. Replace `"YOUR_GOOGLE_APPS_SCRIPT_URL_HERE"` with your copied Web App URL:
   ```javascript
   const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx.../exec";
   ```
4. Save `script.js`.

---

## 🧪 Testing Your Form
1. Double click `index.html` to open it in your browser (or use Live Server / any local web server).
2. Fill out test answers and click **Submit My Feedback**.
3. Open your Google Sheet — you will see:
   - Header row automatically formatted in bold brown/coffee color.
   - Your test response placed in Row 2!

---

## 🌐 Deploying Your Form to the Web (Free Options)
You can host this form for free so you can send the link to tasters, friends, or post it on Instagram/WhatsApp:
- **GitHub Pages** (Free, takes 1 minute: push `index.html`, `style.css`, `script.js` to a repo and enable Pages).
- **Vercel** or **Netlify** (Drag-and-drop the `form` folder, live in 10 seconds).
- **Cloudflare Pages** (Free custom domain support).
