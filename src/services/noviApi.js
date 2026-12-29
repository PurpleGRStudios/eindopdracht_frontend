import { request } from './http'

const BASE_URL = import.meta.env.VITE_NOVI_BASE_URL
const PROJECT_ID = import.meta.env.VITE_NOVI_PROJECT_ID

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}
export const setStoredUser = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user))
export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function decodeToken(token = getToken()) {
  try {
    return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  } catch {
    return null
  }
}

// Tokens zijn één uur geldig; de vervaltijd (exp) staat in de JWT zelf.
export function isTokenValid(token = getToken()) {
  const payload = token && decodeToken(token)
  return Boolean(payload) && (!payload.exp || payload.exp * 1000 > Date.now())
}

function noviRequest(path, { method = 'GET', body, auth = false, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'novi-education-project-id': PROJECT_ID,
  }
  const bearer = token || (auth && getToken())
  if (bearer) {
    headers.Authorization = `Bearer ${bearer}`
  }
  return request(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
}

// Antwoord: { token, user: { email, roles } }
export const loginUser = (credentials) => noviRequest('/api/login', { method: 'POST', body: credentials })

// POST /api/users vereist een admin-token. Daarom logt de app voor een registratie kort in met
// het admin-account uit .env. Bewuste afweging voor dit schoolproject: de admin-gegevens zijn
// daardoor zichtbaar in de browser en deze oplossing is niet geschikt voor productie.
export async function registerUser({ email, password }) {
  const admin = await loginUser({
    email: import.meta.env.VITE_ADMIN_EMAIL,
    password: import.meta.env.VITE_ADMIN_PASSWORD,
  })
  return noviRequest('/api/users', {
    method: 'POST',
    token: admin.token,
    body: { email, password, roles: ['user'] },
  })
}

// Generieke CRUD voor collecties uit het configuratiebestand: /api/{collectie}
export const getItems = (collection, query = '') => noviRequest(`/api/${collection}${query}`, { auth: true })
export const getItem = (collection, id) => noviRequest(`/api/${collection}/${id}`, { auth: true })
export const createItem = (collection, body) => noviRequest(`/api/${collection}`, { method: 'POST', body, auth: true })
// PATCH wijzigt alleen de meegestuurde velden. PUT eist het volledige object inclusief id (anders 406).
export const updateItem = (collection, id, body) => noviRequest(`/api/${collection}/${id}`, { method: 'PATCH', body, auth: true })
export const deleteItem = (collection, id) => noviRequest(`/api/${collection}/${id}`, { method: 'DELETE', auth: true })
