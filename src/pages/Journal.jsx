import Crud from '../components/Crud'
const fields = [
  { key: 'entry_date', label: 'Date', type: 'date', required: true },
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category' },
  { key: 'body', label: 'Entry', type: 'textarea', required: true }
]
export default () => <Crud table="journal_entries" title="Journal" noun="entry" fields={fields} columns={['title', 'entry_date', 'category']} orderBy="entry_date" />
