import MarqueeTitle from "./MarqueeTitle";

export default function SongListItem({ item, OptionsElement }) {
  return (
    <li className="flex w-full gap-2 p-1 overflow-hidden">
      <div className="flex flex-col justify-center min-w-0 text-left">
        <MarqueeTitle title={item.title} />
        <p className="text-xs text-white/80">{item.channelTitle}</p>
      </div>

      {<OptionsElement video={item} />}
    </li>
  );
}
