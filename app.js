(function () {
  var WHATSAPP = "923420358586";
  var products = window.RIVOMART_PRODUCTS || [];
  var app = document.getElementById("app");

  function rs(n) { return "Rs " + Number(n).toLocaleString("en-PK"); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function home() {
    app.innerHTML =
      '<section class="hero"><h1>RivoMart</h1>' +
      "<p>Asal products, saaf prices. Ghar baithe order karein, paisay delivery par dein.</p>" +
      '<span class="pill">Cash on Delivery — Poore Pakistan Mein</span></section>' +
      '<input class="search" id="q" type="search" placeholder="Product search karein...">' +
      '<div class="grid" id="grid"></div>';

    var grid = document.getElementById("grid");
    function render(list) {
      grid.innerHTML = list.map(function (p) {
        return '<article class="card"><div class="thumb">' + esc(p.emoji || "🛍️") + "</div>" +
          (p.badge ? '<span class="badge">' + esc(p.badge) + "</span>" : "") +
          "<h3>" + esc(p.name) + '</h3><div class="price">' + rs(p.price) + "</div>" +
          '<div class="delivery">' + esc(p.delivery || "Cash on Delivery") + "</div>" +
          '<a class="order-btn" href="#/product/' + esc(p.slug) + '">Order Karein</a></article>';
      }).join("") || "<p>Koi product nahi mila.</p>";
    }
    render(products);
    document.getElementById("q").addEventListener("input", function (e) {
      var q = e.target.value.toLowerCase();
      render(products.filter(function (p) {
        return (p.name + " " + p.category).toLowerCase().indexOf(q) !== -1;
      }));
    });
  }

  function detail(slug) {
    var p = products.filter(function (x) { return x.slug === slug; })[0];
    if (!p) { app.innerHTML = '<p>Product nahi mila. <a href="#/">Wapas jayein</a></p>'; return; }
    app.innerHTML =
      '<p><a href="#/">← Saaray Products</a></p><section class="detail">' +
      '<div class="thumb">' + esc(p.emoji || "🛍️") + "</div>" +
      (p.badge ? '<span class="badge">' + esc(p.badge) + "</span>" : "") +
      "<h1>" + esc(p.name) + '</h1><div class="price">' + rs(p.price) + "</div>" +
      '<div class="delivery">' + esc(p.delivery || "Cash on Delivery") + "</div>" +
      "<p>" + esc(p.description || "") + "</p>" +
      '<form id="orderForm">' +
      '<label>Apna Naam<input name="name" required autocomplete="name"></label>' +
      '<label>Mobile Number<input name="phone" required inputmode="tel" autocomplete="tel" placeholder="03XX-XXXXXXX"></label>' +
      '<label>Sheher (City)<input name="city" required></label>' +
      '<label>Poora Address<textarea name="address" required rows="2"></textarea></label>' +
      '<label>Quantity<select name="qty" id="qty"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label>' +
      '<div class="total" id="total"></div>' +
      '<button class="submit" type="submit">WhatsApp Par Order Bhejein</button></form></section>';

    var qty = document.getElementById("qty");
    var total = document.getElementById("total");
    function showTotal() { total.textContent = "Total: " + rs(p.price * Number(qty.value)) + " (Cash on Delivery)"; }
    qty.addEventListener("change", showTotal);
    showTotal();

    document.getElementById("orderForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(e.target);
      var orderId = "RM-" + Math.floor(100000 + Math.random() * 900000);
      var msg =
        "Assalam-o-Alaikum! RivoMart Order\n" +
        "Order ID: " + orderId + "\n" +
        "Product: " + p.name + "\n" +
        "Quantity: " + f.get("qty") + "\n" +
        "Total: " + rs(p.price * Number(f.get("qty"))) + " (Cash on Delivery)\n" +
        "Name: " + f.get("name") + "\n" +
        "Phone: " + f.get("phone") + "\n" +
        "City: " + f.get("city") + "\n" +
        "Address: " + f.get("address") + "\n" +
        "Meherbani karke mera order confirm kar dein.";
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg), "_blank");
    });
    window.scrollTo(0, 0);
  }

  function route() {
    var m = location.hash.match(/^#\/product\/(.+)$/);
    if (m) detail(decodeURIComponent(m[1])); else home();
  }
  window.addEventListener("hashchange", route);
  route();
})();
