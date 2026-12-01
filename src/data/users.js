// Demo directory. Every account signs in with the password below.
export const DEMO_PASSWORD = 'kenboard'

export const USERS = [
  { id: 'u1', name: 'Kenny Adeyemi', email: 'kenny@kenboard.dev', role: 'Engineering Lead', color: '#E0522C' },
  { id: 'u2', name: 'Amara Lin', email: 'amara@kenboard.dev', role: 'Product Designer', color: '#7D3E63' },
  { id: 'u3', name: 'Diego Ruiz', email: 'diego@kenboard.dev', role: 'Frontend Engineer', color: '#2E4B7C' },
  { id: 'u4', name: 'Priya Nair', email: 'priya@kenboard.dev', role: 'Product Manager', color: '#4E6B48' },
  { id: 'u5', name: 'Jonas Weber', email: 'jonas@kenboard.dev', role: 'Backend Engineer', color: '#CF8F14' },
]

export const userById = Object.fromEntries(USERS.map((u) => [u.id, u]))
