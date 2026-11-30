<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const message = ref('')
const textarea = ref<HTMLTextAreaElement | null>(null)
const previouslyFocusedElement = ref<HTMLElement | null>(null)

watch(
  () => props.isOpen,
  async (isOpen) => {
    if (isOpen) {
      previouslyFocusedElement.value =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      await nextTick()
      textarea.value?.focus()
      return
    }

    message.value = ''
    previouslyFocusedElement.value?.focus()
    previouslyFocusedElement.value = null
  },
)

function closeDialog() {
  emit('close')
}
</script>

<template>
  <div
    v-if="isOpen"
    class="dialogOverlay"
    @click.self="closeDialog"
    @keydown.esc="closeDialog"
  >
    <section
      class="inviteDialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inviteDialogTitle"
      aria-describedby="inviteDialogDescription"
    >
      <header class="dialogHeader">
        <div>
          <h2 id="inviteDialogTitle">Invite to interview</h2>
          <p id="inviteDialogDescription">
            Write a message to invite this candidate for an interview.
          </p>
        </div>
        <button
          class="closeButton"
          type="button"
          aria-label="Close dialog"
          @click="closeDialog"
        >
          ×
        </button>
      </header>

      <form class="inviteForm" @submit.prevent="closeDialog">
        <label for="interviewMessage">Invitation message</label>
        <textarea
          id="interviewMessage"
          ref="textarea"
          v-model="message"
          name="message"
          rows="6"
          maxlength="2000"
          placeholder="Hi! We reviewed your profile and would like to invite you to an interview..."
          required
        ></textarea>
        <span class="characterCount">{{ message.length }}/2000</span>

        <div class="dialogActions">
          <button class="cancelButton" type="button" @click="closeDialog">
            Cancel
          </button>
          <button class="sendButton" type="submit">Send Invitation</button>
        </div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.dialogOverlay {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 16px;
  background-color: rgb(17 24 39 / 55%);
}

.inviteDialog {
  width: 100%;
  max-width: 560px;
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  padding: 22px 18px;
  border-radius: 18px;
  background-color: #fff;
  color: var(--third-color);
  box-shadow: 0 18px 60px rgb(0 0 0 / 24%);
}

.dialogHeader {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}

.dialogHeader h2 {
  margin-bottom: 6px;
  font-size: 24px;
  font-weight: 900;
}

.dialogHeader p {
  color: #536273;
  font-family: var(--second-family);
  font-size: 14px;
  line-height: 1.5;
}

.closeButton {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: 50%;
  color: #536273;
  font-size: 28px;
  line-height: 1;
}

.inviteForm {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.inviteForm label {
  font-size: 15px;
  font-weight: 800;
}

.inviteForm textarea {
  width: 100%;
  min-height: 150px;
  resize: vertical;
  padding: 12px 14px;
  border: 1px solid #b9c3d7;
  border-radius: 12px;
  background-color: #fff;
  color: var(--third-color);
  font-family: var(--second-family);
  font-size: 15px;
  line-height: 1.5;
}

.inviteForm textarea:focus {
  border-color: var(--main-color);
  outline: 2px solid rgb(134 0 83 / 15%);
}

.inviteForm textarea::placeholder {
  color: #657187;
  opacity: 1;
}

.characterCount {
  align-self: flex-end;
  color: #657187;
  font-family: var(--second-family);
  font-size: 12px;
}

.dialogActions {
  display: flex;
  flex-direction: column-reverse;
  gap: 10px;
  margin-top: 12px;
}

.dialogActions button {
  min-height: 46px;
  padding: 10px 20px;
  border: 1px solid var(--main-color);
  border-radius: 28px;
  font-size: 15px;
  font-weight: 800;
}

.cancelButton {
  background-color: #fff;
  color: var(--main-color);
}

.sendButton {
  background-color: var(--main-color);
  color: #fff;
}

@media screen and (min-width: 768px) {
  .inviteDialog {
    padding: 30px;
    border-radius: 22px;
  }

  .dialogHeader h2 {
    font-size: 28px;
  }

  .dialogHeader p {
    font-size: 16px;
  }

  .inviteForm label {
    font-size: 16px;
  }

  .inviteForm textarea {
    min-height: 180px;
    font-size: 16px;
  }

  .dialogActions {
    flex-direction: row;
    justify-content: flex-end;
    gap: 12px;
  }

  .dialogActions button {
    min-width: 150px;
    min-height: 50px;
    font-size: 16px;
  }
}

@media screen and (min-width: 1440px) {
  .inviteDialog {
    padding: 34px;
  }

  .closeButton,
  .dialogActions button {
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }

  .closeButton:hover {
    background-color: #f2f2f2;
  }

  .cancelButton:hover {
    background-color: #fff3f7;
  }

  .sendButton:hover {
    background-color: #fff;
    color: var(--main-color);
  }
}
</style>
