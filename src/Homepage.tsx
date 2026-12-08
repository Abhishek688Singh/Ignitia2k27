import DrawingPreloader from "./pages/components/drawingPreloader/DrawingPreloader";
import useOverlayStore from "./utils/store";
import LandingRevamp from "./pages/landingRevamp/LandingRevamp";
import { Helmet } from "react-helmet";
import bgMusic from "/sounds/bg-music2.mp3";
import { useRef } from "react";

export default function Homepage({
  goToPage,
}: {
  goToPage: (path: string) => void;
}) {
  const removeGif = useOverlayStore((state) => state.removeGif);
  const audioRef = useRef<HTMLAudioElement>(null);
  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (audioRef.current.paused) {
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
  };
  const playMusic = () => {
    if (audioRef.current) {
      audioRef.current.play();
    }
  };
  return (
    <div>
      <Helmet>
        <title>IGNITIA | ANTARA — The Liminal Accord</title>
        <meta
          name="description"
          content="IGNITIA presents ANTARA — The Liminal Accord. Where the petal learns to compute, and the circuit learns to bloom."
        />
        <meta
          property="og:title"
          content="IGNITIA | ANTARA — The Liminal Accord"
        />
        <meta
          property="og:description"
          content="Where the petal learns to compute, and the circuit learns to bloom."
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="IGNITIA | ANTARA" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="IGNITIA | ANTARA — The Liminal Accord"
        />
        <meta
          name="twitter:description"
          content="Where the petal learns to compute, and the circuit learns to bloom."
        />
      </Helmet>
      <div
        style={
          removeGif ? { display: "none" } : { zIndex: 50, position: "relative" }
        }
      >
        <DrawingPreloader onEnter={playMusic} />
      </div>
      <audio
        src={bgMusic}
        loop
        ref={(el) => {
          audioRef.current = el;
          if (el) el.volume = 0.2;
        }}
      />
      <div style={{ zIndex: 100, position: "relative" }}>
        <LandingRevamp
          goToPage={goToPage}
          onToggle={toggleMusic}
          audioRef={audioRef}
        />
      </div>
    </div>
  );
}
