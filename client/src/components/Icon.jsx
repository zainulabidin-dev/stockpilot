// Inline SVG icons (stroke style, currentColor). No emoji, no icon font.
const PATHS = {
  gauge: "M4 14a8 8 0 1 1 16 0M12 14l4-4M3 18h18",
  box: "M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8",
  arrows: "M7 4v13M7 4L4 7M7 4l3 3M17 20V7M17 20l3-3M17 20l-3-3",
  truck: "M2 6h12v10H2zM14 10h4l3 3v3h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  alert: "M12 3L2 20h20L12 3zM12 10v5M12 18h.01",
  search: "M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM16 16l5 5",
  plus: "M12 5v14M5 12h14",
  download: "M12 4v11M7 11l5 5 5-5M4 20h16",
  edit: "M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 6.5l3 3",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  close: "M6 6l12 12M18 6L6 18",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
  coins: "M12 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM9.5 8.5c.6-.7 1.5-1 2.5-1 1.4 0 2.5.8 2.5 1.8 0 2.6-5 1.4-5 3.9 0 1 .9 1.8 2.5 1.8 1 0 1.9-.4 2.5-1M12 6v12",
  check: "M4 12.5l5 5L20 6.5",
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name] || PATHS.box} />
    </svg>
  );
}
