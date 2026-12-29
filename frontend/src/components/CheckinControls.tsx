import { Minus, Plus } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { Input } from '@/components/ui/Input'

type StepperProps = Pick<ComponentProps<typeof Input>, 'label' | 'hint' | 'error' | 'name' | 'onBlur' | 'ref'> & {
  label: string
  value: number
  onChange: (value: number) => void
  unit: string
  min: number
  max: number
  step: number
  increment: number
}

export function CheckinStepper({ value, onChange, label, unit, increment, step, min, max, hint, error, ...field }: StepperProps) {
  const id = useId()
  const valid = Number.isFinite(value)
  const actionUnit = unit === 'dari 10' ? 'poin' : unit
  function changeBy(delta: number) {
    const next = (valid ? value : min) + delta
    onChange(Math.max(min, Math.min(max, next)))
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="flex items-center justify-between gap-2 text-sm font-bold">
        {label}<span className="font-medium text-text-secondary">{unit}</span>
      </label>
      <div className="check-stepper">
        <button type="button" aria-label={`Kurangi ${label.toLowerCase()} ${increment} ${actionUnit}`}
          disabled={valid && value <= min} onClick={() => changeBy(-increment)}>
          <Minus size={19} aria-hidden />
        </button>
        <Input {...field} id={id} type="number" min={min} max={max} step={step}
          inputMode={step < 1 ? 'decimal' : 'numeric'} required
          value={valid ? value : ''} onChange={event => onChange(event.target.valueAsNumber)}
          aria-invalid={!!error} aria-describedby={`${id}-description`}
          className="text-center text-lg font-extrabold" />
        <button type="button" aria-label={`Tambah ${label.toLowerCase()} ${increment} ${actionUnit}`}
          disabled={valid && value >= max} onClick={() => changeBy(increment)}>
          <Plus size={19} aria-hidden />
        </button>
      </div>
      <p id={`${id}-description`} role={error ? 'alert' : undefined}
        className={error ? 'text-sm text-red-800' : 'text-sm text-text-secondary'}>{error ?? hint}</p>
    </div>
  )
}

export function FatigueScale({ value, onChange, error, ...field }: Pick<StepperProps, 'value' | 'onChange' | 'name' | 'error' | 'onBlur'>) {
  const id = useId()
  return (
    <fieldset aria-describedby={id} className="space-y-2">
      <legend className="text-sm font-bold">Tingkat kelelahan</legend>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map(level => (
          <label key={level} className="effort-choice">
            <input {...field} className="sr-only" type="radio" value={level}
              checked={value === level} onChange={() => onChange(level)} />
            <span>{level}</span>
          </label>
        ))}
      </div>
      <p id={id} role={error ? 'alert' : undefined}
        className={error ? 'text-sm text-red-800' : 'flex justify-between text-sm text-text-secondary'}>
        {error ?? <><span>1 · Sangat bugar</span><span>5 · Sangat lelah</span></>}
      </p>
    </fieldset>
  )
}
