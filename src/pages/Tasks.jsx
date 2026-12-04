import Crud from '../components/Crud'
const fields = [
  { key: 'title', label: 'Task', required: true },
  { key: 'status', label: 'Status', type: 'select', options: ['pending', 'in_progress', 'completed', 'postponed', 'cancelled'], default: 'pending', required: true },
  { key: 'priority', label: 'Priority', type: 'select', options: ['low', 'medium', 'high'], default: 'medium', required: true },
  { key: 'due_date', label: 'Due date', type: 'date' },
  { key: 'start_time', label: 'Start time', type: 'time' },
  { key: 'end_time', label: 'End time', type: 'time' },
  { key: 'category', label: 'Category' },
  { key: 'company_id', label: 'Related company', type: 'ref', table: 'companies', refLabel: 'name' },
  { key: 'description', label: 'Notes', type: 'textarea' }
]
export default () => <Crud table="tasks" title="Tasks" noun="task" fields={fields} columns={['title', 'status', 'priority', 'due_date']} />
