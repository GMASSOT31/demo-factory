// Emblème d'Ākāzha (arche et soleil) redessiné en SVG, et QR code.
import qrcode from 'qrcode-generator'

export function Logo({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 80 96" width={(size * 80) / 96} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-label="Ākāzha">
      <path d="M16 82V38a24 24 0 0 1 48 0v44" />
      <path d="M10 88h60M16 82h48" />
      <path d="M29 56a11 11 0 0 1 22 0Z" fill="currentColor" stroke="none" />
      {[-64, -38, -13, 13, 38, 64].map((a) => { const r = (a * Math.PI) / 180; return <path key={a} d={`M${40 + Math.sin(r) * 14} ${56 - Math.cos(r) * 14}L${40 + Math.sin(r) * (a % 2 ? 36 : 34)} ${56 - Math.cos(r) * 36}`} strokeWidth="1.8" /> })}
      <path d="M16 56h13M51 56h13M16 64h48M16 72h20M44 72h20" strokeWidth="1.8" />
    </svg>
  )
}

export function Qr({ value, size = 160 }: { value: string; size?: number }) {
  const qr = qrcode(0, 'M'); qr.addData(value); qr.make()
  const n = qr.getModuleCount()
  let d = ''
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`
  return <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width={size} height={size} className="rounded-xl bg-white" shapeRendering="crispEdges"><path d={d} fill="#1c1611" /></svg>
}
