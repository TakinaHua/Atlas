'use client';

import { useEffect, useRef, useState } from 'react';

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Reads yyyy/mm/dd or yyyy-mm-dd and returns an ISO date, or '' when it isn't a real date. */
function parseDate(text: string) {
  const match = /^\s*(\d{4})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*$/.exec(text);
  if (!match) return '';
  const [, year, month, day] = match;
  const iso = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : '';
}

const display = (iso: string) => (ISO.test(iso) ? iso.replaceAll('-', '/') : '');

/**
 * A date field that always reads yyyy/mm/dd, whatever the browser's language.
 * Native date inputs follow the browser locale (年/月/日 on a Chinese system),
 * so the visible field is text and the calendar button opens the native picker.
 */
export default function DateField({
  label,
  name,
  value,
  min,
  onChange,
}: {
  label: string;
  name: string;
  value: string;
  min?: string;
  onChange: (iso: string) => void;
}) {
  const [text, setText] = useState(display(value));
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  // Follow outside changes (the end date is seeded from the start date).
  useEffect(() => {
    setText((current) => (parseDate(current) === value ? current : display(value)));
  }, [value]);

  useEffect(() => {
    const field = input.current;
    if (!field) return;
    const parsed = parseDate(text);
    field.setCustomValidity(
      text.trim() && !parsed
        ? 'Enter a date as yyyy/mm/dd.'
        : parsed && min && parsed < min
          ? `Choose ${display(min)} or later.`
          : '',
    );
  }, [text, min]);

  function type(next: string) {
    setText(next);
    onChange(parseDate(next));
  }

  function openPicker() {
    const native = picker.current;
    if (!native) return;
    try {
      native.showPicker();
    } catch {
      native.focus();
    }
  }

  return (
    <div className="date-field">
      <label>
        {label}
        <span className="date-control">
          <input
            ref={input}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            required
            placeholder="yyyy/mm/dd"
            value={text}
            onChange={(event) => type(event.target.value)}
            onBlur={() => {
              const parsed = parseDate(text);
              if (parsed) setText(display(parsed));
            }}
          />
          <button
            type="button"
            className="date-picker-button"
            aria-label="Open calendar"
            onClick={openPicker}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
              <path d="M3 8.5h14M7 2.5v4M13 2.5v4" />
            </svg>
          </button>
        </span>
      </label>
      <input
        ref={picker}
        className="date-native-picker"
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        min={min}
        value={parseDate(text)}
        onChange={(event) => type(display(event.target.value))}
      />
      <input type="hidden" name={name} value={parseDate(text)} />
    </div>
  );
}
