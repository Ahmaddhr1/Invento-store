"use client";
// The whole store couldn't be loaded (Invento unreachable, nothing saved yet).
export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", gap: 18, font: "17px/1.5 system-ui, sans-serif", background: "#faf9f5", color: "#141413" }}>
        <p style={{ margin: 0 }}>The store is taking a short break.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ font: "inherit", padding: "12px 24px", borderRadius: 999, border: 0, background: "#141413", color: "#fff" }}>Try again</button>
      </body>
    </html>
  );
}
