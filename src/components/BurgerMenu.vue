<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore'

const authStore = useAuthStore()
</script>

<template>
  <div class="container">
    <nav>
      <ul class="linkList">
        <li class="linkItem"><RouterLink to="/jobs">Find Job</RouterLink></li>
        <li class="linkItem"><RouterLink to="/profile">Profile</RouterLink></li>
        <li class="linkItem"><RouterLink to="/about">About</RouterLink></li>
        <li
          v-if="authStore.isAuthenticated && authStore.isEmployer"
          class="linkItem"
        >
          <RouterLink to="/my-interactions">My Invitations</RouterLink>
        </li>
        <li
          v-if="authStore.isAuthenticated && authStore.isEmployee"
          class="linkItem"
        >
          <RouterLink to="/my-interactions">My Reviews</RouterLink>
        </li>
        <li
          v-if="authStore.isAuthenticated && authStore.isEmployee"
          class="linkItem"
        >
          <RouterLink to="/received-invitations">Received Invitations</RouterLink>
        </li>
        <li
          v-if="authStore.isAuthenticated && authStore.isEmployer"
          class="linkItem"
        >
          <RouterLink to="/post-job">Post a Job</RouterLink>
        </li>
        <li
          v-if="authStore.isAuthenticated && authStore.isEmployer"
          class="linkItem"
        >
          <RouterLink to="/find-employees">Find Candidates</RouterLink>
        </li>
        <li
          v-if="authStore.isAuthenticated && authStore.isEmployer"
          class="linkItem"
        >
          <RouterLink to="/my-jobs">My Jobs</RouterLink>
        </li>
      </ul>

      <div v-if="!authStore.isAuthenticated" class="authBtns">
        <RouterLink class="loginLink" to="/login">Sign In</RouterLink>
        <RouterLink class="registerLink" to="/register">Sign Up</RouterLink>
      </div>
    </nav>
  </div>
</template>

<style scoped>
.container {
  padding: 16px;
  position: absolute;
  top: 52px;
  left: 0;
  background-color: var(--main-color);
  color: var(--second-color);
  border-radius: 0 48px 48px 0;
  font-size: 24px;
  z-index: 999;
}

nav a.router-link-active {
  color: var(--accent);
}

.authBtns {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 20px;
  font-size: 18px;
  font-weight: 600;
}

.authBtns a {
  padding: 10px 24px;
  border: 2px solid var(--second-color);
  border-radius: 48px;
  text-align: center;
  transition:
    border-color 0.3s ease,
    background-color 0.3s ease,
    color 0.3s ease;
}

.loginLink {
  color: var(--second-color);
}

.loginLink:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.registerLink {
  background-color: var(--second-color);
  color: var(--third-color);
}

.registerLink:hover {
  border-color: var(--accent);
  background-color: var(--accent);
}

@media screen and (min-width: 768px) {
  .authBtns {
    flex-direction: row;
  }
}
</style>
