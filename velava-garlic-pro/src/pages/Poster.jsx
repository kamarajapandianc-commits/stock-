import { useState } from "react";
import { Link } from "react-router-dom";

function Poster() {
  const [lang, setLang] = useState("ta"); // "ta" for Tamil, "en" for English
  const [screenshotMode, setScreenshotMode] = useState(false);

  const toggleLang = () => setLang(lang === "ta" ? "en" : "ta");
  const toggleScreenshotMode = () => setScreenshotMode(!screenshotMode);

  return (
    <div className="posterPage" style={{
      background: "#07111f",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: screenshotMode ? "0" : "30px 20px",
      fontFamily: "system-ui, -apple-system, sans-serif"
    }}>
      {/* Control Bar (hidden in screenshot mode) */}
      {!screenshotMode && (
        <div className="controlBar" style={{
          display: "flex",
          gap: "12px",
          marginBottom: "25px",
          width: "100%",
          maxWidth: "500px",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <Link to="/" style={{ color: "#86efac", fontWeight: "bold", textDecoration: "none" }}>← Home</Link>
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={toggleLang} style={{
              background: "#334155",
              color: "white",
              border: "none",
              padding: "10px 16px",
              borderRadius: "10px",
              fontWeight: "bold",
              cursor: "pointer"
            }}>
              🌐 {lang === "ta" ? "Switch to English" : "தமிழ் பதிப்பிற்கு மாறவும்"}
            </button>
            <button onClick={toggleScreenshotMode} style={{
              background: "#22c55e",
              color: "white",
              border: "none",
              padding: "10px 16px",
              borderRadius: "10px",
              fontWeight: "bold",
              cursor: "pointer"
            }}>
              📸 Screenshot Mode
            </button>
          </div>
        </div>
      )}

      {/* Screenshot Mode Tip (hidden in screenshot mode) */}
      {!screenshotMode && (
        <p style={{ color: "#9ca3af", fontSize: "14px", margin: "0 0 20px 0", textAlign: "center" }}>
          💡 Tip: Click **Screenshot Mode** to hide controls. Take a screenshot (Windows: <b>Win + Shift + S</b>) to share on WhatsApp & Instagram!
        </p>
      )}

      {/* Poster Body */}
      <div 
        className="socialPoster" 
        onClick={screenshotMode ? toggleScreenshotMode : undefined} 
        style={{
          width: "100%",
          maxWidth: "500px",
          aspectRatio: "1/1", // Square format ideal for Instagram/WhatsApp Status
          background: "linear-gradient(135deg, #064e3b, #022c22, #07111f)",
          borderRadius: screenshotMode ? "0" : "30px",
          border: screenshotMode ? "none" : "3px solid #22c55e",
          padding: "40px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: screenshotMode ? "none" : "0 20px 50px rgba(0, 0, 0, 0.5)",
          position: "relative",
          overflow: "hidden",
          cursor: screenshotMode ? "pointer" : "default"
        }}
      >
        {/* Decorative Circles */}
        <div style={{
          position: "absolute",
          top: "-50px",
          right: "-50px",
          width: "200px",
          height: "200px",
          borderRadius: "50%",
          background: "rgba(34, 197, 94, 0.1)",
          filter: "blur(40px)",
          pointerEvents: "none"
        }}></div>
        <div style={{
          position: "absolute",
          bottom: "-50px",
          left: "-50px",
          width: "250px",
          height: "250px",
          borderRadius: "50%",
          background: "rgba(34, 197, 94, 0.08)",
          filter: "blur(50px)",
          pointerEvents: "none"
        }}></div>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <span style={{ fontSize: "52px" }}>🧄</span>
          <div>
            <h1 style={{
              margin: 0,
              fontSize: lang === "ta" ? "24px" : "28px",
              color: "#86efac",
              fontWeight: "900",
              textTransform: "uppercase",
              letterSpacing: "1px"
            }}>
              {lang === "ta" ? "வேலவா பூண்டு மொத்த நிலையம்" : "Velava Garlic Wholesale"}
            </h1>
            <p style={{
              margin: 0,
              fontSize: "13px",
              color: "#cbd5e1",
              textTransform: "uppercase",
              letterSpacing: "1.5px",
              fontWeight: "bold"
            }}>
              {lang === "ta" ? "மதுரை • மொத்த வியாபாரம்" : "Madurai • Wholesale Garlic"}
            </p>
          </div>
        </div>

        {/* Main Offer Headline */}
        <div style={{ margin: "25px 0" }}>
          <div style={{
            background: "#22c55e",
            color: "white",
            display: "inline-block",
            padding: "6px 14px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: "900",
            textTransform: "uppercase",
            marginBottom: "12px",
            letterSpacing: "1px"
          }}>
            {lang === "ta" ? "கேஷ் ஆன் டெலிவரி" : "Cash on Delivery"}
          </div>
          <h2 style={{
            margin: 0,
            fontSize: lang === "ta" ? "32px" : "34px",
            lineHeight: "1.2",
            color: "white",
            fontWeight: "900",
            textShadow: "0 2px 10px rgba(0,0,0,0.3)"
          }}>
            {lang === "ta" 
              ? "மதுரை முழுவதும் மொத்த பூண்டு விற்பனை - கேஷ் ஆன் டெலிவரி!" 
              : "Premium Garlic Wholesale Supply - Cash on Delivery!"}
          </h2>
        </div>

        {/* Bullet Points */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          background: "rgba(255, 255, 255, 0.04)",
          padding: "18px 22px",
          borderRadius: "16px",
          border: "1px solid rgba(255, 255, 255, 0.08)"
        }}>
          {lang === "ta" ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", color: "#e5e7eb" }}>
                <span>✅</span> <b>1 கிலோ மற்றும் அதற்கு மேல் ஆர்டர் செய்யலாம் (1.5 KG-யும் கிடைக்கும்!)</b>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", color: "#e5e7eb" }}>
                <span>✅</span> <b>கேஷ் ஆன் டெலிவரி & UPI (GPay/PhonePe) வசதி உண்டு</b>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", color: "#e5e7eb" }}>
                <span>✅</span> <b>உயர்தர மலை பூண்டு & நாட்டு பூண்டு வகைகள்</b>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", color: "#e5e7eb" }}>
                <span>✅</span> <b>Orders from 1 KG & above (1.5 KG also accepted!)</b>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", color: "#e5e7eb" }}>
                <span>✅</span> <b>Cash on Delivery & UPI Payment Accepted</b>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "15px", color: "#e5e7eb" }}>
                <span>✅</span> <b>Premium Fresh Hill & Country Garlic Varieties</b>
              </div>
            </>
          )}
        </div>

        {/* Footer Contact Details */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "20px",
          borderTop: "2px solid rgba(255, 255, 255, 0.1)",
          paddingTop: "20px"
        }}>
          <div>
            <p style={{ margin: 0, fontSize: "12px", color: "#cbd5e1", textTransform: "uppercase" }}>
              {lang === "ta" ? "ஆர்டர் செய்ய தொடர்பு கொள்ளவும்" : "Contact Us to Order Now"}
            </p>
            <h3 style={{ margin: "4px 0 0 0", fontSize: "28px", color: "#22c55e", fontWeight: "900" }}>
              📞 7708399630
            </h3>
          </div>
          <div style={{
            background: "#064e3b",
            color: "#86efac",
            padding: "10px 16px",
            borderRadius: "12px",
            fontWeight: "bold",
            fontSize: "14px",
            border: "1px solid #22c55e"
          }}>
            {lang === "ta" ? "மதுரை மாநகரம்" : "Madurai City"}
          </div>
        </div>

        {/* Click to Exit Tip in Fullscreen */}
        {screenshotMode && (
          <div style={{
            position: "absolute",
            bottom: "10px",
            width: "100%",
            textAlign: "center",
            left: 0,
            fontSize: "10px",
            color: "rgba(255,255,255,0.4)"
          }}>
            Click anywhere to show controls again
          </div>
        )}
      </div>
    </div>
  );
}

export default Poster;
