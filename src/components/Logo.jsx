/** RouteSense mark: teal location circle with white ring and dot, amber arrow. */
export default function Logo({ size = 40, title = 'RouteSense' }) {
  return (
    <svg width={size * 2} height={size} viewBox="0 0 80 40" role="img" aria-label={title}>
      <circle cx="20" cy="20" r="18" fill="#0D9488" stroke="#fff" strokeWidth="2" />
      <circle cx="20" cy="20" r="6.5" fill="#fff" />
      <path d="M46 16h18V8l14 12-14 12v-8H46z" fill="#F59E0B" />
    </svg>
  );
}
