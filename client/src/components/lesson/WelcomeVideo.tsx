import { useEffect, useRef, useState } from "react";
import { Play, Volume2 } from "lucide-react";
import { videoUrl } from "@/lib/media";

const welcomeVideoUrl = videoUrl("welcome-from-stacks.mp4");
const welcomeWebmUrl = videoUrl("welcome-from-stacks.webm");

export function WelcomeVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let active = true;
    video.muted = true;
    void video.play().catch(() => {
      if (active) setBlocked(true);
    });
    return () => {
      active = false;
      video.pause();
    };
  }, []);

  const enableSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setMuted(false);
  };

  const play = () => {
    void videoRef.current?.play().then(() => setBlocked(false)).catch(() => {
      setBlocked(true);
    });
  };

  return (
    <div className="w-full" data-testid="player-welcome-video">
      <div className="relative overflow-hidden rounded-[14px] bg-black">
        <video
          ref={videoRef}
          className="block aspect-video w-full object-contain"
          autoPlay
          muted
          playsInline
          controls
          preload="auto"
          aria-label="The Language of Money chapter introduction"
          onPlaying={() => setBlocked(false)}
          onVolumeChange={() => setMuted(videoRef.current?.muted ?? true)}
          onError={() => setFailed(true)}
          data-testid="video-welcome"
        >
          <source src={welcomeWebmUrl} type="video/webm" />
          <source src={welcomeVideoUrl} type="video/mp4" />
          Your browser does not support video playback.
        </video>
      </div>
      {failed ? (
        <p className="mt-2 text-[14px] text-[#a1402f]" role="alert">
          The welcome video could not be loaded.{" "}
          <button type="button" className="font-semibold underline" onClick={() => {
            setFailed(false);
            videoRef.current?.load();
            play();
          }}>Try again</button>
        </p>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-[14px] text-[#4b5060]">
          {blocked && (
            <button type="button" onClick={play} className="inline-flex items-center gap-1.5 font-medium text-[#3c5ea8]" data-testid="button-welcome-play">
              <Play className="h-4 w-4" /> Play video
            </button>
          )}
          {muted && (
            <button type="button" onClick={enableSound} className="inline-flex items-center gap-1.5 font-medium text-[#3c5ea8]" data-testid="button-welcome-unmute">
              <Volume2 className="h-4 w-4" /> Turn sound on
            </button>
          )}
        </div>
      )}
    </div>
  );
}
