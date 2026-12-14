
async function loginAdmin() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  message.textContent = "Checking login...";

  const { data, error } = await supabaseClient.auth
    .signInWithPassword({ email, password });

  if (error) {
    message.textContent = error.message;
    return;
  }

  const { data: admin, error: adminError } = await supabaseClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await supabaseClient.auth.signOut();
    message.textContent = "Admin access denied";
    return;
  }

  document.getElementById("login").hidden = true;
  document.getElementById("dashboard").hidden = false;

  await loadProducts();
}

async function loadProducts() {
  const { data, error } = await supabaseClient
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    alert(error.message);
    return;
  }

  const container = document.getElementById("products");
  container.replaceChildren();

  data.forEach(product => {
    const card = document.createElement("div");
    card.style.cssText =
      "background:#fff0f5;padding:15px;margin:12px;border-radius:12px";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = "₹" + product.price;

    const category = document.createElement("p");
    category.textContent = product.category || "";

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

      if (!Number.isFinite(newPrice) || newPrice < 0) {
        alert("Enter a valid price");
        return;
      }

      const { error } = await supabaseClient
        .from("products")
        .update({ price: newPrice })
        .eq("id", product.id);

      if (error) {
        alert(error.message);
        return;
      }

      alert("Price updated!");
      await loadProducts();
    };

    const toggle = document.createElement("button");
    toggle.textContent = product.is_active
      ? "Mark unavailable"
      : "Make available";

    toggle.onclick = async () => {
      const { error } = await supabaseClient
        .from("products")
        .update({ is_active: !product.is_active })
        .eq("id", product.id);

      if (error) {
        alert(error.message);
        return;
      }

      await loadProducts();
    };

    const remove = document.createElement("button");
    remove.textContent = "Delete Product";

    remove.onclick = async () => {
      if (!confirm("Delete " + product.name + "?")) return;

      const { error } = await supabaseClient
        .from("products")
        .delete()
        .eq("id", product.id);

      if (error) {
        alert(error.message);
        return;
      }

      await loadProducts();
    };

    card.append(title, price, category, editPrice, save, toggle, remove);
    container.appendChild(card);
  });
}

async function addProduct() {
  const name = document.getElementById("name").value.trim();
  const description =
    document.getElementById("description").value.trim();
  const price = Number(document.getElementById("price").value);
  const category =
    document.getElementById("category").value.trim();
  const tag = document.getElementById("tag").value.trim();
  const image_url = document.getElementById("image").value.trim();

  if (!name || !Number.isFinite(price) || price < 0) {
    alert("Enter valid product name and price");
    return;
  }

  const { error } = await supabaseClient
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

  if (error) {
    alert(error.message);
    return;
  }

  alert("Bouquet added successfully!");

  document.getElementById("name").value = "";
  document.getElementById("description").value = "";
  document.getElementById("price").value = "";
  document.getElementById("category").value = "";
  document.getElementById("tag").value = "";
  document.getElementById("image").value = "";

  await loadProducts();
}

async function logout() {
  await supabaseClient.auth.signOut();
  location.reload();
}
