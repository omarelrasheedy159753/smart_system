import CitizenLayout from '../layouts/CitizenLayout';
import { Bus, ChevronDown, Radio, AlertTriangle } from 'lucide-react';

const stops = [
  { name: 'Central Station', time: '9:33 AM', isStart: true },
  { name: 'Market Street', time: '9:36 AM' },
  { name: 'City Hall', time: '9:40 AM' },
  { name: 'Central Park', time: '9:44 AM' },
  { name: 'Riverside', time: '9:49 AM', isEnd: true },
];

export default function LiveTracking() {
  return (
    <CitizenLayout title="Live Transportation">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your city, in motion.</h1>
          </div>
          <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Live • updated 10 sec ago
          </div>
        </div>

        {/* Search bar */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              defaultValue="Search route, bus or stop"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
            />
          </div>
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200">
            <option>All routes</option>
            <option>Route 24</option>
            <option>Route 12</option>
            <option>Route 08</option>
          </select>
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200">
            <option>Near Central Station</option>
            <option>Near City Hall</option>
          </select>
        </div>

        {/* Two column */}
        <div className="grid grid-cols-5 gap-4">
          {/* Map area */}
          <div className="col-span-3">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden" style={{ height: 420 }}>
              <div className="relative w-full h-full map-grid">
                {/* Road lines */}
                <div className="absolute inset-0">
                  {/* Horizontal roads */}
                  <div className="absolute bg-white/70" style={{ top: '30%', left: 0, right: 0, height: 6, borderRadius: 2 }}></div>
                  <div className="absolute bg-white/70" style={{ top: '55%', left: 0, right: 0, height: 6, borderRadius: 2 }}></div>
                  <div className="absolute bg-white/70" style={{ top: '75%', left: 0, right: 0, height: 4, borderRadius: 2 }}></div>
                  {/* Vertical roads */}
                  <div className="absolute bg-white/70" style={{ left: '25%', top: 0, bottom: 0, width: 6, borderRadius: 2 }}></div>
                  <div className="absolute bg-white/70" style={{ left: '55%', top: 0, bottom: 0, width: 4, borderRadius: 2 }}></div>
                  <div className="absolute bg-white/70" style={{ left: '78%', top: 0, bottom: 0, width: 4, borderRadius: 2 }}></div>

                  {/* Blue bus route line */}
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 420" fill="none">
                    <path d="M 30 210 L 100 210 L 100 126 L 220 126 L 220 210 L 400 210"
                      stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8 3" />
                    {/* Stop dots */}
                    {[30, 100, 160, 220, 320].map((x, i) => (
                      <circle key={i} cx={x} cy={i === 1 || i === 3 ? (i === 1 ? 168 : 210) : 210}
                        cy={[210, 126, 126, 210, 210][i]}
                        r="6" fill="white" stroke="#3B82F6" strokeWidth="2.5" />
                    ))}
                    {/* Bus icon position */}
                    <rect x="140" y="112" width="22" height="16" rx="4" fill="#3B82F6" />
                    <text x="151" y="124" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">24</text>
                  </svg>

                  {/* Labels */}
                  <div className="absolute text-[10px] font-semibold text-gray-600 bg-white rounded px-1 py-0.5 shadow-sm" style={{ left: '5%', top: '52%' }}>Central Station</div>
                  <div className="absolute text-[10px] font-semibold text-gray-600 bg-white rounded px-1 py-0.5 shadow-sm" style={{ left: '54%', top: '28%' }}>Market St</div>
                  <div className="absolute text-[10px] font-semibold text-gray-600 bg-white rounded px-1 py-0.5 shadow-sm" style={{ left: '54%', top: '52%' }}>City Hall</div>
                  <div className="absolute text-[10px] font-semibold text-gray-600 bg-white rounded px-1 py-0.5 shadow-sm" style={{ right: '5%', top: '52%' }}>Riverside</div>
                </div>

                {/* Map label */}
                <div className="absolute top-3 left-3 bg-white/90 rounded-lg px-2.5 py-1.5 shadow-sm border border-gray-100">
                  <p className="text-xs font-semibold text-gray-700">Route 24 • Live</p>
                  <p className="text-[10px] text-gray-500">Central Station → Riverside</p>
                </div>
              </div>
            </div>

            {/* Delay warning */}
            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
              <AlertTriangle size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-semibold text-amber-700">Route 08 • Expect a 2-minute delay</span>
                <p className="text-xs text-amber-600 mt-0.5">Roadworks on University Road. All other routes are running on schedule.</p>
              </div>
            </div>
          </div>

          {/* Info panel */}
          <div className="col-span-2">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 space-y-4">
              {/* Route header */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-900">Route 24</h3>
                  <span className="text-xs text-green-600 font-medium flex items-center gap-1 bg-green-50 rounded-full px-2.5 py-0.5">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>On time
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">Central Station → Riverside</p>
                <p className="text-xs text-gray-400 mt-0.5">Bus RV-2406 • toward Riverside</p>
              </div>

              {/* Next stop card */}
              <div className="bg-blue-500 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-[10px] font-medium uppercase tracking-wide">Next stop</p>
                  <p className="text-white font-bold text-sm">Central Station</p>
                  <p className="text-blue-100 text-xs">3 min away</p>
                </div>
                <Bus size={24} className="text-blue-200" />
              </div>

              {/* Tags */}
              <div className="flex gap-2">
                <span className="text-xs text-blue-600 bg-blue-50 rounded-full px-2.5 py-1 font-medium">♿ Accessible</span>
                <span className="text-xs text-gray-500 bg-gray-100 rounded-full px-2.5 py-1 font-medium">Low occupancy</span>
              </div>

              {/* Upcoming stops */}
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">Upcoming stops</p>
                <div className="space-y-1">
                  {stops.map((stop, i) => (
                    <div key={stop.name} className="flex items-center gap-2.5 py-1.5">
                      <div className={`flex-shrink-0 ${i === 0 ? 'text-blue-500' : 'text-gray-300'}`}>
                        <Radio size={14} />
                      </div>
                      <div className="flex-1">
                        <span className={`text-xs ${i === 0 ? 'font-semibold text-blue-600' : 'text-gray-700'}`}>
                          {stop.name}
                        </span>
                      </div>
                      <span className="text-[11px] text-gray-400">{stop.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[10px] text-gray-400 text-center pt-1 border-t border-gray-50">
                GPS updates every 15 seconds
              </p>
            </div>
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
}
