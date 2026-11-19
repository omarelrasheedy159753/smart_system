import React, { useState } from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Megaphone, 
  Search, 
  Plus, 
  Users, 
  Paperclip, 
  AtSign, 
  Send, 
  FileText, 
  Pin, 
  CheckCircle2, 
  ArrowRight 
} from 'lucide-react'

export default function TeamCommunication() {
  const [activeChannel, setActiveChannel] = useState('operations')
  const [inputText, setInputText] = useState('')

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'Priya Shah',
      initials: 'PS',
      time: '09:32',
      text: "R-08 is running 12 minutes late due to Market Street roadworks. Marcus is aware; I'm updating the stop notices.",
    },
    {
      id: 2,
      sender: 'Alex Morgan',
      initials: 'AM',
      time: '09:35',
      text: "Thanks, Priya. Please keep dispatch updated and let us know if the delay exceeds 15 minutes.",
    },
    {
      id: 3,
      sender: 'Sophie Turner',
      initials: 'ST',
      time: '09:38',
      text: "BUS-105 has passed its inspection and is ready at Harbor depot if a replacement is needed.",
      attachment: 'BUS-105-inspection.pdf · 320 KB',
    },
  ])

  const handleSend = (e) => {
    e.preventDefault()
    if (!inputText.trim()) return
    setMessages([
      ...messages,
      {
        id: Date.now(),
        sender: 'Alex Morgan',
        initials: 'AM',
        time: 'Just now',
        text: inputText,
      },
    ])
    setInputText('')
  }

  return (
    <ProviderLayout title="Team communication" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Team communication</h1>
            <p className="text-xs text-slate-500 mt-1">
              Keep operations aligned with employee messages and team announcements.
            </p>
          </div>
          <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
            <Megaphone className="w-3.5 h-3.5" />
            <span>New announcement</span>
          </button>
        </div>

        {/* 3 Columns Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Left Column: Channels & DMs (1 col) */}
          <div className="space-y-4">
            {/* Channels Card */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
              <h3 className="text-xs font-bold text-slate-900">Channels</h3>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Find a channel"
                  className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="space-y-1 text-xs">
                <button
                  onClick={() => setActiveChannel('operations')}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg font-medium transition-colors ${
                    activeChannel === 'operations' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span># operations</span>
                  <span className="bg-blue-200/70 text-blue-800 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    8
                  </span>
                </button>

                <button
                  onClick={() => setActiveChannel('drivers')}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg font-medium transition-colors ${
                    activeChannel === 'drivers' ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span># drivers</span>
                  <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    3
                  </span>
                </button>

                <button
                  onClick={() => setActiveChannel('fleet-maintenance')}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <span># fleet-maintenance</span>
                </button>

                <button
                  onClick={() => setActiveChannel('service-updates')}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  <span># service-updates</span>
                </button>

                <button className="w-full text-left px-2.5 py-1.5 text-blue-600 hover:underline font-semibold text-[11px] flex items-center space-x-1 pt-1">
                  <span>+ Create channel</span>
                </button>
              </div>
            </div>

            {/* Direct Messages Card */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
              <h3 className="text-xs font-bold text-slate-900">Direct messages</h3>

              <div className="space-y-2 text-xs">
                <div className="flex items-center space-x-2.5 p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer">
                  <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px]">
                    PS
                  </div>
                  <span className="font-semibold text-slate-800">Priya Shah</span>
                </div>

                <div className="flex items-center space-x-2.5 p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer">
                  <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                    DB
                  </div>
                  <span className="font-semibold text-slate-800">Daniel Brooks</span>
                </div>

                <div className="flex items-center space-x-2.5 p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer">
                  <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                    ST
                  </div>
                  <span className="font-semibold text-slate-800">Sophie Turner</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center space-x-1.5 text-[11px] text-emerald-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>26 employees on duty</span>
              </div>
            </div>
          </div>

          {/* Center Column: Channel Chat Box (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col min-h-[560px]">
            {/* Chat header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900"># operations</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">32 members · Daily dispatch and coordination</p>
              </div>
              <Users className="w-4 h-4 text-slate-400" />
            </div>

            {/* Chat history */}
            <div className="flex-1 p-5 space-y-4 overflow-y-auto">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Monday, 2 November 2026
                </span>
              </div>

              {messages.map((m) => (
                <div key={m.id} className="flex items-start space-x-3 text-xs">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                    {m.initials}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900">{m.sender}</span>
                      <span className="text-[10px] text-slate-400">{m.time}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {m.text}
                    </p>
                    {m.attachment && (
                      <div className="p-2.5 bg-slate-100 rounded-lg border border-slate-200 flex items-center space-x-2 max-w-sm mt-1">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-semibold text-slate-800">{m.attachment}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Input bar */}
            <form onSubmit={handleSend} className="p-3 border-t border-slate-100 flex items-center space-x-2">
              <button type="button" className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
                <Paperclip className="w-4 h-4" />
              </button>
              <button type="button" className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
                <AtSign className="w-4 h-4" />
              </button>
              <input
                type="text"
                placeholder="Message #operations..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow-2xs"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Right Column: Announcements (1 col) */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900">Announcements</h3>

              {/* Card 1 */}
              <div className="p-3.5 border border-slate-200 rounded-xl space-y-2.5 text-xs">
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-bold">
                  <Pin className="w-3 h-3" />
                  <span>Pinned</span>
                </span>
                <h4 className="font-bold text-slate-900 text-xs leading-snug">November safety briefing</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  All drivers: join the mandatory safety refresher on 4 Nov at 07:00 AM in the Harbor depot training room.
                </p>
                <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Alex Morgan · 1 Nov 2026</span>
                  <span className="font-semibold text-slate-600">28 / 32 acknowledged</span>
                </div>
                <button className="w-full py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-semibold text-xs mt-1">
                  View announcement
                </button>
              </div>

              {/* Card 2 */}
              <div className="p-3.5 border border-slate-200 rounded-xl space-y-2 text-xs">
                <h4 className="font-bold text-slate-900 text-xs">Winter uniform collection</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  New jackets are available at the depot office. Collect yours by Friday, 6 November.
                </p>
                <div className="text-[10px] text-slate-400">Emma Wilson · 31 Oct 2026</div>
                <div className="pt-1 text-blue-600 font-semibold hover:underline cursor-pointer flex items-center space-x-1 text-xs">
                  <span>Read announcement</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

