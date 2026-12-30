import { Button, InputGroup, Slider } from '@heroui/react';
import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { useLocale } from './locale';

export const Icon = ({ name, className = '' }: { name: string; className?: string }) => (
  <i className={`fa-solid fa-${name} ${className}`} aria-hidden />
);

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-separator pb-5 last:border-0 last:pb-0">
      <h2 className="text-sm font-medium">{title}</h2>
      {children}
    </section>
  );
}

interface ControlProps {
  label: string;
  value: number;
  /** The value from before the editor was opened. */
  saved?: number | undefined;
  onChange: (value: number) => void;
}

/** The label, and a button that goes back to the saved value once it was changed. */
function ControlLabel({ label, value, saved, onChange, children }: ControlProps & { children?: ReactNode }) {
  const { editor } = useLocale();

  return (
    <div className="flex h-5 items-center gap-2 text-xs">
      <span className="truncate text-muted">{label}</span>
      {saved !== undefined && saved !== value && (
        <button
          type="button"
          className="flex shrink-0 items-center gap-1 rounded-sm px-1 text-accent tabular-nums outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus"
          aria-label={`${editor.undo}: ${label}, ${saved}`}
          onClick={() => onChange(saved)}
        >
          <Icon name="rotate-left" className="text-[0.6rem]" />
          {saved}
        </button>
      )}
      <span className="ms-auto shrink-0 tabular-nums">{children}</span>
    </div>
  );
}

/** Steps through numbered styles, and starts over at the end. */
export function Stepper(props: ControlProps & { min: number; max: number }) {
  const { label, value, min, max, onChange } = props;
  const [draft, setDraft] = useState<string | null>(null);
  const isDisabled = max <= min;

  const step = (amount: number) => {
    const next = value + amount;
    setDraft(null);
    onChange(next < min ? max : next > max ? min : next);
  };

  const type = (text: string) => {
    if (!/^-?\d*$/.test(text)) return;
    setDraft(text);

    const next = parseInt(text);
    if (next >= min && next <= max) onChange(next);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const amount = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!amount || isDisabled) return;
    event.preventDefault();
    step(amount);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <ControlLabel {...props}>
        <span className="text-muted">/ {Math.max(min, max)}</span>
      </ControlLabel>
      <InputGroup fullWidth variant="secondary">
        <InputGroup.Prefix className="px-0">
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={`${label} −1`}
            isDisabled={isDisabled}
            onPress={() => step(-1)}
          >
            <Icon name="chevron-left" className="text-xs" />
          </Button>
        </InputGroup.Prefix>
        <InputGroup.Input
          className="min-w-0 px-0 text-center tabular-nums"
          inputMode="numeric"
          aria-label={label}
          disabled={isDisabled}
          value={draft ?? String(value)}
          onChange={(event) => type(event.target.value)}
          onFocus={(event) => event.target.select()}
          onBlur={() => setDraft(null)}
          onKeyDown={onKeyDown}
        />
        <InputGroup.Suffix className="px-0">
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={`${label} +1`}
            isDisabled={isDisabled}
            onPress={() => step(1)}
          >
            <Icon name="chevron-right" className="text-xs" />
          </Button>
        </InputGroup.Suffix>
      </InputGroup>
    </div>
  );
}

export function Range(props: ControlProps & { min: number; max: number; factor: number }) {
  const { label, value, min, max, factor, onChange } = props;

  return (
    <div className="flex flex-col gap-1">
      <ControlLabel {...props}>{value}</ControlLabel>
      <Slider
        className="w-full"
        aria-label={label}
        value={value}
        minValue={min}
        maxValue={max}
        step={factor}
        onChange={(next) => onChange(Number((next as number).toFixed(2)))}
      >
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider>
    </div>
  );
}

export function Swatches(props: Omit<ControlProps, 'value'> & { value?: number | undefined; colors: number[][] }) {
  const { label, value = 0, colors, onChange } = props;

  return (
    <div className="flex flex-col gap-1.5">
      <ControlLabel {...props} value={value} />
      <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-1" role="group" aria-label={label}>
        {colors.map((color, index) => (
          <button
            key={index}
            type="button"
            aria-label={`${label} ${index}`}
            aria-pressed={index === value}
            className="aspect-square rounded-sm ring-offset-1 ring-offset-overlay outline-none hover:scale-110 focus-visible:ring-2 focus-visible:ring-focus aria-pressed:ring-2 aria-pressed:ring-foreground"
            style={{ backgroundColor: `rgb(${color.join(',')})` }}
            onClick={() => onChange(index)}
          />
        ))}
      </div>
    </div>
  );
}
