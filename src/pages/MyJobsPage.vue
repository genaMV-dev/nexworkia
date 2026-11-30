<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { deleteJobById, getMyJobs } from '@/services/jobService'
import { getUserFriendlyError } from '@/lib/userFriendlyError'
import type { Job } from '@/types/job'
import {
  AkCirclePlus,
  BsBriefcase,
  AkLaptopDevice,
  BsHouseAdd,
  BxBuildings,
  ReHomeOfficeLine,
  AkCalendar,
  AkEyeOpen,
  ByEdit,
  McDelete3Line,
} from '@kalimahapps/vue-icons'

const jobsPerPage = 4
const jobs = ref<Job[]>([])
const currentPage = ref(1)
const isLoading = ref(true)
const loadError = ref('')
const deleteError = ref('')
const statusMessage = ref('')
const deletingJobId = ref<string | null>(null)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(jobs.value.length / jobsPerPage)),
)

const pageNumbers = computed(() => {
  const firstPage = Math.max(1, currentPage.value - 2)
  const lastPage = Math.min(totalPages.value, currentPage.value + 2)

  return Array.from(
    { length: lastPage - firstPage + 1 },
    (_, index) => firstPage + index,
  )
})

const paginatedJobs = computed(() => {
  const start = (currentPage.value - 1) * jobsPerPage
  return jobs.value.slice(start, start + jobsPerPage)
})

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function formatIndustry(industry: string) {
  return industry === 'it' ? 'IT' : capitalize(industry)
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))
}

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value || isLoading.value) return
  currentPage.value = page
}

async function loadMyJobs() {
  isLoading.value = true
  loadError.value = ''

  try {
    const firstPage = await getMyJobs({ page: 1, perPage: 100 })
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, (_, index) =>
        getMyJobs({ page: index + 2, perPage: firstPage.perPage }),
      ),
    )
    const allJobs = [
      ...firstPage.jobs,
      ...remainingPages.flatMap((response) => response.jobs),
    ]
    jobs.value = Array.from(
      new Map(allJobs.map((job) => [job._id, job])).values(),
    )
  } catch (error) {
    loadError.value = getUserFriendlyError(
      error,
      'We could not load your job postings. Please try again later.',
    )
  } finally {
    isLoading.value = false
  }
}

async function deleteJob(job: Job) {
  deleteError.value = ''
  statusMessage.value = ''
  deletingJobId.value = job._id

  try {
    await deleteJobById(job._id)
    jobs.value = jobs.value.filter((item) => item._id !== job._id)
    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value
    }
    statusMessage.value = 'Job posting deleted.'
  } catch (error) {
    deleteError.value = getUserFriendlyError(
      error,
      'We could not delete this job posting. Please try again.',
    )
  } finally {
    deletingJobId.value = null
  }
}

onMounted(loadMyJobs)
</script>

<template>
  <main class="myJobsPage">
    <header class="pageHeader">
      <div>
        <h1>My Jobs</h1>
        <p>
          Manage your job postings, track their details, and update them anytime.
        </p>
      </div>
      <RouterLink class="postJobButton" to="/post-job">
        <AkCirclePlus />
        Post a Job
      </RouterLink>
    </header>

    <p v-if="isLoading" class="pageState">Loading your job postings...</p>
    <p v-else-if="loadError" class="pageState pageError" role="alert">
      {{ loadError }}
    </p>
    <template v-else>
      <p v-if="deleteError" class="actionMessage actionError" role="alert">
        {{ deleteError }}
      </p>
      <p v-if="statusMessage" class="actionMessage" role="status">
        {{ statusMessage }}
      </p>
      <p v-if="jobs.length === 0" class="pageState emptyState">
        You haven’t posted any jobs yet.
      </p>

      <ul v-else class="jobList">
        <li v-for="job in paginatedJobs" :key="job._id" class="jobCard">
          <div class="jobSummary">
            <h2>{{ job.position }}</h2>
            <p class="companyName">{{ job.company }}</p>
            <div class="jobMeta">
              <span><BsBriefcase />{{ formatIndustry(job.industry) }}</span>
              <span>
                <AkLaptopDevice v-if="job.workFormat === 'remote'" />
                <BxBuildings v-else-if="job.workFormat === 'on-site'" />
                <BsHouseAdd v-else />
                {{ capitalize(job.workFormat) }}
              </span>
              <span><ReHomeOfficeLine />{{ job.experience }}+ years</span>
            </div>
            <ul class="skillList">
              <li v-for="skill in job.skills.slice(0, 3)" :key="skill">
                {{ skill }}
              </li>
              <li v-if="job.skills.length > 3" class="moreSkills">...</li>
            </ul>
          </div>

          <div class="jobActions">
            <p class="postedDate">
              <AkCalendar />
              <span>Posted: {{ formatDate(job.createdAt) }}</span>
            </p>
            <div class="actionButtons">
              <RouterLink class="jobAction viewAction" :to="'/jobs/' + job._id">
                <AkEyeOpen />
                View
              </RouterLink>
              <RouterLink
                class="jobAction editAction"
                :to="{ path: '/my-jobs/edit', query: { id: job._id } }"
              >
                <ByEdit />
                Edit
              </RouterLink>
              <button
                class="jobAction deleteAction"
                type="button"
                :disabled="deletingJobId !== null"
                @click="deleteJob(job)"
              >
                <McDelete3Line />
                {{ deletingJobId === job._id ? 'Deleting...' : 'Delete' }}
              </button>
            </div>
          </div>
        </li>
      </ul>

      <nav
        v-if="jobs.length > jobsPerPage"
        class="pagination"
        aria-label="My jobs pagination"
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
.myJobsPage {
  min-height: 100%;
  padding: 18px 12px 32px;
  color: var(--third-color);
}

.pageHeader {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.pageHeader h1 {
  margin-bottom: 4px;
  font-size: 36px;
  font-weight: 900;
  line-height: 1.1;
}

.pageHeader p {
  max-width: 680px;
  font-family: var(--second-family);
  font-size: 15px;
  line-height: 1.45;
}

.postJobButton {
  display: inline-flex;
  min-height: 46px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 20px;
  border: 2px solid var(--main-color);
  border-radius: 48px;
  background-color: var(--main-color);
  color: white;
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
}

.postJobButton svg {
  width: 20px;
  height: 20px;
}

.pageState,
.actionMessage {
  margin: 24px 0;
  font-family: var(--second-family);
  text-align: center;
}

.pageError,
.actionError {
  color: #b42318;
}

.jobList {
  display: grid;
  gap: 12px;
}

.jobCard {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 16px;
  border-radius: 16px;
  background-color: var(--second-color);
}

.jobSummary {
  min-width: 0;
}

.jobSummary h2 {
  margin-bottom: 2px;
  font-size: 21px;
  font-weight: 900;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.companyName {
  margin-bottom: 8px;
  color: var(--main-color);
  font-size: 15px;
  font-weight: 800;
}

.jobMeta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  margin-bottom: 10px;
  font-family: var(--second-family);
  font-size: 14px;
}

.jobMeta span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}

.jobMeta svg {
  flex: 0 0 17px;
  width: 17px;
  height: 17px;
}

.skillList {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.skillList li {
  padding: 4px 11px;
  border-radius: 16px;
  background-color: #fff;
  box-shadow: 0 2px 6px rgb(0 0 0 / 12%);
  font-family: var(--second-family);
  font-size: 12px;
  white-space: nowrap;
}

.skillList .moreSkills {
  min-width: 34px;
  text-align: center;
}

.jobActions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid rgb(77 77 77 / 20%);
}

.postedDate {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--second-family);
  font-size: 14px;
  white-space: nowrap;
}

.postedDate svg {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
}

.actionButtons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.jobAction {
  display: inline-flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1.5px solid var(--main-color);
  border-radius: 24px;
  background-color: transparent;
  color: var(--main-color);
  font-size: 14px;
  font-weight: 800;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
}

.jobAction svg {
  width: 17px;
  height: 17px;
}

.deleteAction {
  border-color: #df1e1e;
  color: #df1e1e;
  cursor: pointer;
}

.deleteAction:disabled {
  cursor: wait;
  opacity: 0.6;
}

.emptyState {
  padding: 28px 12px;
  border-radius: 16px;
  background-color: var(--second-color);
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
  background-color: white;
  color: var(--main-color);
  font-weight: 700;
}

.pagination button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.pagination .is-current {
  background-color: var(--main-color);
  color: white;
}

@media screen and (min-width: 768px) {
  .myJobsPage {
    padding: 24px 24px 40px;
  }

  .pageHeader {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 28px;
  }

  .pageHeader h1 {
    font-size: 44px;
  }

  .pageHeader p {
    font-size: 17px;
  }

  .postJobButton {
    min-width: 180px;
    flex: 0 0 auto;
  }

  .jobCard {
    padding: 20px 24px;
  }

  .jobSummary h2 {
    font-size: 24px;
  }

  .companyName {
    font-size: 17px;
  }

  .jobMeta {
    gap: 8px 18px;
    font-size: 16px;
  }

  .jobActions {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .postedDate {
    font-size: 16px;
  }

  .actionButtons {
    gap: 12px;
  }

  .jobAction {
    min-width: 96px;
    min-height: 44px;
    font-size: 16px;
  }
}

@media screen and (min-width: 1440px) {
  .myJobsPage {
    padding: 24px 160px;
  }

  .pageHeader h1 {
    font-size: 48px;
  }

  .pageHeader p {
    font-size: 18px;
  }

  .postJobButton {
    min-width: 184px;
    min-height: 48px;
    font-size: 18px;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }

  .postJobButton:hover {
    background-color: white;
    color: var(--main-color);
  }

  .jobList {
    gap: 10px;
  }

  .jobCard {
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    align-items: center;
    gap: 24px;
    min-height: 120px;
    padding: 12px 28px;
    border-radius: 16px;
  }

  .jobSummary {
    min-width: 0;
  }

  .jobSummary h2 {
    font-size: 23px;
  }

  .companyName {
    margin-bottom: 6px;
    font-size: 16px;
  }

  .jobMeta {
    gap: 8px 20px;
    margin-bottom: 8px;
    font-size: 15px;
  }

  .skillList li {
    padding: 4px 12px;
    font-size: 13px;
  }

  .jobActions {
    display: grid;
    grid-template-columns: minmax(150px, 1fr) auto;
    gap: 16px;
    min-height: 82px;
    align-content: center;
    padding: 0 0 0 24px;
    border-top: 0;
    border-left: 1px solid rgb(77 77 77 / 25%);
  }

  .postedDate {
    font-size: 16px;
  }

  .actionButtons {
    flex-wrap: nowrap;
    gap: 12px;
  }

  .jobAction {
    min-width: 98px;
    padding: 7px 14px;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }

  .viewAction:hover,
  .editAction:hover {
    background-color: var(--main-color);
    color: white;
  }

  .deleteAction:hover {
    background-color: #df1e1e;
    color: white;
  }

  .deleteAction:disabled:hover {
    background-color: transparent;
    color: #df1e1e;
  }
}
</style>
