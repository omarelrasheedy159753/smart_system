import { useEffect, useId, useState } from 'react';
import { Check, ChevronDown, MapPin, Search } from 'lucide-react';
import { CAPITAL_PLACES, searchCapitalPlaces } from '../utils/capitalPlaces';

export default function ServiceAddressSelect({ value, onChange }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [invalid, setInvalid] = useState(false);
  const selected = CAPITAL_PLACES.find((place) => place.id === value);
  const options = searchCapitalPlaces(query);

  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, id]);

  function choose(place) {
    onChange(place.id);
    setQuery('');
    setInvalid(false);
    setOpen(false);
    setActive(-1);
  }

  function keyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActive((index) => {
        if (!options.length) return -1;
        if (index < 0) return event.key === 'ArrowDown' ? 0 : options.length - 1;
        return (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
      });
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (active >= 0 && options[active]) choose(options[active]);
      else if (options.length === 1) choose(options[0]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="relative" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setQuery(''); }
    }}>
      <label htmlFor={`${id}-input`} className="block text-xs font-medium text-gray-700 mb-1">Service address</label>
      <div className="relative">
        <Search size={15} className="absolute left-3 top-3 text-gray-400 pointer-events-none" />
        <input id={`${id}-input`} role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-list`}
          aria-activedescendant={open && active >= 0 ? `${id}-option-${active}` : undefined}
          aria-describedby={`${id}-hint`} aria-invalid={invalid} aria-required="true" required
          autoComplete="off" value={open ? query || selected?.label || '' : selected?.label || ''}
          placeholder={selected && open ? selected.label : 'Search R2, R3, district or landmark'}
          onFocus={() => { setOpen(true); setQuery(''); setActive(-1); }}
          onChange={(event) => { setQuery(event.target.value); onChange(''); setOpen(true); setActive(-1); setInvalid(false); }}
          onKeyDown={keyDown}
          onInvalid={(event) => { event.preventDefault(); setInvalid(true); setOpen(true); event.currentTarget.focus(); }}
          className={`w-full border rounded-lg pl-9 pr-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 ${invalid ? 'border-red-300' : 'border-gray-200'}`} />
        <button type="button" tabIndex={-1} aria-label="Show service locations" onMouseDown={(event) => event.preventDefault()}
          onClick={() => { setOpen((current) => !current); setQuery(''); document.getElementById(`${id}-input`)?.focus(); }}
          className="absolute right-2 top-2.5 text-gray-400"><ChevronDown size={18} /></button>
      </div>
      {open && <div className="absolute top-full left-0 right-0 z-20 mt-1 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden">
        <p className="px-3 py-2 text-[11px] text-gray-500 border-b border-gray-100">New Administrative Capital</p>
        <ul id={`${id}-list`} role="listbox" aria-label="New Administrative Capital service locations" className="max-h-64 overflow-y-auto py-1">
          {options.map((place, index) => <li key={place.id} role="presentation">
            {(index === 0 || place.group !== options[index - 1].group) && <p role="presentation" className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">{place.group}</p>}
            <button type="button" id={`${id}-option-${index}`} role="option" aria-selected={place.id === value} tabIndex={-1}
              onMouseDown={(event) => event.preventDefault()} onMouseEnter={() => setActive(index)} onClick={() => choose(place)}
              className={`w-full text-left flex items-start gap-2 px-3 py-2.5 ${active === index ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
              <MapPin size={14} className="text-blue-500 shrink-0 mt-0.5" />
              <span className="min-w-0 flex-1"><span className="block text-xs font-medium text-gray-800">{place.label}</span><span lang="ar" dir="rtl" className="block text-[11px] text-gray-400 mt-0.5 text-left">{place.arabic}</span></span>
              {place.id === value && <Check size={14} className="text-blue-600 shrink-0" />}
            </button>
          </li>)}
          {!options.length && <li role="presentation" className="px-3 py-5 text-xs text-gray-500">No matching location. Try R2, R3 or a district name.</li>}
        </ul>
      </div>}
      <p id={`${id}-hint`} className={`mt-1 text-[11px] ${invalid ? 'text-red-600' : 'text-gray-400'}`}>{invalid ? 'Choose a location from the list.' : 'Choose a New Capital district or landmark. Search in English or Arabic.'}</p>
    </div>
  );
}
