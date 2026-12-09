<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  getReceivedInteractions,
  updateInteractionStatus,
} from '@/services/interactionService'
import { getUserFriendlyError } from '@/lib/userFriendlyError'
import type { Interaction } from '@/types/interaction'
import {
  AkCalendar,
  AkLocation,
  BsBriefcase,
  CaEmail,
} from '@kalimahapps/vue-icons'

const reviewsPerPage = 6
const reviews = ref<Interaction[]>([])
const currentPage = ref(1)
const isLoading = ref(true)
const loadError = ref('')
const updatingInteractionId = ref('')
const updatingStatus = ref<'accepted' | 'rejected' | ''>('')
const actionErrors = ref<Record<string, string>>({})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(reviews.value.length / reviewsPerPage)),
)

const pageNumbers = computed(() => {
  const firstPage = Math.max(1, currentPage.value - 2)
  const lastPage = Math.min(totalPages.value, currentPage.value + 2)

  return Array.from(
    { length: lastPage - firstPage + 1 },
    (_, index) => firstPage + index,
  )
})

const paginatedReviews = computed(() => {
  const start = (currentPage.value - 1) * reviewsPerPage
  return reviews.value.slice(start, start + reviewsPerPage)
})

function getSenderId(interaction: Interaction) {
  const sender = interaction.senderId
  return typeof sender === 'string' ? sender : sender?._id ?? ''
}

function getSenderName(interaction: Interaction) {
  const sender = interaction.senderId
  if (!sender || typeof sender === 'string') return 'Candidate'

  return `${sender.firstname} ${sender.lastname}`.trim() || 'Candidate'
}

function getSenderPosition(interaction: Interaction) {
  const sender = interaction.senderId
  return sender && typeof sender !== 'string' ? sender.position : undefined
}

function getSenderLocation(interaction: Interaction) {
  const sender = interaction.senderId
  return sender && typeof sender !== 'string' ? sender.location : undefined
}

function getJobId(interaction: Interaction) {
  const job = interaction.jobId
  return typeof job === 'string' ? job : job?._id ?? ''
}

function getJobTitle(interaction: Interaction) {
  const job = interaction.jobId
  return job && typeof job !== 'string' ? job.position : 'Job posting'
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

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value || isLoading.value) return
  currentPage.value = page
}

async function setInteractionStatus(
  review: Interaction,
  status: 'accepted' | 'rejected',
) {
  if (review.status !== 'pending' || updatingInteractionId.value) return

  updatingInteractionId.value = review._id
  updatingStatus.value = status
  delete actionErrors.value[review._id]

  try {
    const updatedInteraction = await updateInteractionStatus(review._id, {
      status,
    })
    review.status = updatedInteraction.status
  } catch (error) {
    actionErrors.value[review._id] = getUserFriendlyError(
      error,
      'We could not update this application. Please try again.',
    )
  } finally {
    updatingInteractionId.value = ''
    updatingStatus.value = ''
  }
}

async function loadReviews() {
  isLoading.value = true
  loadError.value = ''

  try {
    const firstPage = await getReceivedInteractions({
      page: 1,
      perPage: 100,
    })
    const remainingPages = await Promise.all(
      Array.from(
        { length: Math.max(0, firstPage.totalPages - 1) },
        (_, index) =>
          getReceivedInteractions({
            page: index + 2,
            perPage: firstPage.perPage,
          }),
      ),
    )
    const allInteractions = [
      ...firstPage.interactions,
      ...remainingPages.flatMap((response) => response.interactions),
    ]

    reviews.value = Array.from(
      new Map(
        allInteractions
          .filter((interaction) => interaction.type === 'application')
          .map((interaction) => [interaction._id, interaction]),
      ).values(),
    )
  } catch (error) {
    loadError.value = getUserFriendlyError(
      error,
      'We could not load applications for your jobs. Please try again later.',
    )
  } finally {
    isLoading.value = false
  }
}

onMounted(loadReviews)
</script>

<template>
  <main class="reviewsPage">
    <header class="pageHeader">
      <h1>Job Applications</h1>
      <p>Review messages from candidates who applied to your job postings.</p>
    </header>

    <p v-if="isLoading" class="pageState">Loading applications...</p>
    <p v-else-if="loadError" class="pageState pageError" role="alert">
      {{ loadError }}
    </p>
    <p v-else-if="reviews.length === 0" class="pageState emptyState">
      You haven’t received any applications yet.
    </p>

    <template v-else>
      <ul class="reviewList">
        <li
          v-for="review in paginatedReviews"
          :key="review._id"
          class="reviewCard"
        >
          <div class="candidateDetails">
            <div class="candidateHeading">
              <span class="candidateAvatar" aria-hidden="true">
                {{ getSenderName(review).charAt(0).toUpperCase() }}
              </span>
              <div class="candidateIdentity">
                <h2>{{ getSenderName(review) }}</h2>
                <p v-if="getSenderPosition(review)" class="candidatePosition">
                  {{ getSenderPosition(review) }}
                </p>
              </div>
              <span
                class="statusBadge"
                :class="`status-${review.status}`"
              >
                {{ capitalize(review.status) }}
              </span>
            </div>

            <div class="reviewMeta">
              <span v-if="getSenderLocation(review)">
                <AkLocation />
                {{ getSenderLocation(review) }}
              </span>
              <span>
                <AkCalendar />
                Applied {{ formatDate(review.createdAt) }}
              </span>
              <RouterLink
                v-if="getJobId(review)"
                class="jobLink"
                :to="`/jobs/${getJobId(review)}`"
              >
                <BsBriefcase />
                {{ getJobTitle(review) }}
              </RouterLink>
              <span v-else>
                <BsBriefcase />
                Job posting unavailable
              </span>
            </div>
          </div>

          <div class="applicationMessage">
            <h3><CaEmail /> Application message</h3>
            <p>{{ review.message }}</p>
          </div>

          <RouterLink
            v-if="getSenderId(review)"
            class="profileLink"
            :to="`/find-employees/${getSenderId(review)}`"
          >
            View candidate profile
          </RouterLink>

          <div v-if="review.status === 'pending'" class="reviewActions">
            <button
              class="decisionButton acceptButton"
              type="button"
              :disabled="Boolean(updatingInteractionId)"
              @click="setInteractionStatus(review, 'accepted')"
            >
              {{
                updatingInteractionId === review._id &&
                updatingStatus === 'accepted'
                  ? 'Accepting...'
                  : 'Accept candidate'
              }}
            </button>
            <button
              class="decisionButton rejectButton"
              type="button"
              :disabled="Boolean(updatingInteractionId)"
              @click="setInteractionStatus(review, 'rejected')"
            >
              {{
                updatingInteractionId === review._id &&
                updatingStatus === 'rejected'
                  ? 'Rejecting...'
                  : 'Reject candidate'
              }}
            </button>
          </div>
          <p
            v-if="actionErrors[review._id]"
            class="actionError"
            role="alert"
          >
            {{ actionErrors[review._id] }}
          </p>
        </li>
      </ul>

      <nav
        v-if="totalPages > 1"
        class="pagination"
        aria-label="Applications pagination"
      >
        <button
          type="button"
          :disabled="currentPage === 1"
          @click="goToPage(currentPage - 1)"
        >
          Previous
        </button>
        <button
          v-for="page in pageNumbers"
          :key="page"
          type="button"
          :class="{ 'is-current': page === currentPage }"
          :aria-current="page === currentPage ? 'page' : undefined"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>
        <button
          type="button"
          :disabled="currentPage === totalPages"
          @click="goToPage(currentPage + 1)"
        >
          Next
        </button>
      </nav>
    </template>
  </main>
</template>

<style scoped>
.reviewsPage {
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

.reviewList {
  display: grid;
  gap: 14px;
}

.reviewCard {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 16px;
  padding: 18px 16px;
  border-radius: 16px;
  background-color: var(--second-color);
}

.candidateDetails {
  min-width: 0;
}

.candidateHeading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.candidateAvatar {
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

.candidateIdentity {
  min-width: 0;
  flex: 1;
}

.candidateIdentity h2 {
  font-size: 19px;
  font-weight: 900;
  overflow-wrap: anywhere;
}

.candidatePosition {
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

.reviewMeta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-top: 14px;
  font-family: var(--second-family);
  font-size: 13px;
}

.reviewMeta span,
.jobLink {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.reviewMeta svg,
.jobLink svg {
  width: 16px;
  height: 16px;
  flex: 0 0 16px;
}

.jobLink {
  color: var(--main-color);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.applicationMessage {
  padding: 14px;
  border-radius: 12px;
  background-color: rgb(255 255 255 / 65%);
}

.applicationMessage h3 {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 800;
}

.applicationMessage h3 svg {
  width: 18px;
  height: 18px;
  color: var(--main-color);
}

.applicationMessage p {
  font-family: var(--second-family);
  font-size: 14px;
  line-height: 1.55;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.profileLink {
  display: flex;
  align-self: flex-start;
  align-items: center;
  justify-content: center;
  padding: 8px 14px;
  border: 1px solid var(--main-color);
  border-radius: 24px;
  color: var(--main-color);
  font-size: 14px;
  font-weight: 800;
  text-align: center;
  text-decoration: none;
}

.reviewActions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.decisionButton {
  min-height: 42px;
  padding: 8px 14px;
  border: 1px solid;
  border-radius: 24px;
  background-color: #fff;
  font-size: 14px;
  font-weight: 800;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.acceptButton {
  border-color: #187443;
  color: #187443;
}

.rejectButton {
  border-color: #b42318;
  color: #b42318;
}

.decisionButton:disabled {
  cursor: wait;
  opacity: 0.55;
}

.actionError {
  color: #b42318;
  font-family: var(--second-family);
  font-size: 14px;
  line-height: 1.45;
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
  .reviewsPage {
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

  .reviewList {
    gap: 16px;
  }

  .reviewCard {
    gap: 18px;
    padding: 22px 24px;
  }

  .candidateAvatar {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
    font-size: 23px;
  }

  .candidateIdentity h2 {
    font-size: 22px;
  }

  .candidatePosition {
    font-size: 16px;
  }

  .reviewMeta {
    gap: 12px 24px;
    font-size: 15px;
  }

  .applicationMessage {
    padding: 18px;
  }

  .applicationMessage h3 {
    font-size: 17px;
  }

  .applicationMessage p {
    font-size: 16px;
  }

  .profileLink {
    padding: 9px 18px;
    font-size: 15px;
  }

  .decisionButton {
    min-height: 46px;
    padding: 9px 18px;
    font-size: 15px;
  }
}

@media screen and (min-width: 1440px) {
  .reviewsPage {
    padding: 24px 48px 48px;
  }

  .pageHeader h1 {
    font-size: 48px;
  }

  .reviewCard {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    column-gap: 32px;
    row-gap: 14px;
    padding: 24px 30px;
  }

  .candidateHeading {
    gap: 14px;
  }

  .reviewMeta {
    gap: 12px 20px;
  }

  .applicationMessage {
    grid-column: 2;
    grid-row: 1 / span 2;
  }

  .profileLink {
    grid-column: 1;
    grid-row: 3;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }

  .profileLink:hover {
    background-color: var(--main-color);
    color: #fff;
  }

  .acceptButton:hover:not(:disabled) {
    background-color: #187443;
    color: #fff;
  }

  .rejectButton:hover:not(:disabled) {
    background-color: #b42318;
    color: #fff;
  }

  .jobLink:hover {
    text-decoration-thickness: 2px;
  }
}
</style>
