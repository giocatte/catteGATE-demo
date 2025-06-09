<template>
    <div>
        <UContainer>
            <div class="flex flex-col flex-wrap gap-y-5 py-20">
                <UButton label="test email" class="w-fit" @click="testEmail" />
                <p class="text-lg">Esito test: <br>{{ esitoTest }}</p>
            </div>
            <VpnClients/>
            <!-- <div :style="{ backgroundColor: bgColor, color: textColor }"
                class="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300">
                <div class="mb-4">
                    <UColorPicker v-model="bgColor" label="Colore sfondo" />
                </div>
                <div class="mb-4">
                    <UColorPicker v-model="textColor" label="Colore testo" />
                </div>

                <h1 class="text-2xl font-bold">Benvenuto nella logayn</h1>
                <input class="border p-2 rounded mt-4" placeholder="Username" />
                <input class="border p-2 rounded mt-2" placeholder="Password" type="password" />
                <button class="mt-4 px-4 py-2 bg-blue-500 text-white rounded">Login</button>
            </div> -->
        </UContainer>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import VpnClients from '~/components/VpnClients.vue'

const esitoTest = ref<string | null>(null)

const testEmail = async () => {
    try {
        const response = await fetch('/api/remotegate/remotegate/test-email')

        const data = await response.json()
        console.log('Email sent successfully:', data)
        esitoTest.value = data
    } catch (error) {
        console.error('Error sending email:', error)
        esitoTest.value = String(error)
    }
}

const bgColor = ref('#000000') // nero iniziale
const textColor = ref('#ffffff') // bianco iniziale

// Persisti preferenze se vuoi
watch([bgColor, textColor], ([bg, text]) => {
    localStorage.setItem('loginBgColor', bg)
    localStorage.setItem('loginTextColor', text)
})

onMounted(() => {
    bgColor.value = localStorage.getItem('loginBgColor') || '#ffffff'
    textColor.value = localStorage.getItem('loginTextColor') || '#000000'
})

</script>