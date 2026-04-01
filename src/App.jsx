import { useState, useRef } from "react";

export default function TextVacuum() {
  const [fragments, setFragments] = useState([]);
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const [processing, setProcessing] = useState(false);
  const fileRef = useRef(null);

  const totalChars = fragments.reduce((s, f) => s + f.length, 0);

  const fileToBase64 = (file) =>
    new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result.split(",")[1]);
      r.onerror = rej;
      r.readAsDataURL(file);
    });

  const extractText = async (base64, mediaType) => {
    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
            { type: "text", text: "Extract ALL readable text from this screenshot. Exclude UI elements like buttons, nav bars, timestamps. Return ONLY the content text. If none, return [NO TEXT]" }
          ]
        }]
      })
    });
    const data = await resp.json();
    const text = data.content?.filter(b => b.type === "text").map(b => b.text).join("\n").trim();
    return text === "[NO TEXT]" ? "" : text;
  };

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setProcessing(true);
    setStatus("Processing...");

    try {
      for (const file of files) {
        if (file.type.startsWith("image/")) {
          setStatus(`Extracting text from ${file.name}...`);
          const b64 = await fileToBase64(file);
          const text = await extractText(b64, file.type);
          if (text) {
            setFragments(prev => [...prev, text]);
            setStatus(`Extracted ${text.length} chars`);
          } else {
            setStatus("No text found in image");
          }
        }
      }
    } catch (err) {
      setStatus("Error: " + err.message);
    }
    setProcessing(false);
  };

  const copyAll = async () => {
    if (!fragments.length) return;
    await navigator.clipboard.writeText(fragments.join("\n\n"));
    setCopied(true);
    setStatus("Copied!");
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{ background: "#0c0c14", color: "#e0e0e0", padding: 20, fontFamily: "system-ui, sans-serif" }}>

      <div style={{ fontFamily: "monospace", fontSize: 14, fontWeight: 700, color: "#666", marginBottom: 16 }}>
        TEXT <span style={{ color: "#a78bfa" }}>VACUUM</span>
        {fragments.length > 0 && (
          <span style={{ float: "right", fontSize: 11, color: "#555" }}>
            {fragments.length} sections · {totalChars} chars
          </span>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: "none" }}
        onChange={handleFiles}
      />

      <button
        onClick={() => fileRef.current?.click()}
        disabled={processing}
        style={{
          width: "100%",
          padding: "16px",
          border: "none",
          borderRadius: 14,
          background: processing ? "#4c1d95" : "linear-gradient(135deg, #6d28d9, #7c3aed, #a78bfa)",
          color: "#fff",
          fontSize: 16,
          fontWeight: 800,
          cursor: processing ? "wait" : "pointer",
          boxShadow: "0 4px 20px rgba(124,58,237,0.3)",
          marginBottom: 12,
          fontFamily: "inherit",
        }}
      >
        {processing ? "🌀 EXTRACTING..." : "📸 VACUUM SCREENSHOTS"}
      </button>

      {status && (
        <div style={{
          background: "rgba(167,139,250,0.1)",
          border: "1px solid rgba(167,139,250,0.2)",
          borderRadius: 8,
          padding: "8px 12px",
          fontSize: 13,
          color: "#c4b5fd",
          marginBottom: 12,
          textAlign: "center",
        }}>
          {status}
        </div>
      )}

      <div style={{
        border: "1.5px solid rgba(255,255,255,0.07)",
        borderRadius: 14,
        background: "rgba(255,255,255,0.02)",
        minHeight: 200,
        maxHeight: 400,
        overflowY: "auto",
        marginBottom: 12,
      }}>
        {fragments.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.2 }}>🌀</div>
            <div style={{ fontSize: 14, color: "#444", marginBottom: 4 }}>Upload screenshots to extract text</div>
            <div style={{ fontSize: 12, color: "#333" }}>Works across page breaks and app boundaries</div>
          </div>
        ) : (
          <div style={{ padding: 14, fontSize: 14, lineHeight: 1.7, color: "#ccc", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {fragments.map((frag, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                {i > 0 && <div style={{ borderTop: "1px solid rgba(167,139,250,0.1)", marginBottom: 12 }} />}
                {frag}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        <button
          onClick={() => { setFragments(prev => prev.slice(0, -1)); setStatus(""); }}
          disabled={!fragments.length}
          style={{
            flex: 0.3, padding: 10, border: "none", borderRadius: 10,
            background: "rgba(255,255,255,0.04)", color: fragments.length ? "#555" : "#222",
            fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: fragments.length ? "pointer" : "default",
          }}
        >Undo</button>
        <button
          onClick={copyAll}
          disabled={!fragments.length}
          style={{
            flex: 1, padding: 10, border: "none", borderRadius: 10,
            background: copied ? "#059669" : fragments.length ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.02)",
            color: copied ? "#fff" : fragments.length ? "#999" : "#282828",
            fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: fragments.length ? "pointer" : "default",
          }}
        >{copied ? "Copied!" : "Copy All"}</button>
        <button
          onClick={() => { setFragments([]); setStatus(""); }}
          disabled={!fragments.length}
          style={{
            flex: 0.3, padding: 10, border: "none", borderRadius: 10,
            background: "rgba(255,255,255,0.04)", color: fragments.length ? "#555" : "#222",
            fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: fragments.length ? "pointer" : "default",
          }}
        >Clear</button>
      </div>
    </div>
  );
}
