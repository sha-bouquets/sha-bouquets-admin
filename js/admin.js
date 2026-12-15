
async function loginAdmin() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  message.textContent = "Checking login...";

  try {
    if (!email || !password) {
      message.textContent = "Enter email and password";
      return;
    }

    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(
        "Login timeout. Check your internet or Supabase connection."
      )), 15000)
    );

    const loginRequest = supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    const { data, error } = await Promise.race([
      loginRequest,
      timeout
    ]);

    if (error) throw error;

    const { data: admin, error: adminError } =
      await supabaseClient
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

    if (adminError) throw adminError;

    if (!admin) {
      await supabaseClient.auth.signOut();
      throw new Error("Admin access denied");
    }

    document.getElementById("login").hidden = true;
    document.getElementById("dashboard").hidden = false;

    message.textContent = "Login successful!";

    await loadProducts();

  } catch (error) {
    console.error("Admin login error:", error);

    message.textContent =
      error.message || "Login failed. Please try again.";

  }
}
