import Link from 'next/link'

type FeatureCardProps = {
  title: string
  description: string
  href: string
  color: 'blue' | 'green' | 'purple'
  badge: string
  locked: boolean
}

const colorMap = {
  blue: 'text-blue-600',
  green: 'text-green-600',
  purple: 'text-purple-600',
}

export default function FeatureCard({
  title,
  description,
  href,
  color,
  badge,
  locked,
}: FeatureCardProps) {
  const content = (
    <div
      className={`relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
        locked ? 'opacity-80' : ''
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {badge}
        </span>
        {locked ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
            로그인 필요
          </span>
        ) : (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            사용 가능
          </span>
        )}
      </div>

      <h3 className={`text-xl font-bold ${colorMap[color]}`}>{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>

      <div className="mt-6 text-sm font-semibold text-slate-800">
        {locked ? '로그인 후 이동' : '페이지 열기'}
      </div>

      {locked && (
        <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-slate-200" />
      )}
    </div>
  )

  if (locked) {
    return <Link href="/login">{content}</Link>
  }

  return <Link href={href}>{content}</Link>
}
