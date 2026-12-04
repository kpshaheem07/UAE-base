import Crud from '../components/Crud'
const EMIRATES = ['abu_dhabi', 'dubai', 'sharjah', 'ajman', 'umm_al_quwain', 'ras_al_khaimah', 'fujairah']
const fields = [
  { key: 'name', label: 'Company name', required: true },
  { key: 'industry', label: 'Industry' },
  { key: 'emirate', label: 'Emirate', type: 'select', options: EMIRATES },
  { key: 'address', label: 'Address' },
  { key: 'website', label: 'Website' },
  { key: 'hr_name', label: 'HR contact' },
  { key: 'hr_email', label: 'HR email', type: 'email' },
  { key: 'hr_phone', label: 'HR phone', type: 'tel' },
  { key: 'notes', label: 'Notes', type: 'textarea' }
]
export default () => <Crud table="companies" title="Companies" noun="company" fields={fields} columns={['name', 'industry', 'emirate', 'hr_name']} />
