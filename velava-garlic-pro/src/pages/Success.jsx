import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";

function Success() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const q = query(collection(db, "orders"), where("orderId", "==", orderId));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setOrder(snap.docs[0].data());
        }
      } catch (err) {
        console.error("Error fetching order details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const getWhatsAppMessage = () => {
    if (!order) {
      return `Velava Garlic Wholesale order placed successfully. Order ID: ${orderId}`;
    }

    const itemsText = order.items
      ?.map((item) => `• ${item.tamil} (${item.english}) - ${item.kg} KG`)
      .join("\n");

    return (
      `*புதிய ஆர்டர் (New Order Placed)* 🧄\n\n` +
      `*Order ID:* ${order.orderId}\n` +
      `*Customer:* ${order.customer?.name}\n` +
      `*Phone:* ${order.customer?.phone}\n` +
      `*Address:* ${order.customer?.address}\n` +
      `*Landmark:* ${order.customer?.landmark || "-"}\n` +
      `*Delivery Date:* ${order.customer?.deliveryDate || "-"}\n` +
      `*Payment:* ${order.customer?.payment}\n\n` +
      `*Items:*\n${itemsText}\n\n` +
      `*Total KG:* ${order.totalKg} KG\n` +
      `*Total Amount:* ₹${order.totalAmount}`
    );
  };

  const ownerWhatsAppUrl = `https://wa.me/917708399630?text=${encodeURIComponent(getWhatsAppMessage())}`;

  return (
    <div className="successPage">
      <div className="successBox">
        <div className="successIcon">✅</div>
        <h1>Order Placed Successfully</h1>
        <p>Your Order ID</p>
        <h2>{orderId}</h2>

        <div style={{ background: "#064e3b", border: "1px solid #86efac", padding: "18px", borderRadius: "16px", margin: "20px 0", color: "#e5e7eb" }}>
          <h3 style={{ color: "#86efac", marginTop: 0 }}>⚠️ Seller-க்கு ஆர்டர் விபரங்களை அனுப்பவும்</h3>
          <p style={{ fontSize: "14px", lineHeight: "1.5", margin: "10px 0" }}>
            கீழே உள்ள பச்சை நிற **Send Details** பட்டனை கிளிக் செய்து, WhatsApp மூலமாக விற்பனையாளருக்கு உங்களது ஆர்டர் விபரங்களை அனுப்பவும்.
          </p>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={ownerWhatsAppUrl}
            style={{
              background: "#25d366",
              color: "white",
              padding: "14px 20px",
              borderRadius: "12px",
              fontWeight: "bold",
              fontSize: "15px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 6px 20px rgba(37, 211, 102, 0.35)",
              marginTop: "10px",
              textDecoration: "none"
            }}
          >
            💬 Send Details via WhatsApp
          </a>
        </div>

        <div className="successBtns" style={{ marginTop: "25px" }}>
          <Link to="/">Back to Home</Link>
          <Link to={`/track?id=${orderId}`}>Track Order</Link>
        </div>
      </div>
    </div>
  );
}

export default Success;