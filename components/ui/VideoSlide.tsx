"use client";

type VideoSlideProps = {
  src:       string;
  poster?:   string;
  className?: string;
};

export default function VideoSlide({ src, poster, className }: VideoSlideProps) {
  return (
    <video
      src={src}
      poster={poster}
      autoPlay
      loop
      muted
      playsInline
      className={className}
      style={{ objectFit: "cover", width: "100%", height: "100%" }}
    />
  );
}
