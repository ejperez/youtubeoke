import { QRCode } from "react-qr-code";

export default function RemoteQR({ isActive }) {
  return (
    <QRCode
      className={`absolute inset-0 place-self-center p-2 rounded-xl bg-white ${isActive ? "" : "hidden"}`}
      value={document.location.href}
    />
  );
}
