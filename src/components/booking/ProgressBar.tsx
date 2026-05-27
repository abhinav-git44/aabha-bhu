import { Check } from 'lucide-react'

const STEPS = [
  { n: 1, label: 'Room & Dates' },
  { n: 2, label: 'Your Details' },
  { n: 3, label: 'Summary'      },
  { n: 4, label: 'Payment'      },
]

export default function ProgressBar({ current }: { current: number }) {
  return (
    <div className="w-full mb-10">
      <div className="flex items-center justify-between relative">
        {/* Connecting line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 -z-0">
          <div
            className="h-full bg-gradient-to-r from-primary to-gold transition-all duration-500"
            style={{ width: `${((current - 1) / (STEPS.length - 1)) * 100}%` }}
          />
        </div>

        {STEPS.map(({ n, label }) => {
          const done    = n < current
          const active  = n === current
          const pending = n > current

          return (
            <div key={n} className="flex flex-col items-center gap-2 z-10">
              {/* Circle */}
              <div
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm
                  transition-all duration-300
                  ${done   ? 'bg-primary text-white shadow-luxury'           : ''}
                  ${active ? 'bg-gold   text-white shadow-gold ring-4 ring-gold/20 scale-110' : ''}
                  ${pending? 'bg-white  text-gray-400 border-2 border-gray-200' : ''}
                `}
              >
                {done ? <Check size={16} strokeWidth={3} /> : n}
              </div>
              {/* Label */}
              <span
                className={`text-xs font-medium tracking-wide hidden sm:block transition-colors ${
                  active  ? 'text-gold'     :
                  done    ? 'text-primary'  :
                  'text-gray-400'
                }`}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Mobile: show current step name */}
      <p className="sm:hidden text-center text-sm font-medium text-gold mt-3">
        Step {current} of {STEPS.length} — {STEPS[current - 1].label}
      </p>
    </div>
  )
}
