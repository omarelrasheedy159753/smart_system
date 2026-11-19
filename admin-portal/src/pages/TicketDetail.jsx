import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  ArrowLeft, 
  Send, 
  Paperclip, 
  User, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Tag, 
  CornerDownRight,
  Bold,
  Italic,
  Link as LinkIcon
} from 'lucide-react'

export default function TicketDetail() {
  const { id } = useParams()
  const [replyText, setReplyText] = useState('')
  const [messages, setMessages] = useState([
    {
      sender: 'Sarah Chen',
      role: 'Citizen',
      avatarBg: 'bg-indigo-100 text-indigo-700',
      initials: 'SC',
      time: 'Today, 10:14 AM',
      text: "Hello, I submitted my renewal application for my annual Brookfield Transit monthly bus pass 3 days ago through the citizen portal, but my account still says 'Pending verification'. I need this active for Monday's commute. Could someone please verify my uploaded residency proof? Thank you!"
    },
    {
      sender: 'Alex Morgan',
      role: 'City Administrator (You)',
      avatarBg: 'bg-blue-600 text-white',
      initials: 'AM',
      time: 'Today, 10:28 AM',
      text: "Hi Sarah, thank you for reaching out. I've located your renewal submission (APP-0842). It appears the utility bill file was flagged for review because the billing name had a slight abbreviation difference ('S. Chen'). I am reviewing it right now with the transit registry."
    },
    {
      sender: 'Sarah Chen',
      role: 'Citizen',
      avatarBg: 'bg-indigo-100 text-indigo-700',
      initials: 'SC',
      time: 'Today, 10:35 AM',
      text: "Thank you so much Alex! Yes, my electricity bill lists 'S. Chen' at 442 Maple Ave. Please let me know if you need any additional document."
    }
  ])

  const handleSend = (e) => {
    e.preventDefault()
    if (!replyText.trim()) return
    setMessages([
      ...messages,
      {
        sender: 'Alex Morgan',
        role: 'City Administrator (You)',
        avatarBg: 'bg-blue-600 text-white',
        initials: 'AM',
        time: 'Just now',
        text: replyText
      }
    ])
    setReplyText('')
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/support"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to support inbox</span>
              </Link>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Bus pass renewal verification issue</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Support / Ticket conversation · #{id || 'TKT-0841'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              • Status: In progress
            </span>
            <button className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Resolve Ticket</span>
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Message Thread (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-6">
              {/* Message Timeline */}
              <div className="space-y-5">
                {messages.map((m, idx) => (
                  <div key={idx} className="flex items-start gap-3.5">
                    <div className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-xs ${m.avatarBg}`}>
                      {m.initials}
                    </div>
                    <div className="flex-1 bg-slate-50 border border-slate-100 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{m.sender}</span>
                          <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200 font-medium">
                            {m.role}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400">{m.time}</span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{m.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <form onSubmit={handleSend} className="pt-4 border-t border-slate-100">
                <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
                  {/* Toolbar */}
                  <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex items-center gap-2 text-slate-500 text-xs">
                    <button type="button" className="p-1 hover:text-slate-800 rounded">
                      <Bold className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" className="p-1 hover:text-slate-800 rounded">
                      <Italic className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" className="p-1 hover:text-slate-800 rounded">
                      <LinkIcon className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-px h-3 bg-slate-200 mx-1"></div>
                    <button type="button" className="p-1 hover:text-slate-800 rounded flex items-center gap-1 text-[11px]">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>Attach file</span>
                    </button>
                  </div>

                  <textarea
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your official reply to Sarah Chen..."
                    className="w-full p-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                  />

                  <div className="p-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-[11px] text-slate-500 cursor-pointer">
                      <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600 focus:ring-0" />
                      <span>Notify resident by registered email & SMS</span>
                    </label>

                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send reply</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Right: Resident Info & Ticket Meta (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Resident Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-3.5 text-xs">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <User className="w-4 h-4 text-blue-600" />
                <h3 className="font-semibold text-slate-800 text-sm">Resident details</h3>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">FULL NAME</span>
                <p className="font-bold text-slate-900">Sarah Chen</p>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">CITIZEN ID</span>
                <Link to="/citizens/CZN-001284" className="font-mono text-blue-600 hover:underline font-semibold">
                  CZN-001284 ↗
                </Link>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">EMAIL & PHONE</span>
                <p className="text-slate-700">sarah.chen@email.com</p>
                <p className="text-slate-500 mt-0.5">+1 (555) 019-2834</p>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">DISTRICT</span>
                <p className="text-slate-700 font-medium">Riverside (District 2)</p>
              </div>
            </div>

            {/* Ticket Metadata Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-3 text-xs">
              <h3 className="font-semibold text-slate-800 text-sm pb-2 border-b border-slate-100">
                Ticket Information
              </h3>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="font-semibold text-slate-800">Transportation / Pass</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Priority:</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  High
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Assigned Admin:</span>
                <span className="font-semibold text-slate-800">Alex Morgan</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">SLA Due:</span>
                <span className="font-semibold text-emerald-600">Within 1 hr</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

