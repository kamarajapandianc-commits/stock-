import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  increment
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase/firebase";

function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    landmark: "",
    deliveryDate: "",
    payment: "Cash on Delivery"
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, []);

  const addToCart = (product) => {
    if (Number(product.stock || 0) <= 0) {
      alert("Stock illa");
      return;
    }

    const old = cart.find((item) => item.id === product.id);

    if (old) {
      if (old.kg + 0.5 > Number(product.stock || 0)) {
        alert("Available stock-ku mela order panna mudiyadhu");
        return;
      }

      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, kg: item.kg + 0.5 } : item
        )
      );
    } else {
      setCart([...cart, { ...product, kg: 1 }]);
    }
  };

  const changeKg = (id, value) => {
    const product = products.find((p) => p.id === id);

    setCart(
      cart.map((item) => {
        if (item.id !== id) return item;

        const newKg = Math.max(1, item.kg + (value * 0.5));

        if (newKg > Number(product?.stock || 0)) {
          alert("Available stock-ku mela order panna mudiyadhu");
          return item;
        }

        return { ...item, kg: newKg };
      })
    );
  };

  const removeItem = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const totalKg = cart.reduce((sum, item) => sum + item.kg, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.kg * item.price, 0);



  const submitOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("At least one garlic item add pannunga");
      return;
    }

    if (!/^[0-9]{10}$/.test(customer.phone)) {
      alert("Correct 10 digit phone number enter pannunga");
      return;
    }

    const orderId = "VG" + Date.now();

    try {
      const batch = writeBatch(db);
      const orderRef = doc(collection(db, "orders"));

      batch.set(orderRef, {
        orderId,
        customer,
        items: cart,
        totalKg,
        totalAmount,
        status: "Pending",
        createdAt: serverTimestamp()
      });

      for (const item of cart) {
        const productRef = doc(db, "products", item.id);
        batch.update(productRef, {
          stock: increment(-item.kg)
        });
      }

      await batch.commit();
      setCart([]); // Clear cart
      navigate(`/success/${orderId}`);
    } catch (error) {
      console.error("Order placement error:", error);
      alert("Order submit panna mudiyala. Console error check pannunga.");
    }
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <span>🧄</span>
          <div>
            <h2>Velava Garlic Wholesale</h2>
            <p>Cash on Delivery Available • Wholesale Orders</p>
          </div>
        </div>

        <div className="navLinks">
          <a href="#products">Products</a>
          <a href="#order">Order</a>
          <a href="/track">Track</a>
          <a href="/admin">Admin</a>
        </div>
      </nav>

      <section className="hero">
        <div className="heroText">
          <p className="label">Premium Wholesale Garlic Supply</p>
          <h1>Premium Wholesale Garlic Supply - Cash on Delivery</h1>
          <p>Order Bulk Garlic Now! Minimum 1 KG and above order (e.g. 1.5 KG is also accepted). Only Wholesale Orders. Cash on Delivery available.</p>

          <div className="heroBtns">
            <a href="#products">Order Now</a>
            <a className="outline" href="#contact">Contact Us</a>
          </div>
        </div>

        <div className="heroCard">
          <div className="bigGarlic">🧄</div>
          <h3>Live Wholesale Rates</h3>
          <h2>Firebase Connected</h2>
          <p>Admin price update panna live-a change aagum</p>
        </div>
      </section>

      <section className="offer">
        <h2>🔥 Today's Offer</h2>
        <p>25 KG and above bulk orders-ku special rate available.</p>
      </section>

      <section id="products" className="products">
        <div className="sectionTitle">
          <p>Choose your variety</p>
          <h2>Garlic Products</h2>
        </div>

        {products.length === 0 && (
          <p className="empty">
            Products load aagala. Admin → Products page-la Add Default Products click pannunga.
          </p>
        )}

        <div className="productGrid">
          {products.map((p) => (
            <div className="productCard" key={p.id}>
              <div className="garlicImage">🧄</div>
              <span>{Number(p.stock || 0) > 0 ? "Available" : "Out of Stock"}</span>
              <h3>{p.tamil}</h3>
              <p>{p.english}</p>
              <p>Stock: {p.stock} KG</p>
              <h2>₹{p.price}/kg</h2>
              <button
                disabled={Number(p.stock || 0) <= 0}
                onClick={() => addToCart(p)}
              >
                {Number(p.stock || 0) > 0 ? "Add to Cart" : "No Stock"}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section id="order" className="orderArea">
        <div className="cartBox">
          <h2>🛒 Your Cart</h2>

          {cart.length === 0 && <p className="empty">No items added yet</p>}

          {cart.map((item) => (
            <div className="cartItem" key={item.id}>
              <div>
                <h3>{item.tamil}</h3>
                <p>₹{item.price}/kg</p>
              </div>

              <div className="qty">
                <button type="button" onClick={() => changeKg(item.id, -1)}>
                  -
                </button>
                <b>{item.kg} KG</b>
                <button type="button" onClick={() => changeKg(item.id, 1)}>
                  +
                </button>
              </div>

              <h3>₹{item.kg * item.price}</h3>

              <button className="remove" type="button" onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          ))}

          <div className="total">
            <span>Total KG: {totalKg}</span>
            <b>₹{totalAmount}</b>
          </div>
        </div>

        <form className="orderForm" onSubmit={submitOrder}>
          <h2>Customer Details</h2>

          <input
            required
            placeholder="Customer Name"
            value={customer.name}
            onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
          />

          <input
            required
            maxLength="10"
            placeholder="Phone Number"
            value={customer.phone}
            onChange={(e) =>
              setCustomer({ ...customer, phone: e.target.value.replace(/\D/g, "") })
            }
          />

           <textarea
             required
             placeholder="Shop / Business Address (கடை அல்லது தொழில் முகவரி)"
             value={customer.address}
             onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
           />

           <input
             placeholder="Landmark (அடையாளம்)"
             value={customer.landmark}
             onChange={(e) => setCustomer({ ...customer, landmark: e.target.value })}
           />

           <input
             type="date"
             placeholder="Expected Delivery Date"
             value={customer.deliveryDate}
             onChange={(e) => setCustomer({ ...customer, deliveryDate: e.target.value })}
           />

           <div style={{ background: "#1e293b", padding: "14px", borderRadius: "12px", border: "1px dashed #22c55e", textAlign: "center", fontWeight: "bold", color: "#86efac", fontSize: "14px", marginTop: "5px" }}>
             💵 Cash on Delivery Only (பொருள் வந்த பின் பணம் செலுத்தவும்)
           </div>



          <button className="placeBtn">Place Order</button>
        </form>
      </section>
      <section className="gallerySection">
  <div className="sectionTitle">
    <p>Our Work</p>
    <h2>Garlic Gallery</h2>
  </div>

  <div className="galleryGrid">
    <div>🧄<p>Fresh Garlic Stock</p></div>
    <div>📦<p>Packing Process</p></div>
    <div>🚚<p>Delivery Ready</p></div>
    <div>🏪<p>Wholesale Supply</p></div>
  </div>
</section>

<section className="reviewsSection">
  <div className="sectionTitle">
    <p>Customer Feedback</p>
    <h2>What Customers Say</h2>
  </div>

  <div className="reviewGrid">
    <div className="reviewCard">
      <h3>★★★★★</h3>
      <p>Quality garlic and correct weight. Delivery also good.</p>
      <b>- Kumar Stores</b>
    </div>

    <div className="reviewCard">
      <h3>★★★★★</h3>
      <p>Wholesale price nalla irukku. Regular-a order pannuvom.</p>
      <b>- Madurai Hotel</b>
    </div>

    <div className="reviewCard">
      <h3>★★★★★</h3>
      <p>Malai poondu quality super. Packing neat-a irundhuchu.</p>
      <b>- Raj Traders</b>
    </div>
  </div>
</section>

<section className="mapSection">
  <div className="sectionTitle">
    <p>Find Us</p>
    <h2>Contact & Location</h2>
  </div>

  <div className="contactGrid">
    <div className="contactCard">
      <h2>Velava Garlic Wholesale</h2>
      <p>📞 Phone: 7708399630</p>
      <p>📍 Location: Madurai, Tamil Nadu</p>
      <p>⏰ Time: 7:00 AM - 9:00 PM</p>

      <div className="contactBtns">
        <a href="tel:7708399630">Call Now</a>
        <a
          href="https://wa.me/917708399630?text=I want to order garlic"
          target="_blank"
        >
          WhatsApp
        </a>
      </div>
    </div>

    <iframe
      title="Velava Garlic Location"
      className="mapFrame"
      src="https://www.google.com/maps?q=Madurai,Tamil%20Nadu&output=embed"
      loading="lazy"
    ></iframe>
  </div>
</section>

<a
  className="whatsappFloat"
  href="https://wa.me/917708399630?text=I want to order garlic"
  target="_blank"
>
  💬
</a>

      <footer id="contact">
        <h2>Velava Garlic Wholesale</h2>
        <p style={{ color: "#86efac", fontWeight: "bold", fontSize: "16px", margin: "5px 0" }}>💵 Cash on Delivery Available</p>
        <p>📞 Phone: 7708399630</p>
        <p>📍 Address: Madurai, Tamil Nadu</p>
      </footer>
    </div>
  );
}

export default Home;