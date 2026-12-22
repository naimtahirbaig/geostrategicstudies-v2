// Video version of a brief. Browsers only allow autoplay when the video starts muted.
export default function BriefVideo({ youtube, rumble, video, title }) {
  // A copy on our own site plays even where the route to Rumble's video servers is unreliable.
  if (!youtube && video) return (
    <figure className="mt-10">
      <video src={video} poster={video.replace(/\.mp4$/, '.jpg')} controls playsInline preload="none" title={title} style={{ width: '100%', aspectRatio: '16 / 9', background: '#2B0A10' }} />
      {rumble && <figcaption className="ui text-[13px] text-muted mt-2">Also on <a className="underline" href="https://rumble.com/c/StrategicAffairs" target="_blank" rel="noopener noreferrer">Rumble</a>.</figcaption>}
    </figure>
  );
  // YouTube when the brief has one, otherwise the Rumble copy.
  const src = youtube
    ? `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&mute=1&playsinline=1&rel=0`
    : `https://rumble.com/embed/${rumble}/`;
  return (
    <figure className="mt-10">
      <div style={{ position: 'relative', aspectRatio: '16 / 9' }}>
        <iframe
          src={src}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
      </div>
      {youtube && <figcaption className="ui text-[13px] text-muted mt-2">The video starts without sound. Use the speaker button in the player to listen.</figcaption>}
    </figure>
  );
}
