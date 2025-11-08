import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
})

// Intercepteur de requête pour ajouter le token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Intercepteur de réponse pour gérer l'expiration du token
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Seulement rediriger si on n'est PAS déjà sur la page de login
    // ET si c'est bien une expiration de token (pas un mauvais login)
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname
      const isLoginAttempt =
        currentPath === '/login' || error.config?.url?.includes('/auth/login')

      if (!isLoginAttempt) {
        // C'est une expiration de token sur une autre page
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
      // Si c'est une tentative de login, on laisse le composant Login gérer l'erreur
    }
    return Promise.reject(error)
  },
)

export default api
