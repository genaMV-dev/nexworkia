<script setup lang="ts">
import { useAuthStore } from '@/stores/authStore'
import EditEmployersProfile from '@/components/EditEmployersProfile.vue'
import EditEmployeesProfile from '@/components/EditEmployeesProfile.vue'

const authStore = useAuthStore()
</script>

<template>
  <EditEmployersProfile v-if="authStore.isEmployer" />
  <EditEmployeesProfile v-else-if="authStore.isEmployee" />
</template>

<style scoped></style>