<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getSentInteractions } from '@/services/interactionService'
import { getUserFriendlyError } from '@/lib/userFriendlyError'
import { useAuthStore } from '@/stores/authStore'
import type { Interaction } from '@/types/interaction'
import {
  AkCalendar,
  AkLocation,
  BsBriefcase,
  CaEmail,
} from '@kalimahapps/vue-icons'

const authStore = useAuthStore()
const interactionsPerPage = 6
const interactions = ref<Interaction[]>([])
const currentPage = ref(1)
const totalPages = ref(1)
const isLoading = ref(true)
const loadError = ref('')
let loadRequestId = 0

const isEmployer = computed(() => authStore.isEmployer)
const expectedInteractionType = computed(() =>
  isEmployer.value ? 'invitation' : 'application',
)
const pageTitle = computed(() =>
  isEmployer.value ? 'Sent Invitations' : 'My Applications',
)
const pageDescription = computed(() =>
  isEmployer.value
    ? 'Keep track of candidates you have invited to interview.'
    : 'Track the applications you have sent to employers.',
)
const emptyMessage = computed(() =>
  isEmployer.value
    ? 'You haven’t sent any interview invitations yet.'
    : 'You haven’t applied to any jobs yet.',
)

const pageNumbers = computed(() => {
  const firstPage = Math.max(1, currentPage.value - 2)
  const lastPage = Math.min(totalPages.value, currentPage.value + 2)

  return Array.from(
    { length: lastPage - firstPage + 1 },
    (_, index) => firstPage + index,
  )
})

function getRecipient(interaction: Interaction) {
  const recipient = interaction.receiverId
  return recipient && typeof recipient !== 'string' ? recipient : null
}

function getRecipientName(interaction: Interaction) {
  const recipient = getRecipient(interaction)
  if (!recipient) return isEmployer.value ? 'Candidate' : 'Employer'

  return (
    `${recipient.firstname} ${recipient.lastname}`.trim() ||
    (isEmployer.value ? 'Candidate' : 'Employer')
  )
}

function getRecipientId(interaction: Interaction) {
  const recipient = interaction.receiverId
  return typeof recipient === 'string' ? recipient : recipient?._id ?? ''
}

function getRecipientDetails(interaction: Interaction) {
  const recipient = getRecipient(interaction)
  return isEmployer.value ? recipient?.position : recipient?.companyName
}

function getRecipientLocation(interaction: Interaction) {
  return getRecipient(interaction)?.location
}

function getJob(interaction: Interaction) {
  const job = interaction.jobId
  return job && typeof job !== 'string' ? job : null
}

function getJobId(interaction: Interaction) {
  const job = interaction.jobId
  return typeof job === 'string' ? job : job?._id ?? ''
}

function getJobTitle(interaction: Interaction) {
  return getJob(interaction)?.position ?? 'Job posting'
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

async function loadInteractions(page: number) {
  const requestId = ++loadRequestId
  isLoading.value = true
  loadError.value = ''

  try {
    const response = await getSentInteractions({
      page,
      perPage: interactionsPerPage,
    })
    if (requestId !== loadRequestId) return

    interactions.value = response.interactions.filter(
      (interaction) => interaction.type === expectedInteractionType.value,
    )
    currentPage.value = response.page
    totalPages.value = Math.max(1, response.totalPages)
  } catch (error) {
    if (requestId === loadRequestId) {
      loadError.value = getUserFriendlyError(
        error,
        'We could not load your sent interactions. Please try again later.',
      )
    }
  } finally {
    if (requestId === loadRequestId) isLoading.value = false
  }
}

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value || isLoading.value) return
  void loadInteractions(page)
}

onMounted(() => loadInteractions(1))
</script>

<template>
  <main class="interactionsPage">
    <header class="pageHeader">
      <h1>{{ pageTitle }}</h1>
      <p>{{ pageDescription }}</p>
    </header>

    <p v-if="isLoading" class="pageState">Loading your interactions...</p>
    <p v-else-if="loadError" class="pageState pageError" role="alert">
      {{ loadError }}
    </p>
    <p v-else-if="interactions.length === 0" class="pageState emptyState">
      {{ emptyMessage }}
    </p>

    <template v-else>
      <ul class="interactionList">
        <li
          v-for="interaction in interactions"
          :key="interaction._id"
          class="interactionCard"
        >
          <div class="interactionHeading">
            <span class="personAvatar" aria-hidden="true">
              {{ getRecipientName(interaction).charAt(0).toUpperCase() }}
            </span>
            <div class="personDetails">
              <h2>{{ getRecipientName(interaction) }}</h2>
              <p v-if="getRecipientDetails(interaction)" class="personDetailsText">
                {{ getRecipientDetails(interaction) }}
              </p>
            </div>
            <span
              class="statusBadge"
              :class="`status-${interaction.status}`"
            >
              {{ capitalize(interaction.status) }}
            </span>
          </div>

          <div class="interactionMeta">
            <span v-if="getRecipientLocation(interaction)">
              <AkLocation />
              {{ getRecipientLocation(interaction) }}
            </span>
            <span>
              <AkCalendar />
              {{ isEmployer ? 'Sent' : 'Applied' }}
              {{ formatDate(interaction.createdAt) }}
            </span>
            <RouterLink
              v-if="getJobId(interaction)"
              class="jobLink"
              :to="`/jobs/${getJobId(interaction)}`"
            >
              <BsBriefcase />
              {{ getJobTitle(interaction) }}
            </RouterLink>
            <span v-else>
              <BsBriefcase />
              {{ isEmployer ? 'General invitation' : 'Job posting unavailable' }}
            </span>
          </div>

          <div class="interactionMessage">
            <h3>
              <CaEmail />
              {{ isEmployer ? 'Invitation message' : 'Application message' }}
            </h3>
            <p>{{ interaction.message }}</p>
          </div>

          <RouterLink
            v-if="isEmployer && getRecipientId(interaction)"
            class="personLink"
            :to="`/find-employees/${getRecipientId(interaction)}`"
          >
            View candidate profile
          </RouterLink>
        </li>
      </ul>

      <nav
        v-if="totalPages > 1"
        class="pagination"
        aria-label="Interactions pagination"
      >
        <button
          type="button"
          :disabled="currentPage === 1 || isLoading"
          @click="goToPage(currentPage - 1)"
        >
          Previous
        </button>
        <button
          v-for="page in pageNumbers"
          :key="page"
          type="button"
          :disabled="isLoading"
          :class="{ 'is-current': page === currentPage }"
          :aria-current="page === currentPage ? 'page' : undefined"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
        <button
          type="button"
          :disabled="currentPage === totalPages || isLoading"
          @click="goToPage(currentPage + 1)"
        >
          Next
        </button>
      </nav>
    </template>
  </main>
</template>

<style scoped>
.interactionsPage {
  min-height: 100%;
  padding: 18px 12px 32px;
  color: var(--third-color);
}

.pageHeader {
  margin-bottom: 22px;
}

.pageHeader h1 {
  margin-bottom: 6px;
  font-size: 34px;
  font-weight: 900;
  line-height: 1.1;
}

.pageHeader p {
  color: #536273;
  font-family: var(--second-family);
  font-size: 15px;
  line-height: 1.5;
}

.pageState {
  margin: 28px 0;
  padding: 24px 16px;
  border-radius: 16px;
  background-color: var(--second-color);
  font-family: var(--second-family);
  text-align: center;
}

.pageError {
  color: #b42318;
}

.interactionList {
  display: grid;
  gap: 14px;
}

.interactionCard {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 16px;
  padding: 18px 16px;
  border-radius: 16px;
  background-color: var(--second-color);
}

.interactionHeading {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
}

.personAvatar {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border-radius: 50%;
  background-color: #fff;
  color: var(--main-color);
  font-size: 20px;
  font-weight: 900;
}

.personDetails {
  min-width: 0;
  flex: 1;
}

.personDetails h2 {
  font-size: 19px;
  font-weight: 900;
  overflow-wrap: anywhere;
}

.personDetailsText {
  margin-top: 2px;
  color: var(--main-color);
  font-size: 14px;
  font-weight: 700;
}

.statusBadge {
  flex: 0 0 auto;
  padding: 5px 9px;
  border-radius: 16px;
  background-color: #fff;
  font-size: 12px;
  font-weight: 800;
}

.status-pending {
  color: #8a5700;
}

.status-accepted {
  color: #187443;
}

.status-rejected {
  color: #b42318;
}

.interactionMeta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  font-family: var(--second-family);
  font-size: 13px;
}

.interactionMeta span,
.jobLink {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.interactionMeta svg,
.jobLink svg,
.interactionMessage h3 svg {
  width: 17px;
  height: 17px;
  flex: 0 0 17px;
}

.jobLink {
  color: var(--main-color);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.interactionMessage {
  padding: 14px;
  border-radius: 12px;
  background-color: rgb(255 255 255 / 65%);
}

.interactionMessage h3 {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 800;
}

.interactionMessage h3 svg {
  color: var(--main-color);
}

.interactionMessage p {
  font-family: var(--second-family);
  font-size: 14px;
  line-height: 1.55;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.personLink {
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  padding: 8px 14px;
  border: 1px solid var(--main-color);
  border-radius: 24px;
  color: var(--main-color);
  font-size: 14px;
  font-weight: 800;
  text-align: center;
  text-decoration: none;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.pagination button {
  min-width: 38px;
  min-height: 38px;
  padding: 6px 10px;
  border: 1px solid var(--main-color);
  border-radius: 20px;
  background-color: #fff;
  color: var(--main-color);
  font-weight: 700;
}

.pagination button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.pagination .is-current {
  background-color: var(--main-color);
  color: #fff;
}

@media screen and (min-width: 768px) {
  .interactionsPage {
    padding: 24px 28px 40px;
  }

  .pageHeader {
    margin-bottom: 28px;
  }

  .pageHeader h1 {
    font-size: 44px;
  }

  .pageHeader p {
    font-size: 17px;
  }

  .interactionList {
    gap: 16px;
  }

  .interactionCard {
    gap: 18px;
    padding: 22px 24px;
  }

  .personAvatar {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
    font-size: 23px;
  }

  .personDetails h2 {
    font-size: 22px;
  }

  .personDetailsText {
    font-size: 16px;
  }

  .interactionMeta {
    gap: 12px 24px;
    font-size: 15px;
  }

  .interactionMessage {
    padding: 18px;
  }

  .interactionMessage h3 {
    font-size: 17px;
  }

  .interactionMessage p {
    font-size: 16px;
  }

  .personLink {
    align-self: flex-start;
    padding: 9px 18px;
    font-size: 15px;
  }
}

@media screen and (min-width: 1440px) {
  .interactionsPage {
    padding: 24px 48px 48px;
  }

  .pageHeader h1 {
    font-size: 48px;
  }

  .interactionCard {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    column-gap: 32px;
    row-gap: 14px;
    padding: 24px 30px;
  }

  .interactionHeading {
    grid-column: 1;
  }

  .interactionMeta {
    grid-column: 1;
    gap: 12px 20px;
  }

  .interactionMessage {
    grid-column: 2;
    grid-row: 1 / span 2;
  }

  .personLink {
    grid-column: 1;
    grid-row: 3;
    justify-self: start;
  }

  .personLink:hover {
    background-color: var(--main-color);
    color: #fff;
  }

  .jobLink:hover {
    text-decoration-thickness: 2px;
  }
}
</style>
