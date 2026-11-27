import { QRCode } from "react-qr-code";

export default function PlayerHome({ playerID, remoteLink }) {
  return (
    <div className="flex flex-col h-full w-full justify-center">
      <div className="flex flex-col md:flex-row justify-center items-center gap-8 z-2 text-center md:text-left">
        <div>
          <h1 className="lg:text-7xl md:text-5xl text-4xl font-heading">
            Welcome <br />
            great singers!
          </h1>
          <p className="mt-2">
            Get your vocal cords ready and <br /> scan the QR code to search and
            play songs.
          </p>
        </div>
        <div className="shrink-0">
          <p className="mt-8 flex justify-center">
            <a
              href={remoteLink}
              target="_blank"
              title={`Click to open in a new tab (Player ID: ${playerID})`}
            >
              <QRCode className="p-2 rounded-xl bg-white" value={remoteLink} />
            </a>
          </p>
        </div>
      </div>

      <video
        className="fixed top-0 left-0 w-full h-full opacity-80 hidden md:block"
        autoPlay
        loop
        muted
      >
        <source src="/video.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
