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

const invitationsPerPage = 6
const invitations = ref<Interaction[]>([])
const currentPage = ref(1)
const isLoading = ref(true)
const loadError = ref('')
const updatingInvitationId = ref('')
const updatingStatus = ref<'accepted' | 'rejected' | ''>('')
const actionErrors = ref<Record<string, string>>({})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(invitations.value.length / invitationsPerPage)),
)

const pageNumbers = computed(() => {
  const firstPage = Math.max(1, currentPage.value - 2)
  const lastPage = Math.min(totalPages.value, currentPage.value + 2)

  return Array.from(
    { length: lastPage - firstPage + 1 },
    (_, index) => firstPage + index,
  )
})

const paginatedInvitations = computed(() => {
  const start = (currentPage.value - 1) * invitationsPerPage
  return invitations.value.slice(start, start + invitationsPerPage)
})

function getSender(interaction: Interaction) {
  const sender = interaction.senderId
  return sender && typeof sender !== 'string' ? sender : null
}

function getSenderName(interaction: Interaction) {
  const sender = getSender(interaction)
  if (!sender) return 'Employer'

  const name = `${sender.firstname} ${sender.lastname}`.trim()
  return name || sender.companyName || 'Employer'
}

function getSenderCompany(interaction: Interaction) {
  return getSender(interaction)?.companyName
}

function getSenderLocation(interaction: Interaction) {
  return getSender(interaction)?.location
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

async function setInvitationStatus(
  invitation: Interaction,
  status: 'accepted' | 'rejected',
) {
  if (invitation.status !== 'pending' || updatingInvitationId.value) return

  updatingInvitationId.value = invitation._id
  updatingStatus.value = status
  delete actionErrors.value[invitation._id]

  try {
    const updatedInvitation = await updateInteractionStatus(invitation._id, {
      status,
    })
    invitation.status = updatedInvitation.status
  } catch (error) {
    actionErrors.value[invitation._id] = getUserFriendlyError(
      error,
      'We could not update this invitation. Please try again.',
    )
  } finally {
    updatingInvitationId.value = ''
    updatingStatus.value = ''
  }
}

async function loadInvitations() {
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

    invitations.value = Array.from(
      new Map(
        allInteractions
          .filter((interaction) => interaction.type === 'invitation')
          .map((interaction) => [interaction._id, interaction]),
      ).values(),
    )
  } catch (error) {
    loadError.value = getUserFriendlyError(
      error,
      'We could not load your interview invitations. Please try again later.',
    )
  } finally {
    isLoading.value = false
  }
}

onMounted(loadInvitations)
</script>

<template>
  <main class="invitationsPage">
    <header class="pageHeader">
      <h1>Interview Invitations</h1>
      <p>Review interview invitations sent to you by employers.</p>
    </header>

    <p v-if="isLoading" class="pageState">Loading invitations...</p>
    <p v-else-if="loadError" class="pageState pageError" role="alert">
      {{ loadError }}
    </p>
    <p v-else-if="invitations.length === 0" class="pageState emptyState">
      You haven’t received any interview invitations yet.
    </p>

    <template v-else>
      <ul class="invitationList">
        <li
          v-for="invitation in paginatedInvitations"
          :key="invitation._id"
          class="invitationCard"
        >
          <div class="employerDetails">
            <div class="employerHeading">
              <span class="employerAvatar" aria-hidden="true">
                {{ getSenderName(invitation).charAt(0).toUpperCase() }}
              </span>
              <div class="employerIdentity">
                <h2>{{ getSenderName(invitation) }}</h2>
                <p v-if="getSenderCompany(invitation)" class="companyName">
                  {{ getSenderCompany(invitation) }}
                </p>
              </div>
              <span
                class="statusBadge"
                :class="`status-${invitation.status}`"
              >
                {{ capitalize(invitation.status) }}
              </span>
            </div>

            <div class="invitationMeta">
              <span v-if="getSenderLocation(invitation)">
                <AkLocation />
                {{ getSenderLocation(invitation) }}
              </span>
              <span>
                <AkCalendar />
                Received {{ formatDate(invitation.createdAt) }}
              </span>
              <RouterLink
                v-if="getJobId(invitation)"
                class="jobLink"
                :to="`/jobs/${getJobId(invitation)}`"
              >
                <BsBriefcase />
                {{ getJobTitle(invitation) }}
              </RouterLink>
              <span v-else>
                <BsBriefcase />
                General interview invitation
              </span>
            </div>
          </div>

          <div class="invitationMessage">
            <h3><CaEmail /> Invitation message</h3>
            <p>{{ invitation.message }}</p>
          </div>

          <div v-if="invitation.status === 'pending'" class="invitationActions">
            <button
              class="decisionButton acceptButton"
              type="button"
              :disabled="Boolean(updatingInvitationId)"
              @click="setInvitationStatus(invitation, 'accepted')"
            >
              {{
                updatingInvitationId === invitation._id &&
                updatingStatus === 'accepted'
                  ? 'Accepting...'
                  : 'Accept invitation'
              }}
            </button>
            <button
              class="decisionButton rejectButton"
              type="button"
              :disabled="Boolean(updatingInvitationId)"
              @click="setInvitationStatus(invitation, 'rejected')"
            >
              {{
                updatingInvitationId === invitation._id &&
                updatingStatus === 'rejected'
                  ? 'Rejecting...'
                  : 'Decline invitation'
              }}
            </button>
          </div>
          <p
            v-if="actionErrors[invitation._id]"
            class="actionError"
            role="alert"
          >
            {{ actionErrors[invitation._id] }}
          </p>
        </li>
      </ul>

      <nav
        v-if="totalPages > 1"
        class="pagination"
        aria-label="Interview invitations pagination"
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
.invitationsPage {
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

.invitationList {
  display: grid;
  gap: 14px;
}

.invitationCard {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 16px;
  padding: 18px 16px;
  border-radius: 16px;
  background-color: var(--second-color);
}

.employerDetails {
  min-width: 0;
}

.employerHeading {
  display: flex;
  align-items: center;
  gap: 10px;
}

.employerAvatar {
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

.employerIdentity {
  min-width: 0;
  flex: 1;
}

.employerIdentity h2 {
  font-size: 19px;
  font-weight: 900;
  overflow-wrap: anywhere;
}

.companyName {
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

.invitationMeta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-top: 14px;
  font-family: var(--second-family);
  font-size: 13px;
}

.invitationMeta span,
.jobLink {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.invitationMeta svg,
.jobLink svg,
.invitationMessage h3 svg {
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

.invitationMessage {
  padding: 14px;
  border-radius: 12px;
  background-color: rgb(255 255 255 / 65%);
}

.invitationMessage h3 {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 800;
}

.invitationMessage h3 svg {
  color: var(--main-color);
}

.invitationMessage p {
  font-family: var(--second-family);
  font-size: 14px;
  line-height: 1.55;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.invitationActions {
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
  .invitationsPage {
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

  .invitationList {
    gap: 16px;
  }

  .invitationCard {
    gap: 18px;
    padding: 22px 24px;
  }

  .employerAvatar {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
    font-size: 23px;
  }

  .employerIdentity h2 {
    font-size: 22px;
  }

  .companyName {
    font-size: 16px;
  }

  .invitationMeta {
    gap: 12px 24px;
    font-size: 15px;
  }

  .invitationMessage {
    padding: 18px;
  }

  .invitationMessage h3 {
    font-size: 17px;
  }

  .invitationMessage p {
    font-size: 16px;
  }

  .decisionButton {
    min-height: 46px;
    padding: 9px 18px;
    font-size: 15px;
  }
}

@media screen and (min-width: 1440px) {
  .invitationsPage {
    padding: 24px 48px 48px;
  }

  .pageHeader h1 {
    font-size: 48px;
  }

  .invitationCard {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    column-gap: 32px;
    row-gap: 14px;
    padding: 24px 30px;
  }

  .employerHeading,
  .invitationMeta,
  .invitationActions,
  .actionError {
    grid-column: 1;
  }

  .invitationMeta {
    gap: 12px 20px;
  }

  .invitationMessage {
    grid-column: 2;
    grid-row: 1 / span 2;
  }

  .invitationActions {
    grid-row: 3;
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
