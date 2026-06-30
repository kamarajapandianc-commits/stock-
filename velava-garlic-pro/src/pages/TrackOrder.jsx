import { useEffect, useState, useRef } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useSearchParams, Link } from "react-router-dom";

function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState("");
  const [orders, setOrders] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const unsubscribeRef = useRef(null);

  // Clean up listener on unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  const startTracking = (val) => {
    const value = val.trim();
    if (!value) return;

    // Clean up previous listener if any
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    setLoading(true);
    setSearched(true);

    let q;
    // If it is a 10-digit phone number
    if (/^[0-9]{10}$/.test(value)) {
      q = query(collection(db, "orders"), where("customer.phone", "==", value));
    } else {
      // Otherwise treat as Order ID
      q = query(collection(db, "orders"), where("orderId", "==", value));
    }

    const unsub = onSnapshot(
      q,
      (snap) => {
        const matchedOrders = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        
        // Sort orders by createdAt desc locally (recent first)
        matchedOrders.sort((a, b) => {
          const tA = a.createdAt?.seconds || 0;
          const tB = b.createdAt?.seconds || 0;
          return tB - tA;
        });

        setOrders(matchedOrders);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore real-time tracking error:", error);
        alert("Track order error. Console check pannunga.");
        setLoading(false);
      }
    );

    unsubscribeRef.current = unsub;
  };

  // Run auto-track if URL query parameter 'id' is set
  useEffect(() => {
    const orderIdParam = searchParams.get("id");
    if (orderIdParam) {
      setSearchInput(orderIdParam);
      startTracking(orderIdParam);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      alert("Order ID illana Phone number type pannunga");
      return;
    }
    startTracking(searchInput);
  };

  return (
    <div className="trackPage">
      <div className="trackBox">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <Link to="/" style={{ color: "#86efac", fontWeight: "bold" }}>← Home</Link>
          <h1 style={{ margin: 0 }}>Track Your Order</h1>
          <div style={{ width: "60px" }}></div>
        </div>
        <p style={{ textAlign: "center", color: "#cbd5e1" }}>
          Order ID (e.g. VG...) illana Phone Number type panni track pannunga. Real-time updates reflect instantly!
        </p>

        <form onSubmit={handleSubmit} className="trackForm">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Order ID (e.g. VG171...) or 10-digit Phone number"
          />
          <button type="submit">{loading ? "Loading..." : "Track"}</button>
        </form>

        <div className="trackResults">
          {orders.map((order) => (
            <div className="trackCard" key={order.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h2>Order ID: {order.orderId}</h2>
                <span className="liveBadge" style={{ background: "#064e3b", color: "#86efac", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: "bold" }}>● Live updates active</span>
              </div>

              <div className="statusLine">
                <span className={order.status === "Pending" ? "activeStep" : ""}>Pending</span>
                <span className={order.status === "Accepted" ? "activeStep" : ""}>Accepted</span>
                <span className={order.status === "Packed" ? "activeStep" : ""}>Packed</span>
                <span className={order.status === "Delivered" ? "activeStep" : ""}>Delivered</span>
              </div>

              {order.status === "Cancelled" && (
                <div style={{ background: "#451a03", border: "1px solid #f97316", padding: "10px", borderRadius: "8px", margin: "10px 0", color: "#fdba74", fontWeight: "bold", textAlign: "center" }}>
                  ❌ Indha order cancel seiyapattadhu
                </div>
              )}

              <p><b>Status:</b> <span style={{ color: order.status === "Cancelled" ? "#ef4444" : "#86efac", fontWeight: "bold" }}>{order.status}</span></p>
              <p><b>Name:</b> {order.customer?.name}</p>
              <p><b>Total KG:</b> {order.totalKg} KG</p>
              <p><b>Total:</b> ₹{order.totalAmount}</p>
              <p><b>Payment:</b> {order.customer?.payment}</p>

              <h3>Items</h3>
              {order.items?.map((item) => (
                <p key={item.id} style={{ marginLeft: "10px", borderLeft: "2px solid #22c55e", paddingLeft: "10px" }}>
                  {item.tamil} ({item.english}) - {item.kg} KG - ₹{item.price * item.kg}
                </p>
              ))}
            </div>
          ))}

          {searched && !loading && orders.length === 0 && (
            <p className="empty" style={{ textAlign: "center", marginTop: "20px" }}>
              இந்த phone number / Order ID-ku details edhum illa. Correct-a type pannungan.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrackOrder;