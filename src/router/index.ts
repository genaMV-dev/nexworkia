import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/pages/HomePage.vue'
import JobsPage from '@/pages/JobsPage.vue'
import JobPage from '@/pages/JobPage.vue'
import PostJobPage from '@/pages/PostJobPage.vue'
import ProfilePage from '@/pages/ProfilePage.vue'
import NotFoundPage from '@/pages/NotFoundPage.vue'
import LoginPage from '@/pages/LoginPage.vue'
import RegisterPage from '@/pages/RegisterPage.vue'
import FindEmployees from '@/pages/FindEmployees.vue'
import EmployeePage from '@/pages/EmployeePage.vue'
import AboutPage from '@/pages/AboutPage.vue'
import { useAuthStore } from '@/stores/authStore'
import EditProfilePage from '@/pages/EditProfilePage.vue'
import MyJobsPage from '@/pages/MyJobsPage.vue'
import EditMyJob from '@/pages/EditMyJob.vue'
import ReviewsForMyJobsPage from '@/pages/ReviewsForMyJobsPage.vue'
import MyInteractionsPage from '@/pages/MyInteractionsPage.vue'
import ReceivedInvitations from '@/pages/ReceivedInvitations.vue'

const routes = [
  {
    path: '/',
    component: HomePage,
  },
  {
    path: '/jobs',
    name: 'products',
    component: JobsPage,
  },
  {
    path: '/my-interactions',
    component: MyInteractionsPage,
    meta: { requiresAuth: true },
  },
  {
    path: '/received-invitations',
    component: ReceivedInvitations,
    meta: { requiresAuth: true, employeeOnly: true },
  },
  {
    path: '/jobs/:id',
    component: JobPage,
  },
  {
    path: '/reviews-for-my-jobs',
    component: ReviewsForMyJobsPage,
    meta: { requiresAuth: true, employeeRestricted: true },
  },
  {
    path: '/post-job',
    component: PostJobPage,
  },
  {
    path: '/find-employees',
    component: FindEmployees,
    meta: { employeeRestricted: true },
  },
  {
    path: '/find-employees/:id',
    component: EmployeePage,
    meta: { employeeRestricted: true },
  },
  {
    path: '/my-jobs',
    component: MyJobsPage,
    meta: { employeeRestricted: true },
  },
  {
    path: '/my-jobs/edit',
    component: EditMyJob,
    meta: { employeeRestricted: true },
  },
  {
    path: '/about',
    component: AboutPage,
  },
  {
    path: '/login',
    component: LoginPage,
    meta: { guestOnly: true },
  },
  {
    path: '/register',
    component: RegisterPage,
    meta: { guestOnly: true },
  },
  {
    path: '/profile',
    component: ProfilePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/profile/edit',
    component: EditProfilePage,
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    component: NotFoundPage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { path: '/', replace: true }
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { path: '/login', replace: true }
  }

  if (to.meta.employeeOnly && !authStore.isEmployee) {
    return { path: '/', replace: true }
  }

  if (to.meta.employeeRestricted && authStore.isEmployee) {
    return { path: '/', replace: true }
  }
})

export default router
