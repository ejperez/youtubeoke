import SongListItem from "./SongListItem";

export default function SongList({ items, OptionsElement }) {
  if (!items || !items.length) return;

  return (
    <ul className="flex flex-col p-1 overflow-x-hidden divide-y divide-white/80 bg-black/50">
      {items.map((item) => (
        <SongListItem
          key={item.id + (item?.index || "")}
          item={item}
          OptionsElement={OptionsElement}
        />
      ))}
    </ul>
  );
}
