import SongListItem from "./SongListItem";

export default function SongList({
  items,
  OptionsElement,
  emptyMessage = "No items",
}) {
  if (!items || (items && items.length === 0))
    return <div className="italic">{emptyMessage}</div>;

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
