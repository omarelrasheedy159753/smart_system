import { useState } from 'react';
import CitizenLayout from '../layouts/CitizenLayout';
import { MapPin, Upload, CheckCircle, AlertTriangle, Send } from 'lucide-react';

export default function ReportIssue() {
  const [submitted] = useState(true);

  return (
    <CitizenLayout title="Report Issue">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Small reports. Real improvements.</h1>
            <p className="text-gray-500 text-sm mt-1">Tell us what needs attention. Your report goes directly to the right city team.</p>
          </div>
          <span className="text-xs text-gray-400">All fields marked * are required</span>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {/* Left form */}
          <div className="col-span-3 space-y-4">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 text-sm mb-4">Issue details</h3>
              <div className="space-y-4">
                {/* Issue title */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Issue title *</label>
                  <input
                    type="text"
                    defaultValue="Pothole on Maple Avenue"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Category *</label>
                  <select className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
                    <option>Roads &amp; sidewalks</option>
                    <option>Lighting</option>
                    <option>Parks &amp; green spaces</option>
                    <option>Waste &amp; recycling</option>
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Description *</label>
                  <textarea
                    rows={4}
                    defaultValue="A deep pothole in the eastbound lane near the 3rd Street crossing. It's been there for about two weeks and is getting larger. Several cars have swerved to avoid it."
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Location *</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      defaultValue="Maple Avenue & 3rd Street, Riverton"
                      className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                </div>

                {/* Photos upload */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Photos</label>
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center hover:border-blue-300 cursor-pointer bg-gray-50">
                    <Upload size={20} className="text-gray-300 mx-auto mb-2" />
                    <p className="text-xs font-medium text-gray-500">Drag photos here, or <span className="text-blue-500">browse files</span></p>
                    <p className="text-[11px] text-gray-400 mt-1">JPG, PNG or PDF • up to 10 MB</p>
                  </div>
                  {/* Uploaded file */}
                  <div className="flex items-center gap-2 mt-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                    <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                    <span className="text-xs text-gray-700 flex-1">maple-avenue-pothole.jpg</span>
                    <span className="text-xs text-gray-400">2.4 MB</span>
                  </div>
                </div>

                <p className="text-[11px] text-gray-400">Your name won't appear publicly on the report.</p>

                <button className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-sm">
                  <Send size={15} />
                  Submit report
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
          <div className="col-span-2 space-y-3">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Pin the exact location</h3>
              <div className="map-grid rounded-xl overflow-hidden mb-3" style={{ height: 200 }}>
                <div className="relative w-full h-full">
                  {/* Orange pin */}
                  <div className="absolute" style={{ top: '45%', left: '45%' }}>
                    <div className="w-6 h-6 bg-orange-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                    <div className="w-0 h-0 mx-auto" style={{ borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '8px solid #f97316' }}></div>
                  </div>
                  {/* Teal pin */}
                  <div className="absolute" style={{ top: '30%', left: '60%' }}>
                    <div className="w-5 h-5 bg-teal-500 rounded-full border-2 border-white shadow-lg"></div>
                  </div>
                </div>
              </div>
              <p className="text-xs font-medium text-gray-700">Maple Avenue &amp; 3rd Street</p>
              <p className="text-xs text-gray-400">Downtown, Riverton</p>
              <a href="#" className="text-xs text-blue-500 hover:underline mt-1 inline-block">Use my current location ↗</a>
            </div>

            {/* Success box */}
            {submitted && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-green-800">Report submitted successfully</p>
                    <p className="text-xs text-green-700 mt-1">Your reference is <strong>#ISS-1042</strong>. The Roads &amp; Maintenance team will review it within 2 working days.</p>
                    <a href="/my-reports" className="text-xs text-green-600 hover:underline font-medium mt-1 inline-block">Track updates in My Reports →</a>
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
        </div>
      </div>
    </CitizenLayout>
  );
}
