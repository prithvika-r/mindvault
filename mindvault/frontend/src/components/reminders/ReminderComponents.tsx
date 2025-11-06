import { useState } from 'react'

interface Reminder {
  id: number
  event_id: number
  reminder_date: string
  reminder_time: string
  message: string
  is_sent: boolean
  created_at: string
  event: {
    title: string
    date: string
    source: string
  }
}

interface ReminderFormProps {
  eventId: number
  eventTitle: string
  eventDate: string
  onReminderCreated?: () => void
  onCancel?: () => void
}

export default function ReminderForm({ eventId, eventTitle, eventDate, onReminderCreated, onCancel }: ReminderFormProps) {
  const [reminderDate, setReminderDate] = useState('')
  const [reminderTime, setReminderTime] = useState('09:00')
  const [message, setMessage] = useState('Event reminder')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reminderDate) {
      setError('Please select a reminder date')
      return
    }

    setLoading(true)
    setError('')

    try {
      const { createReminder } = await import('../services/api')
      await createReminder({
        event_id: eventId,
        reminder_date: reminderDate,
        reminder_time: reminderTime,
        message
      })
      
      if (onReminderCreated) {
        onReminderCreated()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create reminder')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Set Reminder</h3>
      
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="font-medium text-blue-900">{eventTitle}</div>
        <div className="text-sm text-blue-700">Event Date: {eventDate}</div>
      </div>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reminderDate" className="block text-sm font-medium text-gray-700 mb-1">
            Reminder Date *
          </label>
          <input
            type="date"
            id="reminderDate"
            value={reminderDate}
            onChange={(e) => setReminderDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            max={eventDate}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label htmlFor="reminderTime" className="block text-sm font-medium text-gray-700 mb-1">
            Reminder Time
          </label>
          <input
            type="time"
            id="reminderTime"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
            Reminder Message
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Add a custom message for your reminder..."
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Setting Reminder...' : 'Set Reminder'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

interface ReminderListProps {
  reminders: Reminder[]
  onReminderDeleted?: () => void
}

export function ReminderList({ reminders, onReminderDeleted }: ReminderListProps) {
  const [deleting, setDeleting] = useState<number | null>(null)

  const handleDelete = async (reminderId: number) => {
    setDeleting(reminderId)
    try {
      const { deleteReminder } = await import('../services/api')
      await deleteReminder(reminderId)
      if (onReminderDeleted) {
        onReminderDeleted()
      }
    } catch (err) {
      console.error('Failed to delete reminder:', err)
    } finally {
      setDeleting(null)
    }
  }

  if (reminders.length === 0) {
    return (
      <div className="text-center py-8">
        <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <p className="text-gray-600">No reminders set</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {reminders.map((reminder) => (
        <div key={reminder.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex-1">
            <div className="font-medium text-gray-900">{reminder.event.title}</div>
            <div className="text-sm text-gray-600">
              📅 {reminder.reminder_date} at {reminder.reminder_time}
            </div>
            <div className="text-sm text-gray-500 mt-1">{reminder.message}</div>
          </div>
          <button
            onClick={() => handleDelete(reminder.id)}
            disabled={deleting === reminder.id}
            className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
          >
            {deleting === reminder.id ? (
              <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )}
          </button>
        </div>
      ))}
    </div>
  )
}
