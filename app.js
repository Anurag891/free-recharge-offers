
"use strict";

document.addEventListener("DOMContentLoaded", async () => {

  const get = (id) => document.getElementById(id);

  const status = get("app-status");

  let currentUser = null;

  // Demo Recharge Preview
  
// Demo Recharge Status

get("demo-submit").disabled = false;

get("recharge-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const mobile = get("mobile").value.trim();
  const operator = get("operator").value;
  const plan = get("plan").value;
  const result = get("recharge-result");
  const button = get("demo-submit");

  if (!/^[0-9]{10}$/.test(mobile)) {
    result.textContent = "Enter a valid mobile number.";
    return;
  }

  if (!operator || !plan) {
    result.textContent = "Select operator and plan.";
    return;
  }

  button.disabled = true;
  result.style.color = "#E69500";
  result.textContent = "Demo Processing...";

  setTimeout(() => {
    result.style.color = "#16A34A";
    result.textContent =
      "Demo Successful! No actual recharge performed.";

    button.disabled = false;
  }, 2000);
});


  // Supabase Configuration
  const SUPABASE_URL =
    "https://gzrvshrcrhuddnitbprj.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_vAaRK8D6JYD-fyiIEXAv1w_8z_Tbjkc";

  if (!window.supabase) {
    status.textContent = "Connection library unavailable.";
    get("google-login").disabled = true;
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  // Update User Dashboard
  function updateDashboard(user) {

    currentUser = user;

    get("login-section").hidden = Boolean(user);
    get("profile-section").hidden = !user;
    get("support-section").hidden = !user;

    get("user-email").textContent =
      user ? user.email : "";

    get("profile-phone").value = "";
    get("phone-consent").checked = false;
    get("support-message").value = "";

    status.textContent = user
      ? "Signed in successfully."
      : "Demo mode. Sign in for account support.";
  }

  // Google Login
  get("google-login").addEventListener("click", async () => {

    const agreed = window.confirm(
      "This is a demo website. No free recharge is provided. " +
      "Google account information will be used for login " +
      "and account support. Continue?"
    );

    if (!agreed) return;

    try {

      const { error } = await db.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo:
            "https://anurag891.github.io/free-recharge-offers/"
        }
      });

      if (error) throw error;

    } catch (error) {
      status.textContent = "Google login failed. Try again.";
    }
  });

  // Save Contact Number With Consent
  get("save-profile").addEventListener("click", async () => {

    if (!currentUser) return;

    const phone = get("profile-phone").value.trim();

    if (!/^[0-9]{10}$/.test(phone)) {
      status.textContent = "Enter a valid mobile number.";
      return;
    }

    if (!get("phone-consent").checked) {
      status.textContent = "Please confirm your consent.";
      return;
    }

    try {

      const { error } = await db
        .from("profiles")
        .upsert({
          id: currentUser.id,
          phone: phone
        }, {
          onConflict: "id"
        });

      if (error) throw error;

      status.textContent = "Contact number saved.";

    } catch (error) {
      status.textContent = "Unable to save profile.";
    }
  });

  // Customer Support
  get("send-support").addEventListener("click", async () => {

    if (!currentUser) return;

    const message = get("support-message").value.trim();

    if (!message || message.length > 2000) {
      get("support-result").textContent =
        "Enter a valid support message.";
      return;
    }

    try {

      const { error } = await db
        .from("support_requests")
        .insert({
          user_id: currentUser.id,
          message: message
        });

      if (error) throw error;

      get("support-message").value = "";

      get("support-result").textContent =
        "Support request submitted.";

    } catch (error) {
      get("support-result").textContent =
        "Unable to submit request.";
    }
  });

  // Logout
  get("logout").addEventListener("click", async () => {

    const { error } = await db.auth.signOut();

    if (error) {
      status.textContent = "Sign out failed.";
    } else {
      updateDashboard(null);
    }
  });

  // Check Login Session
  db.auth.onAuthStateChange((event, session) => {
    updateDashboard(session ? session.user : null);
  });

  try {

    const { data, error } = await db.auth.getSession();

    if (error) throw error;

    updateDashboard(
      data.session ? data.session.user : null
    );

  } catch (error) {
    status.textContent = "Account connection failed.";
  }

});
      
