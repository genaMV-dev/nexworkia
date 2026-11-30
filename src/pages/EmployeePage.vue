<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ProfilePage from '@/pages/ProfilePage.vue'

const route = useRoute()
const employeeId = computed(() =>
  typeof route.params.id === 'string' ? route.params.id : '',
)
</script>

<template>
  <ProfilePage v-if="employeeId" :employee-id="employeeId" />
</template>
