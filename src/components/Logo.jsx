// The app's logo: a wedding card tied with a lavender ribbon, a red heart where
// the ribbon crosses, on forest green. The same drawing as
// public/icons/icon.svg, which every home-screen and Android icon is made from.
export default function Logo({ className }) {
  return (
    <svg className={className} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="120" fill="#034F46" />
      <rect x="72" y="152" width="368" height="224" rx="24" fill="#FFFFEB" />
      <rect x="232" y="152" width="48" height="224" fill="#F0D7FF" />
      <rect x="72" y="240" width="368" height="48" fill="#F0D7FF" />
      <path d="M256 316 l-49.6-47.2 a31.2 31.2 0 0 1 49.6-37.6 31.2 31.2 0 0 1 49.6 37.6z" fill="#E03A3E" />
    </svg>
  )
}
