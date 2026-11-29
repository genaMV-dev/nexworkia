<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { updateCurrentUser } from '@/services/userService'
import { getUserFriendlyError } from '@/lib/userFriendlyError'
import type {
  Employee,
  Industry,
  UpdateEmployeeRequest,
  WorkFormat,
} from '@/types/user'
import { AnOutlinedArrowLeft } from '@kalimahapps/vue-icons'

interface EmployeeProfileForm {
  firstname: string
  lastname: string
  location: string
  industry: Industry | ''
  position: string
  workFormat: WorkFormat | ''
  expectedSalary: string
  experience: string
  education: string
  resume: string
  skills: string[]
  languages: string[]
}

const industryOptions: { value: Industry; label: string }[] = [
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

const authStore = useAuthStore()
const router = useRouter()
const employee: Employee | null =
  authStore.user?.role === 'employee' ? authStore.user : null

const initialValues: EmployeeProfileForm = {
  firstname: employee?.firstname ?? '',
  lastname: employee?.lastname ?? '',
  location: employee?.location ?? '',
  industry: employee?.industry ?? '',
  position: employee?.position ?? '',
  workFormat: employee?.workFormat ?? '',
  expectedSalary:
    employee?.expectedSalary === undefined
      ? ''
      : String(employee.expectedSalary),
  experience:
    employee?.experience === undefined ? '' : String(employee.experience),
  education: employee?.education ?? '',
  resume: employee?.resume ?? '',
  skills: [...(employee?.skills ?? [])],
  languages: [...(employee?.languages ?? [])],
}

const form = reactive<EmployeeProfileForm>({
  ...initialValues,
  skills: [...initialValues.skills],
  languages: [...initialValues.languages],
})
const skillDraft = ref('')
const languageDraft = ref('')
const isSubmitting = ref(false)
const formError = ref('')
const formFields: (keyof Omit<EmployeeProfileForm, 'skills' | 'languages'>)[] =
  [
    'firstname',
    'lastname',
    'location',
    'industry',
    'position',
    'workFormat',
    'expectedSalary',
    'experience',
    'education',
    'resume',
  ]

const hasChanges = computed(
  () =>
    formFields.some((field) => form[field] !== initialValues[field]) ||
    !sameList(form.skills, initialValues.skills) ||
    !sameList(form.languages, initialValues.languages),
)

function sameList(first: string[], second: string[]) {
  return first.length === second.length &&
    first.every((value, index) => value === second[index])
}

function addItem(list: string[], draft: string) {
  const value = draft.trim()
  if (!value || list.some((item) => item.toLowerCase() === value.toLowerCase())) {
    return
  }

  list.push(value)
}

function addSkill() {
  addItem(form.skills, skillDraft.value)
  skillDraft.value = ''
}

function addLanguage() {
  addItem(form.languages, languageDraft.value)
  languageDraft.value = ''
}

function cancelEditing() {
  if (window.history.state?.position > 0) {
    void router.back()
    return
  }

  void router.push('/profile')
}

async function saveChanges() {
  formError.value = ''

  const firstname = form.firstname.trim()
  const lastname = form.lastname.trim()
  if (!firstname || !lastname) {
    formError.value = 'Please enter both your first name and last name.'
    return
  }

  if (!hasChanges.value) return

  const experience = Number(form.experience)
  if (
    form.experience !== '' &&
    (!Number.isInteger(experience) || experience < 0)
  ) {
    formError.value = 'Enter a whole number of experience years, zero or higher.'
    return
  }

  const expectedSalary = Number(form.expectedSalary)
  if (
    form.expectedSalary !== '' &&
    (!Number.isFinite(expectedSalary) || expectedSalary < 0)
  ) {
    formError.value = 'Enter a valid salary amount of zero or higher.'
    return
  }

  const payload: UpdateEmployeeRequest = {
    firstname,
    lastname,
    location: form.location.trim(),
    position: form.position.trim(),
    education: form.education.trim(),
    resume: form.resume.trim() || null,
    skills: form.skills.map((skill) => skill.trim()).filter(Boolean),
    languages: form.languages.map((language) => language.trim()).filter(Boolean),
  }

  if (form.expectedSalary !== '' || initialValues.expectedSalary !== '') {
    payload.expectedSalary = form.expectedSalary === '' ? 0 : expectedSalary
  }
  if (form.experience !== '' || initialValues.experience !== '') {
    payload.experience = form.experience === '' ? 0 : experience
  }
  if (form.industry) payload.industry = form.industry
  if (form.workFormat) payload.workFormat = form.workFormat

  isSubmitting.value = true
  try {
    const updatedUser = await updateCurrentUser(payload)
    authStore.setUser(updatedUser)
    await router.push('/profile')
  } catch (error) {
    formError.value = getUserFriendlyError(
      error,
      'We could not save your profile. Please review your details and try again.',
    )
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="editEmployeePage">
    <section class="editEmployeeCard">
      <RouterLink class="backLink" to="/profile">
        <AnOutlinedArrowLeft />
        Back to Profile
      </RouterLink>

      <div class="pageHeading">
        <h1>Edit Profile</h1>
        <p>Update your personal information and professional details.</p>
      </div>

      <form class="profileForm" @submit.prevent="saveChanges">
        <label class="formField">
          <span>First Name</span>
          <input
            v-model="form.firstname"
            type="text"
            name="firstname"
            placeholder="Enter your first name"
            autocomplete="given-name"
            maxlength="80"
            required
          />
        </label>

        <label class="formField">
          <span>Last Name</span>
          <input
            v-model="form.lastname"
            type="text"
            name="lastname"
            placeholder="Enter your last name"
            autocomplete="family-name"
            maxlength="80"
            required
          />
        </label>

        <label class="formField">
          <span>Location</span>
          <input
            v-model="form.location"
            type="text"
            name="location"
            placeholder="City, Country"
            autocomplete="address-level2"
            maxlength="120"
          />
        </label>

        <label class="formField">
          <span>Industry</span>
          <select v-model="form.industry" name="industry">
            <option value="">Select an industry</option>
            <option
              v-for="industry in industryOptions"
              :key="industry.value"
              :value="industry.value"
            >
              {{ industry.label }}
            </option>
          </select>
        </label>

        <label class="formField">
          <span>Position</span>
          <input
            v-model="form.position"
            type="text"
            name="position"
            placeholder="e.g. Frontend Developer"
            maxlength="120"
          />
        </label>

        <label class="formField">
          <span>Work Format</span>
          <select v-model="form.workFormat" name="workFormat">
            <option value="">Select a work format</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="on-site">On-site</option>
          </select>
        </label>

        <label class="formField">
          <span>Expected Salary (€ / month)</span>
          <input
            v-model="form.expectedSalary"
            type="number"
            name="expectedSalary"
            min="0"
            step="any"
            placeholder="e.g. 3500"
          />
        </label>

        <label class="formField">
          <span>Experience (years)</span>
          <input
            v-model="form.experience"
            type="number"
            name="experience"
            min="0"
            step="1"
            placeholder="e.g. 3"
          />
        </label>

        <label class="formField fullWidth">
          <span>Education</span>
          <input
            v-model="form.education"
            type="text"
            name="education"
            placeholder="e.g. Bachelor's degree in Computer Science"
            maxlength="200"
          />
        </label>

        <label class="formField fullWidth">
          <span>Resume URL</span>
          <input
            v-model="form.resume"
            type="url"
            name="resume"
            placeholder="https://example.com/my-resume.pdf"
          />
        </label>

        <section class="tagSection fullWidth">
          <h2>Skills</h2>
          <ul class="tagList">
            <li v-for="(skill, index) in form.skills" :key="`${skill}-${index}`">
              <span>{{ skill }}</span>
              <button
                type="button"
                :aria-label="`Remove ${skill}`"
                @click="form.skills.splice(index, 1)"
              >
                ×
              </button>
            </li>
          </ul>
          <div class="tagEntry">
            <input
              v-model="skillDraft"
              type="text"
              placeholder="Add a skill"
              @keydown.enter.prevent="addSkill"
            />
            <button
              type="button"
              @click="addSkill"
            >
              Add Skill
            </button>
          </div>
        </section>

        <section class="tagSection fullWidth">
          <h2>Languages</h2>
          <ul class="tagList">
            <li
              v-for="(language, index) in form.languages"
              :key="`${language}-${index}`"
            >
              <span>{{ language }}</span>
              <button
                type="button"
                :aria-label="`Remove ${language}`"
                @click="form.languages.splice(index, 1)"
              >
                ×
              </button>
            </li>
          </ul>
          <div class="tagEntry">
            <input
              v-model="languageDraft"
              type="text"
              placeholder="Add a language"
              @keydown.enter.prevent="addLanguage"
            />
            <button
              type="button"
              @click="addLanguage"
            >
              Add Language
            </button>
          </div>
        </section>

        <div class="formActions">
          <button class="cancelButton" type="button" @click="cancelEditing">
            Cancel
          </button>
          <button
            class="saveButton"
            type="submit"
            :disabled="!hasChanges || isSubmitting"
          >
            {{ isSubmitting ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
        <p v-if="formError" class="formError" role="alert">{{ formError }}</p>
      </form>
    </section>
  </main>
</template>

<style scoped>
.editEmployeePage {
  min-height: 100%;
  padding: 20px 12px 32px;
  background:
    radial-gradient(ellipse at 0% 100%, rgb(248 214 230 / 60%), transparent 34%),
    radial-gradient(ellipse at 100% 30%, rgb(248 214 230 / 45%), transparent 30%),
    #fff9fc;
  color: var(--third-color);
}

.editEmployeeCard {
  width: 100%;
  max-width: 1344px;
  margin: 0 auto;
  padding: 24px 18px;
  border-radius: 20px;
  background-color: rgb(255 255 255 / 90%);
}

.backLink {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  gap: 7px;
  margin-bottom: 20px;
  padding: 0 12px;
  border-radius: 20px;
  color: #4d4d4d;
  font-size: 14px;
  font-weight: 600;
}

.backLink svg {
  width: 18px;
  height: 18px;
}

.pageHeading {
  margin-bottom: 24px;
}

.pageHeading h1 {
  margin-bottom: 5px;
  font-size: 30px;
  font-weight: 900;
  line-height: 1.15;
}

.pageHeading p {
  color: #536273;
  font-family: var(--second-family);
  font-size: 15px;
  line-height: 1.5;
}

.profileForm {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

.formField {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 7px;
  font-size: 15px;
  font-weight: 800;
}

.formField input,
.formField select {
  width: 100%;
  min-width: 0;
  min-height: 46px;
  padding: 10px 14px;
  border: 1px solid #b9c3d7;
  border-radius: 11px;
  background-color: #fff;
  color: var(--third-color);
  font-family: var(--second-family);
  font-size: 15px;
  font-weight: 400;
}

.formField input:focus,
.formField select:focus,
.tagEntry input:focus {
  border-color: var(--main-color);
  outline: 2px solid rgb(134 0 83 / 15%);
}

.formField input::placeholder,
.tagEntry input::placeholder {
  color: #657187;
  opacity: 1;
}

.tagSection {
  min-width: 0;
}

.tagSection h2 {
  margin-bottom: 9px;
  font-size: 16px;
  font-weight: 800;
}

.tagList {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.tagList li {
  display: inline-flex;
  min-height: 34px;
  align-items: center;
  gap: 8px;
  padding: 5px 8px 5px 12px;
  border: 1px solid #cbd0d5;
  border-radius: 20px;
  background-color: rgb(255 255 255 / 70%);
  font-family: var(--second-family);
  font-size: 14px;
}

.tagList li button {
  color: #536273;
  font-size: 20px;
  line-height: 1;
}

.tagEntry {
  display: flex;
  gap: 8px;
}

.tagEntry input {
  width: 100%;
  min-width: 0;
  min-height: 42px;
  padding: 8px 12px;
  border: 1px solid #b9c3d7;
  border-radius: 11px;
  background-color: white;
  color: var(--third-color);
  font-family: var(--second-family);
  font-size: 14px;
}

.tagEntry button {
  flex: 0 0 auto;
  min-height: 42px;
  padding: 0 14px;
  border: 1px solid var(--main-color);
  border-radius: 22px;
  background-color: white;
  color: var(--main-color);
  font-size: 14px;
  font-weight: 700;
}

.formActions {
  display: flex;
  flex-direction: column-reverse;
  gap: 10px;
  margin-top: 6px;
}

.formActions button {
  min-height: 46px;
  padding: 0 24px;
  border: 1px solid var(--main-color);
  border-radius: 28px;
  font-size: 15px;
  font-weight: 800;
}

.cancelButton {
  background-color: white;
  color: var(--main-color);
}

.saveButton {
  background-color: var(--main-color);
  color: white;
}

.saveButton:disabled {
  border-color: #b7b7b7;
  background-color: #b7b7b7;
  color: #f5f5f5;
  cursor: not-allowed;
  opacity: 0.75;
}

.formError {
  grid-column: 1 / -1;
  color: #b42318;
  font-family: var(--second-family);
  text-align: right;
}

@media screen and (min-width: 768px) {
  .editEmployeePage {
    padding: 28px 24px 44px;
  }

  .editEmployeeCard {
    padding: 32px;
    border-radius: 22px;
  }

  .backLink {
    margin-bottom: 22px;
  }

  .pageHeading {
    margin-bottom: 28px;
  }

  .pageHeading h1 {
    font-size: 36px;
  }

  .pageHeading p {
    font-size: 17px;
  }

  .profileForm {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 24px;
    row-gap: 20px;
  }

  .fullWidth,
  .formActions {
    grid-column: 1 / -1;
  }

  .formField {
    font-size: 16px;
  }

  .formField input,
  .formField select {
    font-size: 16px;
  }

  .tagSection h2 {
    font-size: 18px;
  }

  .tagList li {
    min-height: 38px;
    font-size: 15px;
  }

  .tagEntry input,
  .tagEntry button {
    min-height: 46px;
    font-size: 15px;
  }

  .formActions {
    flex-direction: row;
    justify-content: flex-end;
    gap: 14px;
    margin-top: 8px;
  }

  .formActions button {
    min-width: 150px;
    min-height: 50px;
    font-size: 16px;
  }
}

@media screen and (min-width: 1440px) {
  .editEmployeePage {
    padding: 28px 38px 48px;
  }

  .editEmployeeCard {
    padding: 8px 58px 34px;
    border-radius: 24px;
  }

  .backLink {
    margin-bottom: 18px;
    transition: background-color 0.2s ease;
  }

  .backLink:hover {
    background-color: #f5f5f5;
  }

  .pageHeading {
    margin-bottom: 24px;
  }

  .pageHeading h1 {
    font-size: 40px;
  }

  .pageHeading p {
    font-size: 18px;
  }

  .profileForm {
    column-gap: 40px;
    row-gap: 20px;
  }

  .formField {
    gap: 8px;
    font-size: 17px;
  }

  .formField input,
  .formField select {
    min-height: 48px;
  }

  .tagEntry input,
  .tagEntry button {
    min-height: 48px;
  }

  .formActions {
    gap: 16px;
  }

  .formActions button {
    min-width: 166px;
    min-height: 50px;
    cursor: pointer;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }

  .cancelButton:hover {
    background-color: #fff3f7;
  }

  .saveButton:hover {
    background-color: white;
    color: var(--main-color);
  }

  .saveButton:disabled:hover {
    border-color: #b7b7b7;
    background-color: #b7b7b7;
    color: #f5f5f5;
  }

  .tagEntry button {
    cursor: pointer;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }

  .tagEntry button:hover {
    background-color: var(--main-color);
    color: white;
  }
}
</style>
