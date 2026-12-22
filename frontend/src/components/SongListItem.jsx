import MarqueeTitle from "./MarqueeTitle";

export default function SongListItem({ item, OptionsElement }) {
  return (
    <li className="flex w-full gap-2 p-2 overflow-hidden border-b rounded-2xl bg-black/60 border-white/50">
      <div className="flex flex-col justify-center w-3/4 min-w-0 text-left">
        <MarqueeTitle title={item.title} />
        <p className="text-xs text-white/80">{item.channelTitle}</p>
      </div>

      {<OptionsElement video={item} />}
    </li>
  );
}
