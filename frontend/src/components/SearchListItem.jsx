import MarqueeTitle from "./MarqueeTitle";

export default function SearchListItem({ item, OptionsElement }) {
  return (
    <li className="flex w-full gap-2 p-2 overflow-hidden border-b rounded-2xl bg-black/60 border-white/50">
      <div
        className="w-1/4"
        style={{
          background: `url('${item.thumbnail}')`,
          backgroundSize: "contain",
        }}
      ></div>
      <div className="w-3/4 min-w-0">
        <MarqueeTitle title={item.title} />
        <p className="text-xs text-white/80">{item.channelTitle}</p>
      </div>

      {<OptionsElement video={item} />}
    </li>
  );
}
