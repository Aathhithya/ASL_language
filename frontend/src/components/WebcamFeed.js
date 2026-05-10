import React, { useEffect, useRef, useState } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

function WebcamFeed({ onDetection, continuous = false }) {
  const imgRef = useRef(null);
  const lastSign = useRef(null);
  const [isCameraOn, setIsCameraOn] = useState(false);

  // Poll /detect/current_sign every second to bubble up detections
  useEffect(() => {
    if (!isCameraOn) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API}/detect/current_sign`);
        const data = await res.json();
        
        if (continuous) {
          // Always bubble up, even if it's the same sign or null
          onDetection && onDetection({ sign: data.sign, confidence: data.confidence });
        } else {
          // Game mode: only bubble up on change
          if (data.sign && data.sign !== lastSign.current) {
            lastSign.current = data.sign;
            onDetection && onDetection({ sign: data.sign, confidence: data.confidence });
          }
        }
      } catch {
        // backend not ready yet — ignore
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [onDetection, isCameraOn]);

  return (
    <div className="card webcam-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <p className="label" style={{ margin: 0 }}>Live Feed</p>
        <button 
          onClick={() => setIsCameraOn(!isCameraOn)} 
          style={{ padding: '8px 16px', background: isCameraOn ? '#ff4d4f' : '#4caf50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {isCameraOn ? "Turn Camera OFF" : "Turn Camera ON"}
        </button>
      </div>
      
      {isCameraOn ? (
        <img
          ref={imgRef}
          src={`${API}/detect/video`}
          alt="ASL webcam detection"
          className="webcam-img"
          style={{ width: '100%', borderRadius: '8px' }}
        />
      ) : (
        <div style={{ width: '100%', height: '480px', background: '#222', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888' }}>
          Camera is currently OFF
        </div>
      )}
    </div>
  );
}

export default WebcamFeed;