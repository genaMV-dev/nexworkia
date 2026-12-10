<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import ProfilePage from '@/pages/ProfilePage.vue'
import InviteToInterview from '@/components/InviteToInterview.vue'
import { AnOutlinedArrowRight } from '@kalimahapps/vue-icons'

const route = useRoute()
const isInviteDialogOpen = ref(false)
const employeeId = computed(() =>
  typeof route.params.id === 'string' ? route.params.id : '',
)
</script>

<template>
  <ProfilePage v-if="employeeId" :employee-id="employeeId">
    <template #actions>
      <div class="employeeAction">
        <button
          class="applyBtn"
          type="button"
          @click="isInviteDialogOpen = true"
        >
          Invite to interview <AnOutlinedArrowRight />
        </button>
      </div>
      <InviteToInterview
        :is-open="isInviteDialogOpen"
        :user-id="employeeId"
        @close="isInviteDialogOpen = false"
      />
    </template>
  </ProfilePage>
</template>

<style scoped>
.employeeAction {
  display: flex;
  justify-content: flex-start;
  margin-top: 16px;
}

.applyBtn {
  display: flex;
  gap: 8px;
  align-items: center;
  border: 2px solid var(--main-color);
  background-color: var(--main-color);
  color: var(--second-color);
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 48px;
}

.applyBtn :deep(svg) {
  filter: drop-shadow(0 0 1px currentColor);
}

@media screen and (min-width: 768px) {
  .employeeAction {
    margin-top: 24px;
  }

  .applyBtn {
    gap: 12px;
    padding: 12px 32px;
    font-size: 24px;
  }
}

@media screen and (min-width: 1440px) {
  .applyBtn {
    padding: 16px 48px;
    transition:
      0.3s color ease,
      0.3s background-color ease;
  }

  .applyBtn:hover {
    background-color: var(--second-color);
    color: var(--main-color);
  }
}
</style>
