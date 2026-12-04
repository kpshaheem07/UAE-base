import Crud from '../components/Crud'
const fields = [
  { key: 'title', label: 'Activity', required: true },
  { key: 'activity_date', label: 'Date', type: 'date', required: true },
  { key: 'start_time', label: 'Time', type: 'time' },
  { key: 'location_text', label: 'Place' },
  { key: 'cost', label: 'Cost', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['planned', 'done', 'cancelled'], default: 'planned', required: true },
  { key: 'description', label: 'Notes', type: 'textarea' }
]
export default () => <Crud table="activities" title="Activities" noun="activity" fields={fields} columns={['title', 'activity_date', 'location_text', 'status']} orderBy="activity_date" />
