<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import type { RegisterRequest } from '@/types/auth'
import { getUserFriendlyError } from '@/lib/userFriendlyError'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive<RegisterRequest>({
  firstname: '',
  lastname: '',
  email: '',
  password: '',
  role: 'employee',
})

const isSubmitting = ref(false)
const formError = ref('')

async function submitRegistration() {
  isSubmitting.value = true
  formError.value = ''

  try {
    await authStore.register({ ...form })
    await router.push('/')
  } catch (error) {
    formError.value = getUserFriendlyError(
      error,
      'We could not create your account. Please check your details and try again.',
    )
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="registerPage">
    <section class="registerCard">
      <h1>Create an account</h1>
      <p class="subtitle">Join Nexworkia and find your next opportunity.</p>

      <form class="registerForm" @submit.prevent="submitRegistration">
        <fieldset class="accountType">
          <legend>I am registering as</legend>
          <div class="accountTypeOptions">
            <label class="accountTypeOption">
              <input
                type="radio"
                name="accountType"
                value="employee"
                v-model="form.role"
                required
              />
              <span>Employee</span>
            </label>
            <label class="accountTypeOption">
              <input
                type="radio"
                name="accountType"
                value="employer"
                v-model="form.role"
                required
              />
              <span>Employer</span>
            </label>
          </div>
        </fieldset>

        <div class="nameFields">
          <label class="field">
            <span>First name</span>
            <input
              type="text"
              name="firstName"
              v-model="form.firstname"
              autocomplete="given-name"
              placeholder="Enter your first name"
              required
            />
          </label>

          <label class="field">
            <span>Last name</span>
            <input
              type="text"
              name="lastName"
              v-model="form.lastname"
              autocomplete="family-name"
              placeholder="Enter your last name"
              required
            />
          </label>
        </div>

        <label class="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            v-model="form.email"
            autocomplete="email"
            placeholder="name@example.com"
            required
          />
        </label>

        <label class="field">
          <span>Password</span>
          <input
            type="password"
            name="password"
            v-model="form.password"
            autocomplete="new-password"
            placeholder="Create a password"
            required
          />
        </label>

        <button
          class="registerButton"
          type="submit"
          :disabled="isSubmitting"
        >
          {{ isSubmitting ? 'Creating account...' : 'Create account' }}
        </button>
      </form>

      <p v-if="formError" class="formError" role="alert">{{ formError }}</p>

      <p class="signInPrompt">
        Already have an account?
        <RouterLink to="/login">Sign in</RouterLink>
      </p>
    </section>
  </main>
</template>

<style scoped>
.registerPage {
  display: flex;
  justify-content: center;
  padding: 32px 16px;
  color: var(--third-color);
}

.registerCard {
  width: 100%;
  max-width: 520px;
  padding: 24px 20px;
  border-radius: 24px;
  background-color: var(--second-color);
}

h1 {
  font-size: 32px;
  font-weight: 900;
  text-align: center;
}

.subtitle {
  margin: 8px 0 24px;
  font-family: var(--second-family);
  font-size: 16px;
  text-align: center;
}

.registerForm,
.nameFields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 16px;
  font-weight: 600;
}

.field input {
  width: 100%;
  min-height: 48px;
  padding: 10px 14px;
  border: 1px solid #24244259;
  border-radius: 12px;
  background-color: white;
  color: var(--third-color);
  font-family: var(--second-family);
  font-size: 16px;
}

.field input:focus {
  border-color: var(--main-color);
  outline: 2px solid rgb(134 0 83 / 20%);
}

.accountType {
  min-width: 0;
  border: 0;
}

.accountType legend {
  margin-bottom: 6px;
  font-size: 16px;
  font-weight: 600;
}

.accountTypeOptions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.accountTypeOption {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 10px 14px;
  border: 1px solid #24244259;
  border-radius: 12px;
  background-color: white;
  font-family: var(--second-family);
  font-size: 16px;
  cursor: pointer;
}

.accountTypeOption input {
  accent-color: var(--main-color);
}

.registerButton {
  min-height: 48px;
  margin-top: 4px;
  border: 2px solid var(--main-color);
  border-radius: 48px;
  background-color: var(--main-color);
  color: var(--second-color);
  font-size: 18px;
  font-weight: 700;
}

.registerButton:disabled {
  cursor: wait;
  opacity: 0.7;
}

.formError {
  margin-top: 16px;
  font-family: var(--second-family);
  text-align: center;
}

.formError {
  color: #b42318;
}

.signInPrompt {
  margin-top: 20px;
  font-family: var(--second-family);
  text-align: center;
}

.signInPrompt a {
  color: var(--main-color);
  font-weight: 700;
}

@media screen and (min-width: 768px) {
  .registerPage {
    padding: 48px 24px;
  }

  .registerCard {
    padding: 36px 40px;
  }

  h1 {
    font-size: 40px;
  }

  .subtitle {
    font-size: 18px;
  }

  .nameFields {
    flex-direction: row;
  }

  .nameFields .field {
    flex: 1;
    min-width: 0;
  }

  .registerButton {
    min-height: 56px;
    font-size: 20px;
    transition:
      background-color 0.3s ease,
      color 0.3s ease;
  }
}

@media screen and (min-width: 1440px) {
  .registerPage {
    padding-top: 64px;
  }

  .registerButton:hover {
    background-color: white;
    color: var(--main-color);
  }
}
</style>
