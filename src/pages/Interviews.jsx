import Crud from '../components/Crud'
const fields = [
  { key: 'position', label: 'Position', required: true },
  { key: 'company_id', label: 'Company', type: 'ref', table: 'companies', refLabel: 'name' },
  { key: 'application_id', label: 'Job application', type: 'ref', table: 'job_applications', refLabel: 'title' },
  { key: 'interview_date', label: 'Date', type: 'date', required: true },
  { key: 'start_time', label: 'Start time', type: 'time' },
  { key: 'end_time', label: 'End time', type: 'time' },
  { key: 'attendance_status', label: 'Attendance', type: 'select', options: ['scheduled', 'attended', 'rescheduled', 'cancelled', 'missed'], default: 'scheduled', required: true },
  { key: 'result_status', label: 'Result', type: 'select', options: ['awaiting_result', 'selected', 'rejected', 'second_round', 'on_hold', 'no_response'], default: 'awaiting_result', required: true },
  { key: 'notes', label: 'Notes (questions asked, feedback)', type: 'textarea' }
]
export default () => <Crud table="interviews" title="Interviews" noun="interview" fields={fields} columns={['position', 'company_id', 'interview_date', 'attendance_status', 'result_status']} orderBy="interview_date" />
