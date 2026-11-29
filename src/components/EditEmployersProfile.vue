<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { updateCurrentUser } from '@/services/userService'
import { getUserFriendlyError } from '@/lib/userFriendlyError'
import type { Industry, UpdateEmployerRequest } from '@/types/user'
import { AnOutlinedArrowLeft } from '@kalimahapps/vue-icons'

interface EmployerProfileForm {
  firstname: string
  lastname: string
  location: string
  industry: Industry | ''
  companyName: string
  companyDescription: string
}

const authStore = useAuthStore()
const router = useRouter()
const employer = authStore.user?.role === 'employer' ? authStore.user : null

const initialValues: EmployerProfileForm = {
  firstname: employer?.firstname ?? '',
  lastname: employer?.lastname ?? '',
  location: employer?.location ?? '',
  industry: employer?.industry ?? '',
  companyName: employer?.companyName ?? '',
  companyDescription: employer?.companyDescription ?? '',
}
const form = reactive<EmployerProfileForm>({ ...initialValues })
const isSubmitting = ref(false)
const formError = ref('')
const formFields: (keyof EmployerProfileForm)[] = [
  'firstname',
  'lastname',
  'location',
  'industry',
  'companyName',
  'companyDescription',
]
const hasChanges = computed(() =>
  formFields.some((field) => form[field] !== initialValues[field]),
)

async function cancelEditing() {
  if (window.history.state?.position > 0) {
    await router.back()
    return
  }

  await router.push('/profile')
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

  const payload: UpdateEmployerRequest = {
    firstname,
    lastname,
    location: form.location.trim(),
    companyName: form.companyName.trim(),
    companyDescription: form.companyDescription.trim(),
  }

  if (form.industry) {
    payload.industry = form.industry
  }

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
  <main class="editEmployerPage">
    <section class="editEmployerCard">
      <RouterLink class="backLink" to="/profile">
        <AnOutlinedArrowLeft />
        Back to Profile
      </RouterLink>

      <div class="pageHeading">
        <h1>Edit Profile</h1>
        <p>Update your personal information and company details.</p>
      </div>

      <form class="profileForm" @submit.prevent="saveChanges">
        <label class="formField">
          <span>First Name</span>
          <input
            type="text"
            name="firstname"
            v-model="form.firstname"
            placeholder="Enter your first name"
            autocomplete="given-name"
            required
            maxlength="80"
          />
        </label>

        <label class="formField">
          <span>Last Name</span>
          <input
            type="text"
            name="lastname"
            v-model="form.lastname"
            placeholder="Enter your last name"
            autocomplete="family-name"
            required
            maxlength="80"
          />
        </label>

        <label class="formField">
          <span>Location</span>
          <input
            type="text"
            name="location"
            v-model="form.location"
            placeholder="City, Country"
            autocomplete="address-level2"
            maxlength="120"
          />
        </label>

        <label class="formField">
          <span>Industry</span>
          <select v-model="form.industry" name="industry">
            <option value="">Select an industry</option>
            <option value="it">IT &amp; Software Development</option>
            <option value="healthcare">Healthcare &amp; Medicine</option>
            <option value="legal">Legal Services</option>
            <option value="education">Education &amp; Teaching</option>
            <option value="transportation">Transportation &amp; Logistics</option>
            <option value="finance">Finance &amp; Banking</option>
            <option value="marketing">Marketing &amp; Advertising</option>
            <option value="engineering">Engineering &amp; Manufacturing</option>
            <option value="sales">Sales &amp; Retail</option>
            <option value="hospitality">Hospitality &amp; Tourism</option>
            <option value="construction">Construction &amp; Real Estate</option>
          </select>
        </label>

        <label class="formField fullWidth">
          <span>Company Name</span>
          <input
            type="text"
            name="companyName"
            v-model="form.companyName"
            placeholder="Enter your company name"
            autocomplete="organization"
            maxlength="120"
          />
        </label>

        <label class="formField fullWidth">
          <span>Company Description</span>
          <textarea
            name="companyDescription"
            v-model="form.companyDescription"
            rows="4"
            maxlength="2000"
            placeholder="Describe your company and what it does..."
          ></textarea>
        </label>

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
.editEmployerPage {
  min-height: 100%;
  padding: 20px 12px 32px;
  background:
    radial-gradient(ellipse at 0% 100%, rgb(248 214 230 / 60%), transparent 34%),
    radial-gradient(ellipse at 100% 30%, rgb(248 214 230 / 45%), transparent 30%),
    #fff9fc;
  color: var(--third-color);
}

.editEmployerCard {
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
.formField select,
.formField textarea {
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

.formField textarea {
  min-height: 120px;
  resize: vertical;
  line-height: 1.5;
}

.formField input:focus,
.formField select:focus,
.formField textarea:focus {
  border-color: var(--main-color);
  outline: 2px solid rgb(134 0 83 / 15%);
}

.formField input::placeholder,
.formField textarea::placeholder {
  color: #657187;
  opacity: 1;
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
  .editEmployerPage {
    padding: 28px 24px 44px;
  }

  .editEmployerCard {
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
  .formField select,
  .formField textarea {
    font-size: 16px;
  }

  .formField textarea {
    min-height: 130px;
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
  .editEmployerPage {
    padding: 28px 38px 48px;
  }

  .editEmployerCard {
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

  .formField textarea {
    min-height: 100px;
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
}
</style>
