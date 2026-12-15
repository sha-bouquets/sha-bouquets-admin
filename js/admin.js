
// ==================================
// SHA BOUQUETS ADMIN
// ==================================


// ADMIN LOGIN

async function loginAdmin() {

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");
  const button = document.getElementById("loginButton");

  message.textContent = "";

  if (!email || !password) {
    message.textContent = "Enter email and password";
    return;
  }

  if (!window.supabaseClient) {
    message.textContent = "Supabase connection not ready. Refresh page.";
    return;
  }

  button.disabled = true;
  message.textContent = "Checking login...";

  try {

    const { data, error } =
      await window.supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    if (!data.user) {
      throw new Error("User not found");
    }

    message.textContent = "Verifying admin access...";

    const { data: admin, error: adminError } =
      await window.supabaseClient
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

    if (adminError) throw adminError;

    if (!admin) {

      await window.supabaseClient.auth.signOut();

      throw new Error("Admin access denied");
    }

    document.getElementById("login").hidden = true;
    document.getElementById("dashboard").hidden = false;

    await loadProducts();

    message.textContent = "Login successful!";

  } catch (error) {

    console.error("Admin Login Error:", error);

    message.textContent =
      error.message || "Login failed. Please try again.";

  } finally {

    button.disabled = false;

  }
}


// ==================================
// LOAD PRODUCTS
// ==================================

async function loadProducts() {

  const container = document.getElementById("products");

  container.textContent = "Loading products...";

  try {

    const { data, error } =
      await window.supabaseClient
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) throw error;

    container.replaceChildren();

    if (!data || data.length === 0) {

      container.textContent = "No products found.";

      return;
    }

    data.forEach(product => {

      const card = document.createElement("div");

      card.style.cssText =
        "background:#fff0f5;padding:15px;margin:12px 0;border-radius:12px";

      const title = document.createElement("h3");
      title.textContent = product.name;

      const price = document.createElement("p");
      price.textContent = "₹" + product.price;

      const category = document.createElement("p");
      category.textContent = product.category || "";

      const status = document.createElement("p");

      status.textContent = product.is_active
        ? "Available"
        : "Unavailable";


      // EDIT PRICE

      const editPrice = document.createElement("input");

      editPrice.type = "number";
      editPrice.min = "0";
      editPrice.step = "0.01";
      editPrice.value = product.price;
      editPrice.placeholder = "New price";

      const save = document.createElement("button");

      save.textContent = "Update Price";

      save.onclick = async () => {

        const newPrice = Number(editPrice.value);

        if (
          editPrice.value.trim() === "" ||
          !Number.isFinite(newPrice) ||
          newPrice < 0
        ) {
          alert("Enter a valid price");
          return;
        }

        save.disabled = true;

        try {

          const { error } =
            await window.supabaseClient
              .from("products")
              .update({ price: newPrice })
              .eq("id", product.id);

          if (error) throw error;

          alert("Price updated successfully!");

          await loadProducts();

        } catch (error) {

          alert(error.message);

        } finally {

          save.disabled = false;

        }

      };


      // AVAILABILITY

      const toggle = document.createElement("button");

      toggle.textContent = product.is_active
        ? "Mark unavailable"
        : "Make available";

      toggle.onclick = async () => {

        toggle.disabled = true;

        try {

          const { error } =
            await window.supabaseClient
              .from("products")
              .update({
                is_active: !product.is_active
              })
              .eq("id", product.id);

          if (error) throw error;

          await loadProducts();

        } catch (error) {

          alert(error.message);

        } finally {

          toggle.disabled = false;

        }

      };


      // DELETE PRODUCT

      const remove = document.createElement("button");

      remove.textContent = "Delete Product";

      remove.onclick = async () => {

        if (!confirm("Delete " + product.name + "?")) {
          return;
        }

        remove.disabled = true;

        try {

          const { error } =
            await window.supabaseClient
              .from("products")
              .delete()
              .eq("id", product.id);

          if (error) throw error;

          alert("Product deleted!");

          await loadProducts();

        } catch (error) {

          alert(error.message);

        } finally {

          remove.disabled = false;

        }

      };


      card.append(
        title,
        price,
        category,
        status,
        editPrice,
        save,
        toggle,
        remove
      );

      container.appendChild(card);

    });

  } catch (error) {

    console.error("Load Products Error:", error);

    container.textContent = "Error: " + error.message;

  }

}


// ==================================
// ADD PRODUCT
// ==================================

async function addProduct() {

  const name =
    document.getElementById("name").value.trim();

  const description =
    document.getElementById("description").value.trim();

  const priceValue =
    document.getElementById("price").value;

  const price = Number(priceValue);

  const category =
    document.getElementById("category").value.trim();

  const tag =
    document.getElementById("tag").value.trim();

  const image_url =
    document.getElementById("image").value.trim();


  if (
    !name ||
    priceValue === "" ||
    !Number.isFinite(price) ||
    price < 0
  ) {

    alert("Enter valid product name and price");

    return;
  }


  try {

    const { error } =
      await window.supabaseClient
        .from("products")
        .insert({

          name,
          description,
          price,
          category,
          tag,
          image_url: image_url || null,
          is_active: true

        });

    if (error) throw error;

    alert("Bouquet added successfully!");


    document.getElementById("name").value = "";
    document.getElementById("description").value = "";
    document.getElementById("price").value = "";
    document.getElementById("category").value = "";
    document.getElementById("tag").value = "";
    document.getElementById("image").value = "";


    await loadProducts();

  } catch (error) {

    console.error("Add Product Error:", error);

    alert(error.message);

  }

}


// ==================================
// LOGOUT
// ==================================

async function logout() {

  try {

    const { error } =
      await window.supabaseClient.auth.signOut();

    if (error) throw error;

    location.reload();

  } catch (error) {

    console.error("Logout Error:", error);

    alert(error.message);

  }

}
