import Crud from '../components/Crud'
const STATUS = ['interested', 'saved', 'applied', 'hr_contacted', 'interview_scheduled', 'interview_completed', 'selected', 'rejected', 'on_hold', 'no_response']
const fields = [
  { key: 'title', label: 'Job title', required: true },
  { key: 'company_id', label: 'Company', type: 'ref', table: 'companies', refLabel: 'name' },
  { key: 'status', label: 'Status', type: 'select', options: STATUS, default: 'interested', required: true },
  { key: 'applied_on', label: 'Applied on', type: 'date' },
  { key: 'notes', label: 'Notes', type: 'textarea' }
]
export default () => <Crud table="job_applications" title="Job applications" noun="application" fields={fields} columns={['title', 'company_id', 'status', 'applied_on']} />
