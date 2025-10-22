<template>
	<div class="contenitore_main">
		<div class="flex flex-col w-fit">
			<NuxtLink to="/impianti" class="backLink">
				<Icon name="ion:arrow-back" />Torna agli impianti
			</NuxtLink>
			<h1 v-if="!loading" class="title">Impianto <span class="font-normal italic">{{ nomeImpianto }}</span></h1>
		</div>

		<div v-if="loading" class="text-center py-4">
			<NuxtImg src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." format="webp" />
		</div>

		<UAccordion v-else-if="!$device.isDesktop && (utentiAssociati.length || utentiAssociabili.length)"
			v-model="openPanels" :items="accordionItems" :unmount-on-hide="false">
			<template #default="{ item }">{{ item.label }}
				<span
					v-if="item.key === 'associati' && utentiAssociati.length || item.key === 'associabili' && utentiAssociabili.length"
					class="text-sm align-baseline text-default/75">
					&NonBreakingSpace;{{ item.key === 'associati' ? utentiAssociati.length : utentiAssociabili.length }}
				</span>
			</template>
			<template #body="{ item }">
				<!-- Utenti associati -->
				<template v-if="item.key === 'associati'">
					<UInput v-model="filtroAssociati" placeholder="Cerca utente associato..." class="mb-4 w-full"
						leading-icon="i-lucide-search" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
						<template v-if="filtroAssociati" #trailing>
							<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
								@click="filtroAssociati = ''" />
						</template>
					</UInput>
					<div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5 w-full">
						<UCard
							v-for="utente in utentiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? utentiAssociatiFiltrati.length : 10)"
							:key="utente.id" variant="outline"
							:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:p-1 sm:px-2 flex flex-row items-center justify-between' }">
							<template #header>
								<div class="flex flex-row items-center justify-start gap-1 max-w-11/12">
									<UTooltip :text="utente.data.categoria">
										<div class="size-4">
											<Icon size="16" name="lucide:user-round"
												:class="utente.categoria === 'Utente' ? 'text-default' : utente.categoria === 'Amministratore' ? 'text-warning' : 'text-[#7BA650]'" />
										</div>
									</UTooltip>
									<UTooltip :text="utente.data.email">
										<p class="font-semibold text-base text-ellipsis line-clamp-1 break-all">
											{{ utente.data.email }}
										</p>
									</UTooltip>
								</div>
								<UButton icon="lucide:circle-x" color="error" variant="ghost"
									@click="aggiornaAssociazioni(utente.id, false)" />
							</template>
							<template #default>
								<p class="font-semibold text-sm text-ellipsis line-clamp-1 break-all">
									{{ utente.data?.nome }} {{ utente.data?.cognome }}
								</p>
								<NuxtLink v-if="user.isSuperAdmin" :to="`/utenti/${utente.id}`" class="cursor-pointer">
									<UButton icon="lucide:pencil" color="warning" variant="ghost" />
								</NuxtLink>
							</template>
						</UCard>
						<UButton v-if="utentiAssociatiFiltrati.length > 10" variant="solid" size="lg"
							class="max-w-44 col-span-2 mt-5 place-self-center btn"
							:trailing-icon="mostraTuttiAssociati ? 'lucide:circle-minus' : 'lucide:circle-plus'"
							@click="mostraTuttiAssociati = !mostraTuttiAssociati">
							{{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
						</UButton>
					</div>
				</template>

				<!-- Utenti associabili -->
				<template v-else-if="item.key === 'associabili'">
					<UInput v-model="filtroAssociabili" placeholder="Cerca utente associabile..." class="mb-4 w-full"
						leading-icon="i-lucide-search" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
						<template v-if="filtroAssociabili" #trailing>
							<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
								@click="filtroAssociabili = ''" />
						</template>
					</UInput>
					<div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5 w-full">
						<UCard
							v-for="utente in utentiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? utentiAssociabiliFiltrati.length : 10)"
							:key="utente.id" variant="outline"
							:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:p-1 sm:px-2 flex flex-row items-center justify-between' }">
							<template #header>
								<div class="flex flex-row items-center justify-start gap-1 max-w-11/12">
									<UTooltip :text="utente.data.categoria">
										<div class="size-4">
											<Icon size="16" name="lucide:user-round"
												:class="utente.categoria === 'Utente' ? 'text-default' : utente.categoria === 'Amministratore' ? 'text-warning' : 'text-[#7BA650]'" />
										</div>
									</UTooltip>
									<UTooltip :text="utente.data.email">
										<p class="font-semibold text-base text-ellipsis line-clamp-1 break-all">
											{{ utente.data.email }}
										</p>
									</UTooltip>
								</div>
								<UButton icon="lucide:circle-plus" color="success" variant="ghost"
									@click="aggiornaAssociazioni(utente.id, true)" />
							</template>
							<template #default>
								<p class="font-semibold text-sm text-ellipsis line-clamp-1 break-all">
									{{ utente.data?.nome }} {{ utente.data?.cognome }}
								</p>
								<NuxtLink v-if="user.isSuperAdmin" :to="`/utenti/${utente.id}`" class="cursor-pointer">
									<UButton icon="lucide:pencil" color="warning" variant="ghost" />
								</NuxtLink>
							</template>
						</UCard>
						<UButton v-if="utentiAssociabiliFiltrati.length > 10" variant="solid" size="lg"
							class="max-w-44 col-span-2 mt-5 place-self-center btn"
							:trailing-icon="mostraTuttiAssociabili ? 'lucide:circle-minus' : 'lucide:circle-plus'"
							@click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
							{{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
						</UButton>
					</div>
				</template>
			</template>
		</UAccordion>

		<div v-else-if="$device.isDesktop && (utentiAssociati.length || utentiAssociabili.length)"
			class="relative flex flex-row gap-x-10 mt-10">
			<!-- Utenti associati -->
			<div class="w-full flex flex-col justify-start items-center">
				<p class="text-xl font-semibold pb-5 mx-auto">Utenti Associati</p>
				<UInput v-model="filtroAssociati" placeholder="Cerca utente associato..." class="mb-2 w-4/5"
					leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
					<template v-if="filtroAssociati" #trailing>
						<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x" @click="filtroAssociati = ''" />
					</template>
				</UInput>
				<div class="grid grid-cols-2 gap-2.5 mt-5 w-full">
					<UCard
						v-for="utente in utentiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? utentiAssociatiFiltrati.length : 10)"
						:key="utente.id" variant="outline"
						:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:p-1 sm:px-2 flex flex-row items-center justify-between' }">
						<template #header>
							<div class="flex flex-row items-center justify-start gap-1 max-w-11/12">
								<UTooltip :text="utente.data.categoria">
									<div class="size-4">
										<Icon size="16" name="lucide:user-round"
											:class="utente.categoria === 'Utente' ? 'text-default' : utente.categoria === 'Amministratore' ? 'text-warning' : 'text-[#7BA650]'" />
									</div>
								</UTooltip>
								<UTooltip :text="utente.data.email">
									<p class="font-semibold text-base text-ellipsis line-clamp-1 break-all">
										{{ utente.data.email }}
									</p>
								</UTooltip>
							</div>
							<UButton icon="lucide:circle-x" color="error" variant="ghost"
								@click="aggiornaAssociazioni(utente.id, false)" />
						</template>
						<template #default>
							<p class="font-semibold text-sm text-ellipsis line-clamp-1 break-all">
								{{ utente.data?.nome }} {{ utente.data?.cognome }}
							</p>
							<NuxtLink v-if="user.isSuperAdmin" :to="`/utenti/${utente.id}`" class="cursor-pointer">
								<UButton icon="lucide:pencil" color="warning" variant="ghost" />
							</NuxtLink>
						</template>
					</UCard>
					<UButton v-if="utentiAssociatiFiltrati.length > 15" variant="solid" size="lg"
						class="max-w-44 col-span-2 mt-5 place-self-center btn"
						:trailing-icon="mostraTuttiAssociati ? 'lucide:circle-minus' : 'lucide:circle-plus'"
						@click="mostraTuttiAssociati = !mostraTuttiAssociati">
						{{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
					</UButton>
				</div>
			</div>

			<!-- Utenti associabili -->
			<div class="w-full flex flex-col justify-start items-center">
				<p class="text-xl font-semibold pb-5 mx-auto">Utenti Associabili</p>
				<UInput v-model="filtroAssociabili" placeholder="Cerca utente associabile..." class="mb-2 w-4/5"
					leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
					<template v-if="filtroAssociabili" #trailing>
						<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
							@click="filtroAssociabili = ''" />
					</template>
				</UInput>
				<div class="grid grid-cols-2 gap-2.5 mt-5 w-full">
					<UCard
						v-for="utente in utentiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? utentiAssociabiliFiltrati.length : 10)"
						:key="utente.id" variant="outline"
						:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:p-1 sm:px-2 flex flex-row items-center justify-between' }">
						<template #header>
							<div class="flex flex-row items-center justify-start gap-1 max-w-11/12">
								<UTooltip :text="utente.data.categoria">
									<div class="size-4">
										<Icon size="16" name="lucide:user-round"
											:class="utente.categoria === 'Utente' ? 'text-default' : utente.categoria === 'Amministratore' ? 'text-warning' : 'text-[#7BA650]'" />
									</div>
								</UTooltip>
								<UTooltip :text="utente.data.email">
									<p class="font-semibold text-base text-ellipsis line-clamp-1 break-all">
										{{ utente.data.email }}
									</p>
								</UTooltip>
							</div>
							<UButton icon="lucide:circle-plus" color="success" variant="ghost"
								@click="aggiornaAssociazioni(utente.id, true)" />
						</template>
						<template #default>
							<p class="font-semibold text-sm text-ellipsis line-clamp-1 break-all">
								{{ utente.data?.nome }} {{ utente.data?.cognome }}
							</p>
							<NuxtLink v-if="user.isSuperAdmin" :to="`/utenti/${utente.id}`" class="cursor-pointer">
								<UButton icon="lucide:pencil" color="warning" variant="ghost" />
							</NuxtLink>
						</template>
					</UCard>
					<UButton v-if="utentiAssociabiliFiltrati.length > 15" variant="solid" size="lg"
						class="max-w-44 col-span-2 mt-5 place-self-center btn"
						:trailing-icon="mostraTuttiAssociabili ? 'lucide:circle-minus' : 'lucide:circle-plus'"
						@click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
						{{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
					</UButton>
				</div>
			</div>
		</div>

	</div>
</template>
<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui'
import { useRoute } from 'vue-router'

const toast = useToast()
const route = useRoute()
const user = useUserStore()
const loading = ref(true)
const nomeImpianto = ref('')

const utentiAssociati = ref<any[]>([])
const utentiAssociabili = ref<any[]>([])

const mostraTuttiAssociati = ref(false)
const mostraTuttiAssociabili = ref(false)

const filtroAssociati = ref('')
const filtroAssociabili = ref('')

const accordionItems: AccordionItem[] = [
	{ key: 'associati', label: 'Utenti associati', icon: 'ion:ios-link' },
	{ key: 'associabili', label: 'Utenti associabili', icon: 'ion:color-wand-outline' }
]
const openPanels = ref('0')

const utentiAssociatiFiltrati = computed(() =>
	utentiAssociati.value.filter(u =>
		u.data?.nome?.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
		u.data?.cognome?.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
		u.data?.email.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
		u.id.toLowerCase().includes(filtroAssociati.value.toLowerCase())
	)
)

const utentiAssociabiliFiltrati = computed(() =>
	utentiAssociabili.value.filter(u =>
		u.data?.nome?.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
		u.data?.cognome?.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
		u.data?.email.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
		u.id.toLowerCase().includes(filtroAssociabili.value.toLowerCase())
	)
)

const { start, finish } = useLoadingIndicator()
onMounted(async () => {
	start({ force: true })
	try {
		const url = route.params.url
		nomeImpianto.value = await $fetch(`/api/remotegate/impianti/${url}`).then((data: any) => data.nome)
		const associati = await $fetch(`/api/remotegate/impianti/${url}/utenti`, { params: { associati: true } })
		const associabili = await $fetch(`/api/remotegate/impianti/${url}/utenti`, { params: { associati: false } })

		if (Array.isArray(associati)) utentiAssociati.value = associati
		if (Array.isArray(associabili)) utentiAssociabili.value = associabili
	} finally {
		loading.value = false
		finish()
	}
})

async function aggiornaAssociazioni(username: string, associare: boolean) {
	const url = route.params.url
	const body = associare ? { add: [username] } : { del: [username] }
	try {
		const data = await $fetch(`/api/remotegate/impianti/${url}/utenti`, {
			method: 'POST',
			body
		})

		if (data.success) {
			if (associare) {
				const utente = utentiAssociabili.value.find(u => u.id === username)
				if (utente) {
					utentiAssociati.value.push(utente)
					utentiAssociabili.value = utentiAssociabili.value.filter(u => u.id !== username)
					toast.add({ title: 'Associazione riuscita', description: `'${utente.data.email}' associato a '${url}'`, color: 'success', icon: 'ion:checkmark-circle-outline"' })
				}
			} else {
				const utente = utentiAssociati.value.find(u => u.id === username)
				if (utente) {
					utentiAssociabili.value.push(utente)
					utentiAssociati.value = utentiAssociati.value.filter(u => u.id !== username)
					toast.add({ title: 'Dissociazione riuscita', description: `'${utente.data.email}' dissociato da '${url}'`, color: 'success', icon: 'ion:checkmark-circle-outline"' })
				}
			}
		}
	} catch (error: any) {
		console.error("Errore", error?.data?.message ?? error?.message)
		toast.add({
			title: `${associare ? 'Associazione' : 'Dissociazione'} fallita`,
			description: `${error?.data?.message ?? 'Errore sconosciuto'}`,
			icon: 'ion:warning-outline',
			color: 'error'
		})
	}
}
</script>