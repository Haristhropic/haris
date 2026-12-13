import {ImageResponse} from "next/og";

export const alt = "Rahmad Haris — Cloud & DevOps Engineer";
export const size = {width: 1200, height: 630};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "#171717",
        color: "#f2f2f0",
        fontFamily: "Helvetica, Arial, sans-serif",
      }}
    >
      <div style={{fontSize: 28, letterSpacing: 6, textTransform: "uppercase", color: "#a9a9a9"}}>
        Cloud &amp; DevOps Engineer
      </div>
      <div style={{fontSize: 110, fontWeight: 700, marginTop: 24, letterSpacing: -2}}>Rahmad Haris</div>
      <div style={{fontSize: 30, marginTop: 28, color: "#d8d8d5"}}>www.harisabdil.web.id</div>
    </div>,
    {width: 1200, height: 630},
  );
}
