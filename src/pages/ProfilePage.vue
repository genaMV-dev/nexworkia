<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getCurrentUser, getUserById } from '@/services/userService'
import { useAuthStore } from '@/stores/authStore'
import { getUserFriendlyError } from '@/lib/userFriendlyError'
import type { User } from '@/types/user'
import {
  ByEdit,
  AkLocation,
  AkLaptopDevice,
  McCoin2Line,
  BsHouseAdd,
  BxBuildings,
  CaEmail,
  AkCalendar,
  CaSkillLevel,
  AkGlobe,
  BsBriefcase,
  CoEducation,
  IcEmptyPage,
  FaRegFilePdf,
} from '@kalimahapps/vue-icons'

const props = defineProps<{
  employeeId?: string
}>()

const authStore = useAuthStore()
const profile = ref<User | null>(null)
const isLoading = ref(true)
const loadError = ref('')
const resumeHref = computed(() => {
  if (profile.value?.role !== 'employee' || !profile.value.resume?.trim()) {
    return null
  }

  try {
    const url = new URL(profile.value.resume.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.href
      : null
  } catch {
    return null
  }
})

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date))

const formatWorkFormat = (workFormat: string) =>
  workFormat.charAt(0).toUpperCase() + workFormat.slice(1)

let profileLoadRequest = 0

watch(
 () => props.employeeId,
 async (employeeId) => {
   const requestId = ++profileLoadRequest
   profile.value = null
   loadError.value = ''
   isLoading.value = true

   try {
     let loadedProfile: User
     if (employeeId) {
       loadedProfile = await getUserById(employeeId)
     } else {
       loadedProfile = await getCurrentUser()
     }

     if (requestId === profileLoadRequest) {
       profile.value = loadedProfile
       if (!employeeId) authStore.setUser(loadedProfile)
     }
   } catch (error) {
     if (requestId === profileLoadRequest) {
       loadError.value = getUserFriendlyError(
         error,
         employeeId
           ? 'We could not load this profile. Please try again later.'
           : 'We could not load your profile. Please try again later.',
       )
     }
   } finally {
     if (requestId === profileLoadRequest) isLoading.value = false
   }
 },
 { immediate: true },
)
</script>

<template>
  <div class="container">
    <h1 class="title">Profile</h1>
    <p v-if="isLoading" class="profileState">Loading profile...</p>
    <p v-else-if="loadError" class="profileState profileError" role="alert">
      {{ loadError }}
    </p>
    <template v-else-if="profile">
      <div class="info">
        <div class="infoWrapper">
          <div>
            <h2 class="username">
              {{ profile.firstname }} {{ profile.lastname }}
            </h2>
            <h2 class="position">
              {{
                profile.role === 'employee'
                  ? profile.position
                  : profile.companyName
              }}
            </h2>
          </div>
          <RouterLink v-if="!props.employeeId" class="editLink" to="/profile/edit"
            ><ByEdit /> Edit Profile</RouterLink
          >
        </div>

        <div class="requirements">
          <div class="requirementsWrapper">
            <AkLocation />
            <span v-if="profile.location?.trim()">{{ profile.location }}</span>
            <span v-else class="profilePlaceholder">Fill in your details</span>
          </div>

          <template v-if="profile.role === 'employee'">
            <div class="requirementsWrapper">
              <AkLaptopDevice v-if="profile.workFormat === 'remote'" />
              <BxBuildings v-else-if="profile.workFormat === 'on-site'" />
              <BsHouseAdd v-else />
              {{ formatWorkFormat(profile.workFormat) }}
            </div>

            <div class="requirementsWrapper">
              <McCoin2Line />
              <span class="accent">€{{ profile.expectedSalary }}</span> / per
              month
            </div>
          </template>
          <div v-else class="requirementsWrapper">
            <BsBriefcase />
            <span class="industryName">{{ profile.industry }}</span>
          </div>
        </div>

        <div class="emailJoined">
          <div class="emailWrapper">
            <CaEmail />
            <p>{{ profile.email ?? 'No email provided' }}</p>
          </div>

          <div class="joinedWrapper">
            <AkCalendar />
            {{ formatDate(profile.createdAt) }}
          </div>
        </div>
      </div>

      <div v-if="profile.role === 'employee'" class="skillsLanguagesWrapper">
        <div class="skills">
          <div class="titleSkill">
            <CaSkillLevel />
            <h2>Skills</h2>
          </div>
          <p v-if="!profile.skills?.length" class="profilePlaceholder">
            Fill in your details
          </p>
          <ul v-else class="skillList">
            <li class="skillItem" :key="skill" v-for="skill in profile.skills">
              <p>{{ skill }}</p>
            </li>
          </ul>
        </div>

        <div class="languages">
          <div class="titleLanguage">
            <AkGlobe />
            <h2>Languages</h2>
          </div>
          <p v-if="!profile.languages?.length" class="profilePlaceholder">
            Fill in your details
          </p>
          <ul v-else class="languageList">
            <li
              class="languageItem"
              :key="language"
              v-for="language in profile.languages"
            >
              <p>{{ language }}</p>
            </li>
          </ul>
        </div>
      </div>

      <div
        v-if="profile.role === 'employee'"
        class="experienceEducationWrapper"
      >
        <div class="experience">
          <div class="titleExperience">
            <BsBriefcase />
            <h2>Experience</h2>
          </div>
          <p>{{ profile.experience }} years</p>
        </div>

        <div class="education">
          <div class="titleEducation">
            <CoEducation />
            <h2>Education</h2>
          </div>
          <p v-if="profile.education?.trim()">{{ profile.education }}</p>
          <p v-else class="profilePlaceholder">Fill in your details</p>
        </div>
      </div>

      <div v-if="profile.role === 'employee'" class="resume">
        <div class="titleResume">
          <IcEmptyPage />
          <h2>Resume</h2>
        </div>
        <a
          v-if="resumeHref"
          class="resumeLink"
          :href="resumeHref"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div class="pdfIconWrapper" aria-hidden="true">
            <FaRegFilePdf />
          </div>
          <span class="resumeLinkContent">
            <strong>View resume</strong>
            <small>Opens in a new tab</small>
          </span>
        </a>
        <p v-else class="resumePlaceholder profilePlaceholder">
          {{
            profile.resume?.trim()
              ? 'Resume link unavailable'
              : 'No resume link added'
          }}
        </p>
      </div>

      <div v-else class="employerDetails">
        <div class="employerDetailsTitle">
          <BsBriefcase />
          <h2>Company profile</h2>
        </div>
        <p v-if="profile.companyDescription?.trim()" class="companyDescription">
          {{ profile.companyDescription }}
        </p>
        <p v-else class="profilePlaceholder">Fill in your company details</p>
      </div>
      <slot name="actions" />
    </template>
  </div>
</template>

<style scoped>
.container {
  padding: 12px;
  color: var(--third-color);
}

.profileState {
  padding: 24px;
  text-align: center;
  font-family: var(--second-family);
}

.profileError {
  color: #b42318;
}

.profilePlaceholder {
  color: var(--third-color);
  font-family: var(--second-family);
  font-style: italic;
  opacity: 0.65;
}

.employerDetails {
  padding: 16px;
  border-radius: 16px;
  background-color: var(--second-color);
}

.employerDetails {
  margin-bottom: 16px;
}

.employerDetailsTitle {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.employerDetailsTitle svg {
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  color: var(--main-color);
}

.employerDetailsTitle h2 {
  font-size: 20px;
  font-weight: 900;
}

.industryName {
  text-transform: uppercase;
}

.companyDescription {
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.title {
  text-align: center;
  font-size: 36px;
  font-weight: 900;
  margin-bottom: 16px;
}

.info,
.skills,
.languages,
.education,
.experience,
.resume {
  padding: 8px;
  background-color: var(--second-color);
  border-radius: 16px;
}

.info {
  margin-bottom: 16px;
}

.username {
  font-size: 28px;
  font-weight: 600;
}

.position {
  color: var(--main-color);
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
}

.editLink {
  padding: 8px;
  align-items: center;
  background-color: var(--main-color);
  color: white;
  font-size: 16px;
  font-weight: 600;
  max-height: 45px;
  display: flex;
  gap: 8px;
  border-radius: 48px;
}

.infoWrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.requirements {
  display: flex;
  flex-wrap: nowrap;
  justify-content: flex-start;
  gap: clamp(4px, 1.5vw, 12px);
  font-size: 14px;
  margin-bottom: 16px;
}

.requirementsWrapper {
  display: flex;
  gap: 4px;
  align-items: center;
  flex: 0 0 auto;
  padding: 0 !important;
  white-space: nowrap;
}

.requirementsWrapper :deep(svg) {
  flex-shrink: 0;
}

.emailJoined :deep(svg) {
  flex-shrink: 0;
}

.accent {
  font-weight: 600;
  color: var(--salary);
}

.emailWrapper {
  display: flex;
  gap: 4px;
  align-items: center;
}

.joinedWrapper {
  display: flex;
  gap: 4px;
  align-items: center;
}

.emailJoined {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.titleSkill {
  display: flex;
  gap: 6px;
  font-size: 20px;
  font-weight: 900;
  align-items: center;
  margin-bottom: 8px;
}

.titleSkill svg {
  color: var(--main-color);
}

.skillList {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
}

.skillItem {
  padding: 4px;
  border: 1px solid var(--third-color);
  border-radius: 16px;
  white-space: nowrap;
  font-size: 16px;
  font-weight: 400;
}

.skills {
  margin-bottom: 16px;
}

.titleLanguage {
  display: flex;
  gap: 6px;
  font-size: 20px;
  font-weight: 900;
  align-items: center;
  margin-bottom: 8px;
}

.titleLanguage svg {
  color: var(--main-color);
}

.languageList {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
}

.languageItem {
  padding: 4px;
  border: 1px solid var(--third-color);
  border-radius: 16px;
  white-space: nowrap;
  font-size: 16px;
  font-weight: 400;
}

.languages {
  margin-bottom: 16px;
}

.titleExperience {
  display: flex;
  gap: 6px;
  font-size: 20px;
  font-weight: 900;
  align-items: center;
}

.experience svg {
  color: var(--main-color);
}

.experience {
  display: block;
  margin-bottom: 16px;
}

.experience > p {
  margin-left: 26px;
}

.titleEducation {
  display: flex;
  gap: 6px;
  font-size: 20px;
  font-weight: 900;
  align-items: center;
}

.education svg {
  color: var(--main-color);
}

.education {
  display: block;
  margin-bottom: 16px;
}

.education > p {
  margin-left: 26px;
}

.resume {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  column-gap: 16px;
  row-gap: 8px;
  align-items: center;
}

.titleResume {
  grid-column: 1 / -1;
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 20px;
  font-weight: 900;
}

.titleResume svg {
  color: var(--main-color);
}

.pdfIconWrapper {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background-color: white;
  color: var(--main-color);
  font-size: 20px;
}

.resumeLink {
  grid-column: 1 / -1;
  display: inline-flex;
  width: fit-content;
  max-width: 100%;
  align-items: center;
  gap: 12px;
  padding: 8px 16px 8px 8px;
  border-radius: 14px;
  color: var(--third-color);
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.resumeLink:hover {
  background-color: rgb(255 255 255 / 70%);
}

.resumeLink:focus-visible {
  outline: 2px solid var(--main-color);
  outline-offset: 2px;
}

.resumeLinkContent {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.resumeLinkContent strong {
  color: var(--main-color);
  font-size: 16px;
}

.resumeLinkContent small {
  color: #536273;
  font-family: var(--second-family);
  font-size: 13px;
}

.resumePlaceholder {
  grid-column: 1 / -1;
}

.resume > p {
  min-width: 0;
  font-size: 16px;
  font-weight: 600;
}

@media screen and (min-width: 768px) {
  .container {
    padding: 12px 48px;
  }

  .skillItem {
    padding: 8px;
    font-size: 20px;
  }

  .languageItem {
    padding: 8px;
    font-size: 20px;
  }

  .requirements {
    justify-content: start;
    gap: 24px;
    font-size: 20px;
  }

  .info,
  .skills,
  .languages,
  .education,
  .experience,
  .resume {
    padding: 8px 24px;
  }

  .title {
    font-size: 48px;
    margin-bottom: 24px;
  }

  .info,
  .skills,
  .languages,
  .education,
  .experience {
    margin-bottom: 24px;
  }

  .username {
    font-size: 36px;
  }

  .position {
    font-size: 32px;
  }

  .emailJoined {
    font-size: 20px;
  }

  .titleSkill,
  .titleLanguage,
  .titleEducation,
  .titleExperience,
  .titleResume,
  .employerDetailsTitle {
    font-size: 28px;
  }

  .education p,
  .experience p,
  .resume p {
    font-size: 20px;
  }

  .employerDetails {
    padding: 8px 24px;
    margin-bottom: 24px;
  }

  .employerDetailsTitle svg {
    flex-basis: 28px;
    width: 28px;
    height: 28px;
  }

  .editLink {
    padding: 16px;
    font-size: 20px;
    gap: 16px;
    min-width: 180px;
  }
}

@media screen and (min-width: 1440px) {
  .container {
    padding: 12px 200px;
  }

  .employerDetails {
    padding: 16px 24px;
  }

  .skillsLanguagesWrapper {
    display: flex;
    gap: 32px;
  }

  .skills {
    width: 65%;
  }

  .skillList {
    gap: 24px;
  }

  .skillItem {
    padding: 8px 28px;
  }

  .languages {
    width: 35%;
  }

  .languageList {
    gap: 24px;
  }

  .languageItem {
    padding: 8px 28px;
  }

  .experienceEducationWrapper {
    display: flex;
    gap: 32px;
  }

  .experience {
    width: 65%;
  }

  .education {
    width: 35%;
  }

  .resume {
    margin: 0 auto;
  }

  .editLink {
    transition:
      0.3s color ease,
      0.3s background-color ease;
    border: 2px solid var(--main-color);
  }

  .editLink:hover {
    background-color: white;
    color: var(--main-color);
  }
}
</style>
