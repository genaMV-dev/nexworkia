<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { getAllJobs } from '@/services/jobService'
import { getUserFriendlyError } from '@/lib/userFriendlyError'
import type { Job } from '@/types/job'
import {
  AkLaptopDevice,
  BsHouseAdd,
  BxBuildings,
  BsBriefcase,
  ReHomeOfficeLine,
  McFilter2Fill,
  AnOutlinedSearch,
  AkEyeOpen,
} from '@kalimahapps/vue-icons'

interface JobFilters {
  position: string
  industry: string
  experience: string
  salary: string
  workTypes: string[]
  company: string
}

const industryOptions = [
  { value: 'all', label: 'All Industries' },
  { value: 'it', label: 'IT & Software Development' },
  { value: 'healthcare', label: 'Healthcare & Medicine' },
  { value: 'legal', label: 'Legal Services' },
  { value: 'education', label: 'Education & Teaching' },
  { value: 'transportation', label: 'Transportation & Logistics' },
  { value: 'finance', label: 'Finance & Banking' },
  { value: 'marketing', label: 'Marketing & Advertising' },
  { value: 'engineering', label: 'Engineering & Manufacturing' },
  { value: 'sales', label: 'Sales & Retail' },
  { value: 'hospitality', label: 'Hospitality & Tourism' },
  { value: 'construction', label: 'Construction & Real Estate' },
]

const jobsPerPage = 6
const filters = reactive<JobFilters>({
  position: '',
  industry: 'all',
  experience: '',
  salary: '',
  workTypes: [],
  company: '',
})
const appliedFilters = ref<JobFilters>({
  ...filters,
  workTypes: [...filters.workTypes],
})
const jobs = ref<Job[]>([])
const isLoading = ref(true)
const loadError = ref('')
const currentPage = ref(1)
const searchQuery = ref('')
const filtersAreOpen = ref(false)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredJobs.value.length / jobsPerPage)),
)

const pageNumbers = computed(() => {
  const firstPage = Math.max(1, currentPage.value - 2)
  const lastPage = Math.min(totalPages.value, currentPage.value + 2)

  return Array.from(
    { length: lastPage - firstPage + 1 },
    (_, index) => firstPage + index,
  )
})

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function applyFilters() {
  appliedFilters.value = {
    ...filters,
    workTypes: [...filters.workTypes],
  }
  currentPage.value = 1
}

function clearFilters() {
  filters.position = ''
  filters.industry = 'all'
  filters.experience = ''
  filters.salary = ''
  filters.workTypes = []
  filters.company = ''
  applyFilters()
}

const filteredJobs = computed(() => {
  const activeFilters = appliedFilters.value
  const search = searchQuery.value.trim().toLowerCase()
  const position = activeFilters.position.trim().toLowerCase()
  const company = activeFilters.company.trim().toLowerCase()
  const maximumRequiredExperience =
    activeFilters.experience === '' ? null : Number(activeFilters.experience)
  const minimumSalary =
    activeFilters.salary === '' ? null : Number(activeFilters.salary)

  return jobs.value.filter((job) => {
    const matchesSearch =
      !search ||
      [
        job.position,
        job.company,
        job.companyDescription,
        job.industry,
        ...job.skills,
      ].some((value) => value.toLowerCase().includes(search))
    const matchesPosition =
      !position || job.position.toLowerCase().includes(position)
    const matchesIndustry =
      activeFilters.industry === 'all' ||
      job.industry === activeFilters.industry
    const matchesExperience =
      maximumRequiredExperience === null ||
      job.experience <= maximumRequiredExperience
    const matchesSalary = minimumSalary === null || job.salary >= minimumSalary
    const matchesWorkType =
      activeFilters.workTypes.length === 0 ||
      activeFilters.workTypes.includes(job.workFormat)
    const matchesCompany =
      !company || job.company.toLowerCase().includes(company)

    return (
      matchesSearch &&
      matchesPosition &&
      matchesIndustry &&
      matchesExperience &&
      matchesSalary &&
      matchesWorkType &&
      matchesCompany
    )
  })
})

const paginatedJobs = computed(() => {
  const start = (currentPage.value - 1) * jobsPerPage
  return filteredJobs.value.slice(start, start + jobsPerPage)
})

watch(searchQuery, () => {
  currentPage.value = 1
})

function goToPage(page: number) {
  if (page < 1 || page > totalPages.value || isLoading.value) return
  currentPage.value = page
}

async function loadAllJobs() {
  isLoading.value = true
  loadError.value = ''

  try {
    const firstPage = await getAllJobs({ page: 1, perPage: 100 })
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(0, firstPage.totalPages - 1) }, (_, index) =>
        getAllJobs({ page: index + 2, perPage: firstPage.perPage }),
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
      'We could not load jobs. Please try again later.',
    )
  } finally {
    isLoading.value = false
  }
}

onMounted(loadAllJobs)
</script>

<template>
  <main class="jobsPage">
    <div class="pageLayout">
      <aside class="desktopFilters">
        <h2 class="filterTitle"><McFilter2Fill />Filters</h2>
        <form class="filterForm" @submit.prevent="applyFilters">
          <label class="filterField">
            <span>Position</span>
            <input
              v-model="filters.position"
              type="text"
              placeholder="e.g. Frontend Developer"
            />
          </label>
          <label class="filterField">
            <span>Industry</span>
            <select v-model="filters.industry">
              <option
                v-for="industry in industryOptions"
                :key="industry.value"
                :value="industry.value"
              >
                {{ industry.label }}
              </option>
            </select>
          </label>
          <label class="filterField">
            <span>Experience (years)</span>
            <input
              v-model="filters.experience"
              type="number"
              min="0"
              placeholder="e.g. 3"
            />
          </label>
          <label class="filterField">
            <span>Minimum Salary (€)</span>
            <input
              v-model="filters.salary"
              type="number"
              min="0"
              placeholder="e.g. 3500"
            />
          </label>
          <fieldset class="workTypeField">
            <legend>Work Type</legend>
            <label
              v-for="workType in ['Remote', 'Hybrid', 'On-site']"
              :key="workType"
            >
              <input
                v-model="filters.workTypes"
                type="checkbox"
                :value="workType.toLowerCase()"
              />
              <span>{{ workType }}</span>
            </label>
          </fieldset>
          <label class="filterField">
            <span>Company</span>
            <input
              v-model="filters.company"
              type="text"
              placeholder="e.g. Nexworkia"
            />
          </label>
          <button class="applyFiltersButton" type="submit">
            Apply Filters
          </button>
          <button
            class="clearFiltersButton"
            type="button"
            @click="clearFilters"
          >
            Clear All
          </button>
        </form>
      </aside>

      <section class="jobContent">
        <header class="pageHeading">
          <h1>Find Jobs</h1>
          <p>Search open positions and find your next opportunity.</p>
        </header>

        <label class="searchField">
          <AnOutlinedSearch />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search by position, company, skills or keywords..."
          />
        </label>

        <div class="mobileFilterArea">
          <button
            class="mobileFilterButton"
            type="button"
            :aria-expanded="filtersAreOpen"
            @click="filtersAreOpen = !filtersAreOpen"
          >
            <McFilter2Fill />
            Filters
          </button>
          <aside v-if="filtersAreOpen" class="mobileFilters">
            <h2 class="filterTitle"><McFilter2Fill />Filters</h2>
            <form class="filterForm" @submit.prevent="applyFilters">
              <label class="filterField">
                <span>Position</span>
                <input
                  v-model="filters.position"
                  type="text"
                  placeholder="e.g. Frontend Developer"
                />
              </label>
              <label class="filterField">
                <span>Industry</span>
                <select v-model="filters.industry">
                  <option
                    v-for="industry in industryOptions"
                    :key="industry.value"
                    :value="industry.value"
                  >
                    {{ industry.label }}
                  </option>
                </select>
              </label>
              <label class="filterField">
                <span>Experience (years)</span>
                <input
                  v-model="filters.experience"
                  type="number"
                  min="0"
                  placeholder="e.g. 3"
                />
              </label>
              <label class="filterField">
                <span>Minimum Salary (€)</span>
                <input
                  v-model="filters.salary"
                  type="number"
                  min="0"
                  placeholder="e.g. 3500"
                />
              </label>
              <fieldset class="workTypeField">
                <legend>Work Type</legend>
                <label
                  v-for="workType in ['Remote', 'Hybrid', 'On-site']"
                  :key="workType"
                >
                  <input
                    v-model="filters.workTypes"
                    type="checkbox"
                    :value="workType.toLowerCase()"
                  />
                  <span>{{ workType }}</span>
                </label>
              </fieldset>
              <label class="filterField">
                <span>Company</span>
                <input
                  v-model="filters.company"
                  type="text"
                  placeholder="e.g. Nexworkia"
                />
              </label>
              <button class="applyFiltersButton" type="submit">
                Apply Filters
              </button>
              <button
                class="clearFiltersButton"
                type="button"
                @click="clearFilters"
              >
                Clear All
              </button>
            </form>
          </aside>
        </div>

        <p v-if="isLoading" class="pageState">Loading jobs...</p>
        <p v-else-if="loadError" class="pageState pageError" role="alert">
          {{ loadError }}
        </p>
        <p v-else-if="filteredJobs.length === 0" class="pageState">
          No jobs found.
        </p>
        <ul v-else class="jobsList">
          <li class="jobCard" v-for="job in paginatedJobs" :key="job._id">
            <div class="jobSummary">
              <h2 class="jobTitle">{{ job.position }}</h2>
              <p class="companyName">{{ job.company }}</p>
              <div class="jobMeta">
                <span><BsBriefcase />{{ capitalize(job.industry) }}</span>
                <span>
                  <AkLaptopDevice v-if="job.workFormat === 'remote'" />
                  <BxBuildings v-else-if="job.workFormat === 'on-site'" />
                  <BsHouseAdd v-else />
                  {{ capitalize(job.workFormat) }}
                </span>
                <span><ReHomeOfficeLine />{{ job.experience }}+ years</span>
              </div>
              <ul class="skillList">
                <li
                  v-for="skill in job.skills.slice(0, 3)"
                  :key="skill"
                  class="skillItem"
                >
                  {{ skill }}
                </li>
                <li v-if="job.skills.length > 3" class="skillMore">...</li>
              </ul>
            </div>
            <div class="jobSalary">
              <span>Salary</span>
              <strong>€{{ job.salary.toLocaleString('en-US') }} / month</strong>
            </div>
            <RouterLink class="moreLink" :to="'/jobs/' + job._id"
              ><AkEyeOpen />View Job</RouterLink
            >
          </li>
        </ul>

        <nav
          v-if="!isLoading && !loadError && totalPages > 1"
          class="pagination"
          aria-label="Jobs pagination"
        >
          <button
            type="button"
            :disabled="isLoading || currentPage === 1"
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
            :disabled="isLoading"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
          <button
            type="button"
            :disabled="isLoading || currentPage === totalPages"
            @click="goToPage(currentPage + 1)"
          >
            Next
          </button>
        </nav>
      </section>
    </div>
  </main>
</template>

<style scoped>
.container {
  padding: 12px;
  color: var(--third-color);
}

.pageState {
  margin: 24px 0;
  text-align: center;
  font-family: var(--second-family);
}

.pageError {
  color: #b42318;
}

.title {
  text-align: center;
  font-size: 36px;
  font-weight: 900;
  margin-bottom: 16px;
}

.info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  font-size: 16px;
  font-weight: 400;
  margin-bottom: 4px;
}

.infoItem {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.jobsList {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.jobItem {
  background-color: var(--second-color);
  font-family: var(--second-family);
  padding: 8px;
  padding-bottom: 20px;
  border-radius: 16px;
}

.skillList {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 20px;
}

.skillItem {
  padding: 4px;
  border: 1px solid var(--third-color);
  border-radius: 16px;
  background-color: rgb(255 255 255 / 55%);
  white-space: nowrap;
  font-size: 16px;
  font-weight: 400;
}

.skillMore {
  padding: 4px;
  font-size: 16px;
  font-weight: 400;
}

.jobTitle {
  font-family: var(--font-family);
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 4px;
}

.salary {
  font-size: 16px;
  font-weight: 400;
  margin-bottom: 8px;
}

.accent {
  color: var(--salary);
  font-weight: 600;
  font-size: 18px;
}

.moreLink {
  padding: 8px 28px;
  background-color: var(--main-color);
  border: 2px solid var(--main-color);
  border-radius: 48px;
  color: var(--second-color);
  font-size: 18px;
  font-weight: 600;
}

@media screen and (min-width: 768px) {
  .container {
    padding: 12px 52px;
  }

  .title {
    font-size: 64px;
  }

  .jobItem {
    padding: 16px;
    padding-bottom: 28px;
  }

  .jobTitle {
    font-size: 32px;
  }

  .info {
    font-size: 20px;
  }

  .salary {
    font-size: 20px;
  }

  .accent {
    font-size: 24px;
  }

  .skillList {
    margin-bottom: 36px;
  }

  .skillItem {
    padding: 8px;
    font-size: 20px;
  }

  .skillMore {
    padding: 3px 8px;
    font-size: 20px;
  }

  .moreLink {
    padding: 8px 80px;
    font-size: 36px;
  }
}

@media screen and (min-width: 1440px) {
  .container {
    padding: 12px 200px;
  }

  .moreLink {
    transition:
      0.3s padding ease,
      0.3s font-size ease;
    font-size: 40px;
  }

  .moreLink:hover {
    padding: 10px 100px;
    font-size: 48px;
  }
}

.jobsPage {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 12px 8px 32px;
  color: var(--third-color);
}

.pageLayout {
  display: block;
}

.desktopFilters {
  display: none;
}

.pageHeading {
  margin: 0 auto 16px;
  text-align: center;
}

.pageHeading h1 {
  font-size: 30px;
  font-weight: 900;
  line-height: 1.1;
}

.pageHeading p {
  margin: 6px auto 0;
  font-family: var(--second-family);
  font-size: 14px;
}

.searchField {
  display: flex;
  min-width: 0;
  min-height: 40px;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 0 10px;
  border: 1px solid #cbd0d5;
  border-radius: 9px;
  background-color: #fff;
}

.searchField svg {
  flex: 0 0 16px;
  width: 16px;
  height: 16px;
}

.searchField input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--third-color);
  font-family: var(--second-family);
  font-size: 12px;
}

.mobileFilterArea {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.mobileFilterButton {
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid #cbd0d5;
  border-radius: 9px;
  background-color: #fffaf6;
  color: var(--third-color);
  font-size: 15px;
  font-weight: 800;
}

.mobileFilterButton svg {
  width: 18px;
  height: 18px;
}

.mobileFilters {
  padding: 12px;
  border-radius: 12px;
  background-color: #fff6ed;
}

.filterTitle {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  font-size: 20px;
  font-weight: 900;
}

.filterTitle svg {
  width: 20px;
  height: 20px;
}

.filterForm {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filterField {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 13px;
  font-weight: 700;
}

.filterField input,
.filterField select {
  width: 100%;
  min-width: 0;
  height: 36px;
  padding: 0 10px;
  border: 1px solid #cbd0d5;
  border-radius: 9px;
  background-color: #fff;
  color: var(--third-color);
  font-family: var(--second-family);
  font-size: 12px;
}

.workTypeField {
  display: flex;
  flex-direction: column;
  gap: 5px;
  border: 0;
  font-size: 13px;
}

.workTypeField legend {
  margin-bottom: 3px;
  font-weight: 700;
}

.workTypeField label {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 18px;
  font-size: 12px;
}

.workTypeField input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--main-color);
}

.applyFiltersButton {
  min-height: 38px;
  margin-top: 3px;
  border-radius: 10px;
  background-color: var(--main-color);
  color: white;
  font-size: 13px;
  font-weight: 800;
}

.clearFiltersButton {
  align-self: center;
  color: #536273;
  font-size: 12px;
  text-decoration: underline;
}

.pageState {
  margin: 24px 0;
  text-align: center;
  font-family: var(--second-family);
}

.pageError {
  color: #b42318;
}

.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
}

.pagination button {
  min-width: 36px;
  min-height: 36px;
  padding: 0 10px;
  border: 1px solid #cbd0d5;
  border-radius: 9px;
  background-color: #fff;
  color: var(--third-color);
  font-family: var(--second-family);
  font-size: 13px;
  font-weight: 700;
}

.pagination button.is-current {
  border-color: var(--main-color);
  background-color: var(--main-color);
  color: white;
}

.pagination button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.jobsList {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.jobCard {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: 14px;
  background-color: var(--second-color);
}

.jobSummary {
  min-width: 0;
}

.jobTitle {
  margin-bottom: 0;
  font-size: 16px;
  font-weight: 900;
  line-height: 1.2;
}

.companyName {
  margin-top: 2px;
  color: var(--main-color);
  font-size: 12px;
  font-weight: 800;
}

.jobMeta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  margin-top: 6px;
  font-family: var(--second-family);
  font-size: 11px;
}

.jobMeta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.jobMeta svg {
  flex: 0 0 14px;
  width: 14px;
  height: 14px;
}

.skillList {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
  margin-bottom: 0;
}

.skillItem,
.skillMore {
  display: inline-flex;
  min-height: 21px;
  align-items: center;
  padding: 2px 6px;
  border: 1px solid rgb(36 36 66 / 25%);
  border-radius: 16px;
  background-color: rgb(255 255 255 / 55%);
  font-family: var(--second-family);
  font-size: 10px;
  white-space: nowrap;
}

.skillMore {
  padding: 2px 7px;
  font-size: 13px;
  font-weight: 700;
}

.jobSalary span {
  display: block;
  margin-bottom: 1px;
  color: #536273;
  font-family: var(--second-family);
  font-size: 10px;
}

.jobSalary strong {
  color: var(--salary);
  font-size: 15px;
  font-weight: 900;
}

.moreLink {
  display: flex;
  min-height: 30px;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0;
  border: 1px solid var(--main-color);
  border-radius: 18px;
  background-color: transparent;
  color: var(--main-color);
  font-size: 12px;
  font-weight: 800;
}

.moreLink svg {
  width: 15px;
  height: 15px;
}

@media screen and (min-width: 768px) and (max-width: 1439px) {
  .jobsPage {
    padding: 20px 24px 40px;
  }

  .pageHeading {
    margin-bottom: 20px;
  }

  .pageHeading h1 {
    font-size: 40px;
  }

  .pageHeading p {
    font-size: 16px;
  }

  .searchField {
    min-height: 46px;
    margin-bottom: 12px;
    padding: 0 14px;
  }

  .searchField input {
    font-size: 14px;
  }

  .mobileFilterArea {
    margin-bottom: 16px;
  }

  .mobileFilterButton {
    min-height: 44px;
  }

  .mobileFilters {
    max-width: 440px;
    padding: 20px;
    border-radius: 16px;
  }

  .filterTitle {
    gap: 12px;
    margin-bottom: 18px;
    font-size: 24px;
  }

  .filterTitle svg {
    width: 24px;
    height: 24px;
  }

  .filterForm {
    gap: 16px;
  }

  .filterField {
    gap: 7px;
    font-size: 15px;
  }

  .filterField input,
  .filterField select {
    height: 42px;
    padding: 0 12px;
    font-size: 14px;
  }

  .workTypeField {
    gap: 7px;
    font-size: 15px;
  }

  .workTypeField label {
    min-height: 22px;
    font-size: 14px;
  }

  .workTypeField input {
    width: 18px;
    height: 18px;
  }

  .applyFiltersButton {
    min-height: 44px;
    font-size: 15px;
  }

  .clearFiltersButton {
    font-size: 14px;
  }

  .jobsList {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .jobCard {
    gap: 12px;
    padding: 16px;
    border-radius: 16px;
  }

  .jobTitle {
    font-size: 20px;
  }

  .companyName {
    font-size: 15px;
  }

  .jobMeta {
    gap: 8px 12px;
    font-size: 13px;
  }

  .jobMeta svg {
    flex-basis: 17px;
    width: 17px;
    height: 17px;
  }

  .skillList {
    gap: 6px;
    margin-top: 10px;
  }

  .skillItem,
  .skillMore {
    min-height: 27px;
    padding: 4px 9px;
    font-size: 12px;
  }

  .jobSalary span {
    font-size: 13px;
  }

  .jobSalary strong {
    font-size: 19px;
  }

  .moreLink {
    min-height: 38px;
    padding: 0;
    font-size: 14px;
  }
}

@media screen and (min-width: 1440px) {
  .jobsPage {
    padding: 24px 20px 40px;
  }

  .pageLayout {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    align-items: start;
    gap: 28px;
  }

  .desktopFilters {
    display: block;
    padding: 20px;
    border-radius: 16px;
    background-color: #fff6ed;
  }

  .filterTitle {
    gap: 12px;
    margin-bottom: 22px;
    font-size: 22px;
  }

  .filterTitle svg {
    width: 22px;
    height: 22px;
  }

  .filterForm {
    gap: 16px;
  }

  .filterField {
    gap: 6px;
    font-size: 14px;
    font-weight: 800;
  }

  .filterField input,
  .filterField select {
    height: 42px;
    padding: 0 12px;
    font-size: 13px;
  }

  .workTypeField {
    gap: 8px;
    font-size: 14px;
  }

  .workTypeField legend {
    margin-bottom: 2px;
    font-weight: 800;
  }

  .workTypeField label {
    gap: 10px;
    font-family: var(--second-family);
    font-size: 14px;
  }

  .workTypeField input {
    width: 18px;
    height: 18px;
  }

  .applyFiltersButton {
    min-height: 44px;
    margin-top: 4px;
    font-size: 14px;
  }

  .clearFiltersButton {
    font-size: 14px;
  }

  .pageHeading {
    margin: -4px 0 24px;
  }

  .pageHeading h1 {
    font-size: 48px;
  }

  .pageHeading p {
    margin-top: 8px;
    font-size: 18px;
  }

  .searchField {
    min-height: 46px;
    margin-bottom: 20px;
    padding: 0 14px;
    border-radius: 10px;
  }

  .searchField svg {
    flex-basis: 20px;
    width: 20px;
    height: 20px;
  }

  .searchField input {
    font-size: 14px;
  }

  .mobileFilterArea {
    display: none;
  }

  .jobsList {
    gap: 12px;
  }

  .jobCard {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 190px 150px;
    align-items: center;
    gap: 16px;
    min-height: 134px;
    padding: 16px 20px;
    border-radius: 16px;
  }

  .jobTitle {
    font-size: 22px;
  }

  .companyName {
    font-size: 15px;
  }

  .jobMeta {
    gap: 8px 24px;
    margin-top: 8px;
    font-size: 14px;
  }

  .jobMeta svg {
    flex-basis: 19px;
    width: 19px;
    height: 19px;
  }

  .skillList {
    gap: 8px;
    margin-top: 10px;
  }

  .skillItem,
  .skillMore {
    min-height: 29px;
    padding: 4px 12px;
    font-size: 13px;
  }

  .jobSalary {
    min-height: 56px;
    padding-left: 22px;
    border-left: 1px solid rgb(36 36 66 / 20%);
  }

  .jobSalary span {
    font-size: 12px;
  }

  .jobSalary strong {
    font-size: 18px;
  }

  .moreLink {
    min-height: 42px;
    padding: 0;
    font-size: 15px;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }

  .moreLink:hover {
    background-color: var(--main-color);
    color: white;
    padding: 0;
    font-size: 15px;
  }
}
</style>
