import MarqueeTitle from "./MarqueeTitle";

export default function SearchListItem({ item, OptionsElement }) {
  return (
    <li className="flex gap-2 relative rounded-2xl bg-black/60 w-full p-2 overflow-hidden border-b border-white/50">
      <div className="relative w-1/4">
        <img
          src={item.thumbnail}
          className="w-full"
          loading="lazy"
          width="120"
          height="90"
          alt={item.title}
        />
      </div>
      <div className="w-3/4 text-left min-w-0">
        <MarqueeTitle title={item.title} />
        <em className="line-clamp-1 text-xs">{item.channelTitle}</em>
      </div>

      {<OptionsElement video={item} />}
    </li>
  );
}
