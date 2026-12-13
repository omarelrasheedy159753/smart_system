import { useCallback, useEffect, useRef, useState } from 'react';
import { MapPin, CheckCircle, AlertTriangle, Send, Home, Building2, Zap, Trash2, Trees, Lightbulb, Road, Wrench, ShieldAlert, Droplets, Loader2 } from 'lucide-react';
import LocationPicker from '../components/LocationPicker';
import IssueFilePicker from '../components/IssueFilePicker';
import { createCityIssue } from '../api/cityIssuesApi';
import { reverseGeocode, formatCoordinates, MAX_LOCATION_LENGTH } from '../utils/geocode';

const GEOCODE_MIN_GAP_MS = 1000;
const GEOCODE_DELAY_MS = 500;

const EMPTY_FORM = { title: '', description: '', location: '' };

function validate(form, pin) {
  const errors = {};
  if (form.title.trim().length < 3) errors.title = 'Enter a title of at least 3 characters.';
  if (form.description.trim().length < 10) errors.description = 'Describe the issue in at least 10 characters.';
  if (form.location.trim().length < 3) errors.location = 'Enter the address or pin it on the map.';
  if (!pin) errors.pin = 'Pin the exact location on the map.';
  return errors;
}

const SCOPES = [
  {
    id: 'city',
    label: 'City issue',
    desc: 'Roads, parks, public areas',
    icon: Building2,
    color: 'blue',
    categories: [
      { label: 'Roads & sidewalks', icon: Road },
      { label: 'Street lighting', icon: Lightbulb },
      { label: 'Parks & green spaces', icon: Trees },
      { label: 'Waste & recycling', icon: Trash2 },
      { label: 'Water & drainage', icon: Droplets },
      { label: 'Public safety', icon: ShieldAlert },
    ],
  },
  {
    id: 'home',
    label: 'Home issue',
    desc: 'Your property or building',
    icon: Home,
    color: 'orange',
    categories: [
      { label: 'Electrical', icon: Zap },
      { label: 'Plumbing', icon: Droplets },
      { label: 'Heating & cooling', icon: Wrench },
      { label: 'Structural damage', icon: Building2 },
      { label: 'Pest control', icon: ShieldAlert },
      { label: 'Other home issue', icon: Home },
    ],
  },
];

const SCOPE_STYLES = {
  city: { ring: 'ring-blue-500 border-blue-500 bg-blue-50', icon: 'bg-blue-100 text-blue-600', pill: 'bg-blue-500' },
  orange: { ring: 'ring-orange-500 border-orange-500 bg-orange-50', icon: 'bg-orange-100 text-orange-600', pill: 'bg-orange-500' },
};

export default function ReportIssue() {
  const [scope, setScope] = useState('city');
  const [category, setCategory] = useState('Roads & sidewalks');
  const [form, setForm] = useState(EMPTY_FORM);
  const [pin, setPin] = useState(null);
  const [files, setFiles] = useState([]);
  const [lookingUp, setLookingUp] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const geocodeTimer = useRef(null);
  const geocodeAbort = useRef(null);
  const lastGeocodeAt = useRef(0);

  // Stop any pending address lookup when leaving the page
  useEffect(() => () => {
    clearTimeout(geocodeTimer.current);
    geocodeAbort.current?.abort();
  }, []);

  const setField = (field) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  // Pin moved: fill the Location field with the address of the pin
  const handlePinChange = useCallback((spot) => {
    setPin(spot);
    setErrors((errs) => ({ ...errs, pin: undefined, location: undefined }));
    setForm((f) => ({ ...f, location: formatCoordinates(spot) }));

    clearTimeout(geocodeTimer.current);
    geocodeAbort.current?.abort();
    setLookingUp(true);

    const wait = Math.max(GEOCODE_DELAY_MS, GEOCODE_MIN_GAP_MS - (Date.now() - lastGeocodeAt.current));
    geocodeTimer.current = setTimeout(async () => {
      const controller = new AbortController();
      geocodeAbort.current = controller;
      lastGeocodeAt.current = Date.now();
      const address = await reverseGeocode(spot, { signal: controller.signal });
      if (controller.signal.aborted) return;
      if (address) setForm((f) => ({ ...f, location: address }));
      setLookingUp(false);
    }, wait);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    const found = validate(form, pin);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const issue = await createCityIssue({
        title: form.title.trim(),
        category,
        description: form.description.trim(),
        location: form.location.trim().slice(0, MAX_LOCATION_LENGTH),
        latitude: pin.lat,
        longitude: pin.lng,
      }, files);
      setSubmitted(issue);
      setForm(EMPTY_FORM);
      setPin(null);
      setFiles([]);
      setErrors({});
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = (field) => `w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 ${errors[field] ? 'border-red-300' : 'border-gray-200'
    }`;

  return (
    <main className="min-h-screen bg-gray-50" aria-label="Report Issue">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Small reports. Real improvements.</h1>
            <p className="text-gray-500 text-sm mt-1">Tell us what needs attention. Your report goes directly to the right city team.</p>
          </div>
          <span className="text-xs text-gray-400">All fields marked * are required</span>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left form */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-4">Issue details</h3>
              <div className="space-y-4">
                {/* Issue title */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Issue title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={setField('title')}
                    maxLength={300}
                    placeholder="e.g. Pothole on Tahrir Street"
                    className={inputClass('title')}
                  />
                  {errors.title && <p className="text-[11px] text-red-600 mt-1">{errors.title}</p>}
                </div>

                {/* Scope selector */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-2">Issue type *</label>
                  <div className="grid grid-cols-2 gap-3">
                    {SCOPES.map((s) => {
                      const Icon = s.icon;
                      const active = scope === s.id;
                      const colorKey = s.id === 'city' ? 'city' : 'orange';
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => { setScope(s.id); setCategory(s.categories[0].label); }}
                          className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${active
                            ? s.id === 'city'
                              ? 'ring-2 ring-blue-400 border-blue-400 bg-blue-50'
                              : 'ring-2 ring-orange-400 border-orange-400 bg-orange-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}
                        >
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${active
                            ? s.id === 'city' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'
                            : 'bg-gray-100 text-gray-500'
                            }`}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <p className={`text-xs font-semibold ${active ? (s.id === 'city' ? 'text-blue-700' : 'text-orange-700') : 'text-gray-800'}`}>
                              {s.label}
                            </p>
                            <p className="text-[11px] text-gray-400">{s.desc}</p>
                          </div>
                          {active && (
                            <span className={`ml-auto w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${s.id === 'city' ? 'bg-blue-500' : 'bg-orange-500'
                              }`}>
                              <CheckCircle size={12} className="text-white" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Category — dynamic based on scope */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-2">Category *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {SCOPES.find(s => s.id === scope).categories.map((cat) => {
                      const CatIcon = cat.icon;
                      const active = category === cat.label;
                      return (
                        <button
                          key={cat.label}
                          type="button"
                          onClick={() => setCategory(cat.label)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all text-left ${active
                            ? scope === 'city'
                              ? 'border-blue-400 bg-blue-50 text-blue-700'
                              : 'border-orange-400 bg-orange-50 text-orange-700'
                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                          <CatIcon size={14} className={active ? '' : 'text-gray-400'} />
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Description *</label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={setField('description')}
                    maxLength={5000}
                    placeholder="What is the problem, and how long has it been there?"
                    className={`${inputClass('description')} resize-none`}
                  />
                  {errors.description && <p className="text-[11px] text-red-600 mt-1">{errors.description}</p>}
                </div>

                {/* Location */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Location *</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={form.location}
                      onChange={setField('location')}
                      maxLength={MAX_LOCATION_LENGTH}
                      placeholder="Pin it on the map, or type the address"
                      className={`${inputClass('location')} pl-9 pr-9`}
                    />
                    {lookingUp && (
                      <Loader2 size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 animate-spin" />
                    )}
                  </div>
                  {errors.location
                    ? <p className="text-[11px] text-red-600 mt-1">{errors.location}</p>
                    : <p className="text-[11px] text-gray-400 mt-1">Filled from the map pin. You can edit it.</p>}
                </div>

                {/* Photos upload */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Photos</label>
                  <IssueFilePicker files={files} onChange={setFiles} disabled={submitting} />
                </div>

                <p className="text-[11px] text-gray-400">Your name won't appear publicly on the report.</p>

                {submitError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700">
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-sm"
                >
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  {submitting ? 'Submitting...' : 'Submit report'}
                </button>
              </div>
            </div>

            {/* Help box */}
            <div className="rounded-xl p-4 text-sm text-gray-200" style={{ backgroundColor: '#1a2744' }}>
              <p className="font-semibold text-white text-sm mb-1">A better city, together.</p>
              <p className="text-gray-400 text-xs mb-2">Need a hand? We're here for you.</p>
              <a href="#" className="text-blue-400 text-xs hover:underline">Help &amp; support ↗</a>
            </div>
          </div>

          {/* Right map + status */}
          <div className="lg:col-span-2 space-y-3">
            <div className={`bg-white border rounded-xl shadow-sm p-4 ${errors.pin ? 'border-red-300' : 'border-gray-100'}`}>
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Pin the exact location *</h3>
              <LocationPicker value={pin} onChange={handlePinChange} />

              {pin ? (
                <div className="mt-2">
                  <p className="text-xs font-medium text-gray-700">
                    {lookingUp ? 'Finding the address...' : form.location || 'Pinned location'}
                  </p>
                  <p className="text-[11px] text-gray-400">{formatCoordinates(pin)}</p>
                </div>
              ) : (
                <p className={`text-[11px] mt-2 ${errors.pin ? 'text-red-600' : 'text-gray-400'}`}>
                  {errors.pin || 'Click the map, drag the pin, or use your current location.'}
                </p>
              )}
            </div>

            {/* Success box */}
            {submitted && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4" role="status">
                <div className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-green-800">Report submitted successfully</p>
                    <p className="text-xs text-green-700 mt-1">
                      Your reference is <strong>#{submitted.reference}</strong> ({submitted.issue_category}).
                      {' '}The city team will review it.
                    </p>
                    <p className="text-[11px] text-green-600 mt-1">
                      Saved at {submitted.location}
                    </p>
                    {submitted.images?.length > 0 && (
                      <p className="text-[11px] text-green-600 mt-1">
                        {submitted.images.length} {submitted.images.length === 1 ? 'file' : 'files'} attached.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Emergency warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
              <AlertTriangle size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-700">For emergencies, call 911</p>
                <p className="text-xs text-amber-600 mt-0.5">CityConnect is for non-emergency city issues only.</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
