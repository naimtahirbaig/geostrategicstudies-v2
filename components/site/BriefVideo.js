// Video version of a brief. Browsers only allow autoplay when the video starts muted.
export default function BriefVideo({ youtube, rumble, title }) {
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
