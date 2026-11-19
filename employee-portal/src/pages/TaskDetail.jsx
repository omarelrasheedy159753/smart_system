import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  Check, 
  AlertCircle 
} from 'lucide-react'

export default function TaskDetail() {
  const { id } = useParams()
  const taskId = id || 'TSK-1042'
  const [isDone, setIsDone] = useState(false)

  const handleToggleDone = () => {
    setIsDone(!isDone)
  }

  return (
    <EmployeeLayout breadcrumb={`WORKSPACE / MY TASKS / ${taskId}`}>
      <div className="space-y-6">
        {/* Back Link & Title */}
        <div>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to my tasks</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Review onboarding flow</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {taskId} · Product design
              </p>
            </div>

            <div>
              <span className={`px-3 py-1 rounded-md text-xs font-semibold ${
                isDone 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}>
                {isDone ? 'Completed' : 'In progress'}
              </span>
            </div>
          </div>
        </div>

        {/* 2-Column Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Overview, Steps, Progress (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Task Overview Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-6">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Task overview</h2>
                <p className="text-xs text-slate-600 leading-relaxed mt-2">
                  Review the first-time user journey and identify opportunities to make onboarding clearer, faster, and more welcoming.
                </p>
              </div>

              {/* Numbered Steps */}
              <div className="space-y-3 pt-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  What needs to be done
                </span>

                <div className="space-y-2 text-xs">
                  <div className="flex items-start space-x-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-blue-600 text-xs mt-0.5">01</span>
                    <span className="text-slate-700">Walk through the current employee sign-up experience.</span>
                  </div>

                  <div className="flex items-start space-x-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-blue-600 text-xs mt-0.5">02</span>
                    <span className="text-slate-700">Review key screens for usability and accessibility.</span>
                  </div>

                  <div className="flex items-start space-x-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-blue-600 text-xs mt-0.5">03</span>
                    <span className="text-slate-700">Document friction points with actionable recommendations.</span>
                  </div>

                  <div className="flex items-start space-x-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                    <span className="font-bold text-blue-600 text-xs mt-0.5">04</span>
                    <span className="text-slate-700">Share your findings with the product team.</span>
                  </div>
                </div>
              </div>

              {/* Reference Box */}
              <div className="p-3.5 bg-blue-50/60 rounded-lg border border-blue-100 flex items-center justify-between text-xs">
                <span className="text-blue-800 font-medium">
                  Reference: Employee onboarding · Design workspace
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-600 cursor-pointer hover:opacity-80" />
              </div>
            </div>

            {/* Task Progress Timeline & Done Button */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-6">
              <h2 className="text-sm font-bold text-slate-900">Task progress</h2>

              {/* 3 Step Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="border-l-2 border-blue-600 pl-3">
                  <span className="font-bold text-slate-900 block">1 Assigned</span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">Nov 10 · 9:00 AM</span>
                </div>

                <div className="border-l-2 border-blue-600 pl-3">
                  <span className="font-bold text-slate-900 block">2 In progress</span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">Nov 11 · 10:30 AM</span>
                </div>

                <div className={`border-l-2 pl-3 ${isDone ? 'border-emerald-500' : 'border-slate-200'}`}>
                  <span className={`font-bold block ${isDone ? 'text-emerald-600' : 'text-slate-400'}`}>
                    3 Done
                  </span>
                  <span className="text-[11px] text-slate-400 mt-0.5 block">
                    {isDone ? 'Completed just now' : 'Awaiting completion'}
                  </span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  onClick={handleToggleDone}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                    isDone
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs shadow-blue-500/20'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{isDone ? 'Mark as in progress' : 'Mark as done'}</span>
                </button>

                <div className="text-xs text-slate-500">
                  Current status:{' '}
                  <strong className={isDone ? 'text-emerald-600' : 'text-blue-600'}>
                    {isDone ? 'Done' : 'In progress'}
                  </strong>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 pt-1">
                Your progress is recorded in task history.
              </div>
            </div>
          </div>

          {/* Right Column: Meta Details (4 cols) */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4 text-xs">
              <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">Details</h2>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Assigned to
                </span>
                <p className="font-semibold text-slate-900">Jordan Lee</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Assigned by
                </span>
                <p className="font-semibold text-slate-900">Alex Morgan · Product lead</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Priority
                </span>
                <p className="font-bold text-rose-600">High</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Deadline
                </span>
                <p className="font-semibold text-slate-900">Nov 12, 2026 · Today</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  Assigned on
                </span>
                <p className="text-slate-600 font-medium">Nov 10, 2026</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </EmployeeLayout>
  )
}
