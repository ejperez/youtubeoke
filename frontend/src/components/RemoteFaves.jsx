export default function RemoteFaves({ isActive }) {
  return <div className={`px-2 ${isActive ? "" : "hidden"}`}>Hello</div>;
}
