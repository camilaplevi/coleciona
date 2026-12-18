<script setup lang="ts">
// Campo com rótulo e erro, nas medidas do design (44px de altura, raio 6).

import { useId } from 'vue'

const props = defineProps<{
  label: string
  type?: 'text' | 'email' | 'password'
  /** Mensagem de erro do campo. Nulo quando está válido. */
  error?: string | null
  hint?: string
  placeholder?: string
  autocomplete?: string
  required?: boolean
}>()

const model = defineModel<string>({ required: true })

const id = useId()
const errorId = `${id}-erro`
const hintId = `${id}-dica`
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-[13px] font-medium text-ink-soft">
      {{ label }}
    </label>

    <input
      :id="id"
      v-model="model"
      :type="props.type ?? 'text'"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :required="required"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="[error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined"
      class="h-11 w-full rounded-control border bg-page px-3 text-[15px] text-ink
             placeholder:text-ink-muted"
      :class="error ? 'border-accent' : 'border-hairline'"
    />

    <!-- aria-live permanente: o leitor de tela anuncia a mudança; um nó que nasce com a mensagem não é lido. -->
    <p :id="errorId" aria-live="polite" class="min-h-0 text-[13px] text-accent">
      {{ error ?? '' }}
    </p>

    <p v-if="hint && !error" :id="hintId" class="text-[13px] text-ink-muted">
      {{ hint }}
    </p>
  </div>
</template>