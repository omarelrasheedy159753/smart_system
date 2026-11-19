import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Search, 
  Plus, 
  Paperclip, 
  Smile, 
  Send, 
  FileText, 
  Download, 
  CheckCheck 
} from 'lucide-react'

export default function Messages() {
  const [tab, setTab] = useState('citizens')
  const [inputText, setInputText] = useState('')

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'Maya Patel',
      role: 'citizen',
      time: '09:18',
      text: "Hi, could the driver meet me at the Willow Street entrance? There's a ramp on that side.",
    },
    {
      id: 2,
      sender: 'Alex Morgan',
      role: 'provider',
      time: '09:24',
      text: "Of course, Maya. Daniel will meet you at 18 Willow St at 10:30 AM. We've added the ramp entrance to your pickup notes.",
      read: true,
    },
    {
      id: 3,
      sender: 'Alex Morgan',
      role: 'provider',
      time: '09:25',
      isFile: true,
      fileName: 'Pickup confirmation.pdf',
      fileSize: '184 KB · PDF document',
    },
    {
      id: 4,
      sender: 'Maya Patel',
      role: 'citizen',
      time: '09:28',
      text: "Thank you! I'll be ready.",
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
        role: 'provider',
        time: 'Just now',
        text: inputText,
        read: true,
      },
    ])
    setInputText('')
  }

  return (
    <ProviderLayout title="Messages" breadcrumb="Messages">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Messages</h1>
            <p className="text-xs text-slate-500 mt-1">Keep citizens and staff informed, from request to arrival.</p>
          </div>
          <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
            <Plus className="w-3.5 h-3.5" />
            <span>New message</span>
          </button>
        </div>

        {/* Messaging Box */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[580px]">
          {/* Left Conversations Sidebar */}
          <div className="border-r border-slate-200/80 flex flex-col">
            <div className="p-3.5 border-b border-slate-100">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search conversations"
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100 text-xs font-medium px-3 pt-2">
              <button
                onClick={() => setTab('citizens')}
                className={`flex-1 pb-2.5 text-center relative ${
                  tab === 'citizens' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Citizens 6
                {tab === 'citizens' && <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-600 rounded"></span>}
              </button>
              <button
                onClick={() => setTab('staff')}
                className={`flex-1 pb-2.5 text-center relative ${
                  tab === 'staff' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Staff 3
                {tab === 'staff' && <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-blue-600 rounded"></span>}
              </button>
            </div>

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              <div className="p-3 bg-blue-50/40 border-l-3 border-blue-600 flex items-start space-x-3 cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                  MP
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 truncate">Maya Patel</h4>
                    <span className="text-[10px] text-slate-400">09:28</span>
                  </div>
                  <p className="text-[11px] text-slate-600 truncate mt-0.5 font-medium">Thank you! I'll be ready.</p>
                </div>
              </div>

              <div className="p-3 hover:bg-slate-50/80 flex items-start space-x-3 cursor-pointer transition-colors">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                  JW
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-800 truncate">James Wilson</h4>
                    <span className="text-[10px] text-slate-400">09:14</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">Can we add one more passenger?</p>
                </div>
              </div>

              <div className="p-3 hover:bg-slate-50/80 flex items-start space-x-3 cursor-pointer transition-colors">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                  EG
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-800 truncate">Elena García</h4>
                    <span className="text-[10px] text-slate-400">Yesterday</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">Terminal 2, please.</p>
                </div>
              </div>

              <div className="p-3 hover:bg-slate-50/80 flex items-start space-x-3 cursor-pointer transition-colors">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                  NT
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-800 truncate">Noah Thompson</h4>
                    <span className="text-[10px] text-slate-400">Yesterday</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">The pickup location is correct.</p>
                </div>
              </div>

              <div className="p-3 hover:bg-slate-50/80 flex items-start space-x-3 cursor-pointer transition-colors">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                  OC
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-800 truncate">Olivia Chen</h4>
                    <span className="text-[10px] text-slate-400">31 Oct</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">Thanks for the smooth journey!</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Chat Area (2 cols) */}
          <div className="md:col-span-2 flex flex-col justify-between bg-slate-50/30">
            {/* Chat Header */}
            <div className="p-3.5 px-5 border-b border-slate-100 bg-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                  MP
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Maya Patel</h3>
                  <p className="text-[11px] text-slate-500">Accessible shuttle · REQ-2048</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-medium">
                  Citizen
                </span>
                <Link
                  to="/services/requests/REQ-2048"
                  className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                >
                  View request
                </Link>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Today, 2 November 2026
                </span>
              </div>

              {messages.map((m) => {
                const isMe = m.role === 'provider'
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    {m.isFile ? (
                      <div className="bg-blue-50 border border-blue-200 p-3 rounded-2xl rounded-tr-xs max-w-sm flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0 text-xs">
                          <div className="font-semibold text-slate-900 truncate">{m.fileName}</div>
                          <div className="text-[10px] text-slate-500">{m.fileSize}</div>
                        </div>
                        <button className="p-1 hover:bg-blue-100 rounded text-blue-600">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-blue-600 text-white rounded-tr-xs'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs shadow-2xs'
                        }`}
                      >
                        {m.text}
                      </div>
                    )}
                    <div className="flex items-center space-x-1 text-[10px] text-slate-400 px-1">
                      <span>{m.sender}</span>
                      <span>·</span>
                      <span>{m.time}</span>
                      {isMe && m.read && (
                        <span className="text-blue-500 font-semibold flex items-center space-x-0.5">
                          <span>· Read</span>
                          <CheckCheck className="w-3 h-3 inline" />
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Message Input Bar */}
            <form onSubmit={handleSend} className="p-3.5 bg-white border-t border-slate-200 flex items-center space-x-2">
              <button type="button" className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <Paperclip className="w-4 h-4" />
              </button>
              <button type="button" className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100">
                <Smile className="w-4 h-4" />
              </button>
              <input
                type="text"
                placeholder="Write a message to Maya..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-3.5 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-2xs"
              >
                <span>Send message</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

