import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  addDoc,
  deleteDoc,
  writeBatch
} from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { db, auth } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("orders"); // "orders" or "products"
  const navigate = useNavigate();

  // Add Product form states
  const [newProduct, setNewProduct] = useState({
    tamil: "",
    english: "",
    price: "",
    stock: ""
  });

  // Edit Product states
  const [editingProductId, setEditingProductId] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStock, setEditStock] = useState("");



  const playNotificationSound = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = new AudioContextClass();
      
      const playNote = (freq, time, duration) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, time);
        
        gainNode.gain.setValueAtTime(0.15, time);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.start(time);
        osc.stop(time + duration);
      };

      const now = audioCtx.currentTime;
      playNote(523.25, now, 0.4); // C5 note
      playNote(659.25, now + 0.15, 0.5); // E5 note
    } catch (e) {
      console.error("Audio Context playback blocked or failed:", e);
    }
  };

  useEffect(() => {
    const check = onAuthStateChanged(auth, (user) => {
      if (!user) navigate("/admin");
    });

    return () => check();
  }, [navigate]);

  // Real-time Orders Listener with Audio Chime on new orders
  useEffect(() => {
    let isInitial = true;
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));

    const unsub = onSnapshot(q, (snap) => {
      const fetchedOrders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      
      if (!isInitial) {
        const docChanges = snap.docChanges();
        const hasNewPending = docChanges.some(
          (change) => change.type === "added" && change.doc.data().status === "Pending"
        );
        if (hasNewPending) {
          playNotificationSound();
        }
      }
      
      setOrders(fetchedOrders);
      isInitial = false;
    });

    return () => unsub();
  }, []);

  // Real-time Products Listener
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsub();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const text = `
        ${order.orderId || ""}
        ${order.customer?.name || ""}
        ${order.customer?.phone || ""}
        ${order.customer?.address || ""}
      `.toLowerCase();

      const searchMatch = text.includes(search.toLowerCase());
      const statusMatch = statusFilter === "All" || order.status === statusFilter;

      return searchMatch && statusMatch;
    });
  }, [orders, search, statusFilter]);

  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, "orders", id), { status });
  };

  const logout = async () => {
    await signOut(auth);
    navigate("/admin");
  };

  const printInvoice = (order) => {
    const items = order.items
      ?.map(
        (item) => `
          <tr>
            <td>${item.tamil} (${item.english})</td>
            <td>${item.kg} KG</td>
            <td>₹${item.price}</td>
            <td>₹${item.price * item.kg}</td>
          </tr>
        `
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>Invoice</title>
          <style>
            body{font-family:Arial;padding:30px}
            h1{text-align:center}
            table{width:100%;border-collapse:collapse;margin-top:20px}
            th,td{border:1px solid #ccc;padding:10px;text-align:left}
          </style>
        </head>
        <body>
          <h1>Velava Garlic Wholesale</h1>
          <h2>Invoice</h2>
          <p><b>Order ID:</b> ${order.orderId}</p>
          <p><b>Name:</b> ${order.customer?.name}</p>
          <p><b>Phone:</b> ${order.customer?.phone}</p>
          <p><b>Address:</b> ${order.customer?.address}</p>
          <p><b>Payment:</b> ${order.customer?.payment}</p>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>KG</th>
                <th>Rate</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>${items}</tbody>
          </table>

          <h2>Total KG: ${order.totalKg}</h2>
          <h2>Total Amount: ₹${order.totalAmount}</h2>
        </body>
      </html>
    `;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
    win.print();
  };

  // Products CRUD Actions
  const handleAddProduct = async (e) => {
    e.preventDefault();
    const { tamil, english, price, stock } = newProduct;
    if (!tamil || !english || !price || !stock) {
      alert("Ellaa details-um enter pannunga");
      return;
    }

    try {
      await addDoc(collection(db, "products"), {
        tamil,
        english,
        price: Number(price),
        stock: Number(stock)
      });
      setNewProduct({ tamil: "", english: "", price: "", stock: "" });
      alert("Product success-a add aagiduchu!");
    } catch (err) {
      console.error(err);
      alert("Product create panradhula error");
    }
  };

  const handleEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setEditPrice(prod.price);
    setEditStock(prod.stock);
  };

  const handleSaveProduct = async (id) => {
    if (!editPrice || !editStock) {
      alert("Price and Stock detail core-a code block context clear-a input level structure set pannunga");
      return;
    }
    try {
      await updateDoc(doc(db, "products", id), {
        price: Number(editPrice),
        stock: Number(editStock)
      });
      setEditingProductId(null);
    } catch (err) {
      console.error(err);
      alert("Product update panna mudiyala");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Indha product-a delete panna poringala?")) return;
    try {
      await deleteDoc(doc(db, "products", id));
    } catch (err) {
      console.error(err);
      alert("Product delete panna mudiyala");
    }
  };

  const handleInitializeDefaults = async () => {
    if (products.length > 0) {
      if (!window.confirm("Database-la products irukku. Ellathaiyum add panna poringala?")) return;
    }

    const defaults = [
      { tamil: "மலை பூண்டு (Premium)", english: "Hill Garlic (Premium)", price: 210, stock: 100 },
      { tamil: "நாட்டு பூண்டு (Medium)", english: "Country Garlic (Medium)", price: 160, stock: 150 },
      { tamil: "ஒற்றை பல்லு பூண்டு", english: "Single Clove Garlic", price: 350, stock: 50 },
      { tamil: "பூண்டு பேஸ்ட் (Pack)", english: "Garlic Paste (Pack)", price: 90, stock: 80 },
      { tamil: "சீன பூண்டு", english: "Chinese Garlic", price: 120, stock: 120 }
    ];

    try {
      const batch = writeBatch(db);
      defaults.forEach((p) => {
        const ref = doc(collection(db, "products"));
        batch.set(ref, p);
      });
      await batch.commit();
      alert("Default products loaded successfully!");
    } catch (err) {
      console.error(err);
      alert("Default products import error. Check console logs.");
    }
  };

  const revenue = orders.filter(o => o.status !== "Cancelled").reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const totalKg = orders.filter(o => o.status !== "Cancelled").reduce((sum, o) => sum + Number(o.totalKg || 0), 0);

  return (
    <div className="adminPage">
      <div className="adminTop">
        <div>
          <h1>📦 Admin Control Panel</h1>
          <p>Real-time orders and catalog management</p>
        </div>
        <button className="logoutBtn" onClick={logout}>Logout</button>
      </div>

      <div className="adminTabs">
        <button
          className={activeTab === "orders" ? "activeTabBtn" : ""}
          onClick={() => setActiveTab("orders")}
        >
          🛍️ Orders ({orders.length})
        </button>
        <button
          className={activeTab === "products" ? "activeTabBtn" : ""}
          onClick={() => setActiveTab("products")}
        >
          🧄 Products Catalog ({products.length})
        </button>
      </div>

      {activeTab === "orders" ? (
        <>
          <div className="adminStats">
            <div><p>Active Orders</p><h2>{orders.filter(o => o.status !== "Cancelled").length}</h2></div>
            <div><p>Delivered KG</p><h2>{orders.filter(o => o.status === "Delivered").reduce((sum, o) => sum + Number(o.totalKg || 0), 0)} KG</h2></div>
            <div><p>Est. Revenue</p><h2>₹{revenue}</h2></div>
            <div><p>Pending Orders</p><h2 style={{ color: "#facc15" }}>{orders.filter(o => o.status === "Pending").length}</h2></div>
          </div>

          <div className="adminFilterBar">
            <input
              placeholder="Search order ID / customer / phone / address"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option>All</option>
              <option>Pending</option>
              <option>Accepted</option>
              <option>Packed</option>
              <option>Delivered</option>
              <option>Cancelled</option>
            </select>
          </div>

          <div className="adminOrders">
            {filteredOrders.map((order) => (
              <div className={`adminOrderCard ${order.status.toLowerCase()}`} key={order.id}>
                <div className="adminOrderTop">
                  <h2>{order.orderId}</h2>
                  <span className={`statusBadge ${order.status.toLowerCase()}`}>{order.status}</span>
                </div>

                <p><b>Customer Name:</b> {order.customer?.name}</p>
                <p><b>Phone:</b> <a href={`tel:${order.customer?.phone}`}>{order.customer?.phone}</a></p>
                <p><b>Address:</b> {order.customer?.address}</p>
                <p><b>Landmark:</b> {order.customer?.landmark || "-"}</p>
                <p><b>Delivery Date:</b> {order.customer?.deliveryDate || "-"}</p>
                <p><b>Payment:</b> {order.customer?.payment}</p>

                <h3>Items Ordered</h3>
                {order.items?.map((item) => (
                  <p key={item.id} className="adminOrderItem">
                    🟢 {item.tamil} ({item.english}) - {item.kg} KG - ₹{item.price * item.kg}
                  </p>
                ))}

                <h2>Total: ₹{order.totalAmount} ({order.totalKg} KG)</h2>

                <div className="adminActions">
                  <button className="btnAccept" onClick={() => updateStatus(order.id, "Accepted")}>Accept</button>
                  <button className="btnPack" onClick={() => updateStatus(order.id, "Packed")}>Pack</button>
                  <button className="btnDeliver" onClick={() => updateStatus(order.id, "Delivered")}>Deliver</button>
                  <button className="btnPrint" onClick={() => printInvoice(order)}>Print Invoice</button>
                  <button className="btnCancel remove" onClick={() => updateStatus(order.id, "Cancelled")}>
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredOrders.length === 0 && <p className="empty">No orders found</p>}
        </>
      ) : (
        <div className="adminProductsSection">
          <div className="productsActionsBar">
            <button className="btnInitialize" onClick={handleInitializeDefaults}>
              ⚡ Load Default Garlic Products
            </button>
          </div>

          <div className="productsGridContainer">
            {/* Add Product Card */}
            <form className="addProductCard" onSubmit={handleAddProduct}>
              <h3>➕ Add New Product</h3>
              
              <input
                required
                placeholder="Tamil Name (e.g. மலை பூண்டு)"
                value={newProduct.tamil}
                onChange={(e) => setNewProduct({ ...newProduct, tamil: e.target.value })}
              />

              <input
                required
                placeholder="English Name (e.g. Hill Garlic)"
                value={newProduct.english}
                onChange={(e) => setNewProduct({ ...newProduct, english: e.target.value })}
              />

              <input
                required
                type="number"
                placeholder="Price per KG (₹)"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              />

              <input
                required
                type="number"
                placeholder="Available Stock in KG"
                value={newProduct.stock}
                onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
              />

              <button type="submit">Add Product</button>
            </form>

            {/* List existing products */}
            {products.map((prod) => (
              <div className="adminProductCard" key={prod.id}>
                <div className="productIcon">🧄</div>
                <h3>{prod.tamil}</h3>
                <p style={{ color: "#cbd5e1" }}>{prod.english}</p>

                {editingProductId === prod.id ? (
                  <div className="productEditForm">
                    <label>
                      Price (₹/KG):
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                      />
                    </label>
                    <label>
                      Stock (KG):
                      <input
                        type="number"
                        value={editStock}
                        onChange={(e) => setEditStock(e.target.value)}
                      />
                    </label>
                    <div className="editActions">
                      <button className="btnSave" onClick={() => handleSaveProduct(prod.id)}>Save</button>
                      <button className="btnCancel" onClick={() => setEditingProductId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="productDetails">
                    <h2 style={{ color: "#86efac" }}>₹{prod.price} / kg</h2>
                    <p>Available Stock: <b>{prod.stock} KG</b></p>
                    <div className="productActions">
                      <button className="btnEdit" onClick={() => handleEditProduct(prod)}>Edit Price/Stock</button>
                      <button className="btnDelete remove" onClick={() => handleDeleteProduct(prod.id)}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {products.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px", width: "100%", background: "#111827", borderRadius: "20px" }}>
              <p className="empty">Catalog has no products. Click 'Load Default Garlic Products' to start!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;