<template>
	<div class="contenitore_main">
		<div class="flex flex-col w-fit">
			<NuxtLink to="/utenti" class="backLink">
				<Icon name="ion:arrow-back" />
				Torna agli utenti
			</NuxtLink>
			<h1 v-if="!loading && !pending" class="title">
				Utente <span class="font-normal italic" v-if="utente?.email">{{ utente.email }}</span>
			</h1>
		</div>
		<div v-if="loading" class="text-center py-4">
			<NuxtImg src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." format="webp" />
		</div>

		<UAccordion v-if="$device.isMobile && impiantiAssociati.length && impiantiAssociabili.length" v-model="openPanels"
			:items="utentiAccordion" :unmount-on-hide="false">
			<template #default="{ item }">{{ item.label }}
				<span
					v-if="item.key === 'associati' && impiantiAssociati.length || item.key === 'associabili' && impiantiAssociabili.length"
					class="text-sm align-baseline text-default/75">
					&NonBreakingSpace;{{ item.key === 'associati' ? impiantiAssociati.length : impiantiAssociabili.length }}
				</span>
			</template>
			<template #body="{ item }">
				<!-- Codice per sezione associati -->
				<template v-if="item.key === 'associati'">
					<UInput v-model="filtroAssociati" placeholder="Cerca impianto associato..." class="mb-4 w-full"
						leading-icon="i-lucide-search" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
						<template v-if="filtroAssociati" #trailing>
							<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
								@click="filtroAssociati = ''" />
						</template>
					</UInput>
					<div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5 w-[98%]">
						<UChip
							v-for="impianto in impiantiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? impiantiAssociatiFiltrati.length : 10)"
							:key="impianto.id" :color="impianto.online ? 'success' : 'neutral'" :ui="{ base: 'ring-0' }">
							<UCard variant="outline"
								:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:px-2 flex flex-row items-center justify-between' }">
								<template #header>
									<UTooltip :text="impianto.text">
										<p class="font-semibold text-base text-ellipsis line-clamp-1 w-full">{{ impianto.text }}</p>
									</UTooltip>
									<UButton icon="lucide:circle-x" color="error" variant="ghost"
										@click="aggiornaAssociazioni(impianto.id, false)" />
								</template>
								<template #default>
									<p class="font-semibold text-sm text-ellipsis line-clamp-1 w-2/5">{{ impianto.id }}</p>
									<p v-if="impianto.commessa"
										class="font-semibold text-center text-sm text-ellipsis line-clamp-1 w-1/5">
										{{ impianto.commessa }}
									</p>
									<div class="w-2/5 text-right">
										<NuxtImg v-if="impianto.tipo" :src="getImgTipoImpianto(impianto.tipo)"
											:alt="`Immagine ${impianto.tipo}`" class="inline-block" format="webp" />
									</div>
									<NuxtLink v-if="user.isSuperAdmin" :to="`/impianti/${impianto.id}`" class="cursor-pointer">
										<UButton icon="lucide:pencil" color="warning" variant="ghost" />
									</NuxtLink>
								</template>
							</UCard>
						</UChip>
						<UButton v-if="impiantiAssociatiFiltrati.length > 10" variant="solid" size="lg"
							class="max-w-44 col-span-2 mt-5 place-self-center btn"
							:trailing-icon="mostraTuttiAssociati ? 'lucide:circle-minus' : 'lucide:circle-plus'"
							@click="mostraTuttiAssociati = !mostraTuttiAssociati">
							{{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
						</UButton>
					</div>
				</template>

				<!-- Codice per sezione associabili -->
				<template v-else-if="item.key === 'associabili'">
					<UInput v-model="filtroAssociabili" placeholder="Cerca impianto associabile..." class="mb-4 w-full"
						leading-icon="i-lucide-search" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
						<template v-if="filtroAssociabili" #trailing>
							<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
								@click="filtroAssociabili = ''" />
						</template>
					</UInput>
					<div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5 w-[98%]">
						<UChip
							v-for="impianto in impiantiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? impiantiAssociabiliFiltrati.length : 10)"
							:key="impianto.id" :color="impianto.online ? 'success' : 'neutral'" :ui="{ base: 'ring-0' }">
							<UCard variant="outline"
								:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:px-2 flex flex-row items-center justify-between' }">
								<template #header>
									<UTooltip :text="impianto.text">
										<p class="font-semibold text-base text-ellipsis line-clamp-1 w-full">{{ impianto.text }}</p>
									</UTooltip>
									<UButton icon="ion:add-circle-outline" color="success" variant="ghost"
										@click="aggiornaAssociazioni(impianto.id, true)" />
								</template>
								<template #default>
									<p class="font-semibold text-sm text-ellipsis line-clamp-1 w-2/5">{{ impianto.id }}</p>
									<p v-if="impianto.commessa"
										class="font-semibold text-center text-sm text-ellipsis line-clamp-1 w-1/5">
										{{ impianto.commessa }}
									</p>
									<div class="w-2/5 text-right">
										<NuxtImg v-if="impianto.tipo" :src="getImgTipoImpianto(impianto.tipo)"
											:alt="`Immagine ${impianto.tipo}`" class="inline-block" format="webp" />
									</div>
									<NuxtLink v-if="user.isSuperAdmin" :to="`/impianti/${impianto.id}`" class="cursor-pointer">
										<UButton icon="lucide:pencil" color="warning" variant="ghost" />
									</NuxtLink>
								</template>
							</UCard>
						</UChip>
						<UButton v-if="impiantiAssociabiliFiltrati.length > 12" variant="solid" size="lg"
							class="max-w-44 col-span-2 mt-5 place-self-center btn"
							:trailing-icon="mostraTuttiAssociabili ? 'lucide:circle-minus' : 'lucide:circle-plus'"
							@click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
							{{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
						</UButton>
					</div>
				</template>
			</template>
		</UAccordion>

		<div v-else-if="!$device.isMobile" class="relative flex flex-row gap-x-10 mt-10">

			<!-- Codice per sezione associati -->
			<div class="w-full flex flex-col justify-start items-center">
				<p class="text-xl font-semibold pb-5 mx-auto">Impianti Associati
					<span v-if="impiantiAssociati.length" class="text-sm align-baseline text-default/75">&NonBreakingSpace;{{
						impiantiAssociati.length }}</span>
				</p>
				<UInput v-model="filtroAssociati" placeholder="Cerca impianto associato..." class="mb-2 w-4/5"
					leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
					<template v-if="filtroAssociati" #trailing>
						<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x" @click="filtroAssociati = ''" />
					</template>
				</UInput>
				<div class="grid grid-cols-2 gap-2.5 mt-5 w-full">
					<UChip
						v-for="impianto in impiantiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? impiantiAssociatiFiltrati.length : 20)"
						:key="impianto.id" size="xl" :color="impianto.online ? 'success' : 'neutral'" :ui="{ base: 'ring-0' }">
						<UCard variant="outline"
							:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:px-2 flex flex-row items-center justify-between' }">
							<template #header>
								<UTooltip :text="impianto.text">
									<p class="font-semibold text-base text-ellipsis line-clamp-1 w-full">{{ impianto.text }}</p>
								</UTooltip>
								<UButton icon="lucide:circle-x" color="error" variant="ghost"
									@click="aggiornaAssociazioni(impianto.id, false)" />
							</template>
							<template #default>
								<p class="font-semibold text-sm text-ellipsis line-clamp-1 w-2/5">{{ impianto.id }}</p>
								<p v-if="impianto.commessa" class="font-semibold text-center text-sm text-ellipsis line-clamp-1 w-1/5">
									{{ impianto.commessa }}
								</p>
								<div class="w-2/5 text-right">
									<NuxtImg v-if="impianto.tipo" :src="getImgTipoImpianto(impianto.tipo)"
										:alt="`Immagine ${impianto.tipo}`" class="inline-block" format="webp" />
								</div>
								<NuxtLink v-if="user.isSuperAdmin" :to="`/impianti/${impianto.id}`" class="cursor-pointer">
									<UButton icon="lucide:pencil" color="warning" variant="ghost" />
								</NuxtLink>
							</template>
						</UCard>
					</UChip>
					<UButton v-if="impiantiAssociatiFiltrati.length > 10" variant="solid" size="lg"
						class="max-w-44 col-span-2 mt-5 place-self-center btn"
						:trailing-icon="mostraTuttiAssociati ? 'lucide:circle-minus' : 'lucide:circle-plus'"
						@click="mostraTuttiAssociati = !mostraTuttiAssociati">
						{{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
					</UButton>
				</div>
			</div>

			<!-- Codice per sezione associabili -->
			<div class="w-full flex flex-col justify-start items-center">
				<p class="text-xl font-semibold pb-5 mx-auto">Impianti Associabili
					<span v-if="impiantiAssociabiliFiltrati.length"
						class="text-sm align-baseline text-default/75">&NonBreakingSpace;{{ impiantiAssociabiliFiltrati.length
						}}</span>
				</p>
				<UInput v-model="filtroAssociabili" placeholder="Cerca impianto associabile..." class="mb-2 w-4/5"
					leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
					<template v-if="filtroAssociabili" #trailing>
						<UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
							@click="filtroAssociabili = ''" />
					</template>
				</UInput>
				<div class="grid grid-cols-2 gap-2.5 mt-5 w-full">
					<UChip
						v-for="impianto in impiantiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? impiantiAssociabiliFiltrati.length : 16)"
						:key="impianto.id" size="xl" :color="impianto.online ? 'success' : 'neutral'" :ui="{ base: 'ring-0' }">
						<UCard variant="outline"
							:ui="{ root: 'w-full', header: 'py-1 sm:px-2 flex flex-row items-center justify-between', body: 'py-1 sm:px-2 flex flex-row items-center justify-between' }">
							<template #header>
								<UTooltip :text="impianto.text">
									<p class="font-semibold text-base text-ellipsis line-clamp-1 w-full">{{ impianto.text }}</p>
								</UTooltip>
								<UButton icon="ion:add-circle-outline" color="success" variant="ghost"
									@click="aggiornaAssociazioni(impianto.id, true)" />
							</template>
							<template #default>
								<p class="font-semibold text-sm text-ellipsis line-clamp-1 w-2/5">{{ impianto.id }}</p>
								<p v-if="impianto.commessa" class="font-semibold text-center text-sm text-ellipsis line-clamp-1 w-1/5">
									{{ impianto.commessa }}
								</p>
								<div class="w-2/5 text-right">
									<NuxtImg v-if="impianto.tipo" :src="getImgTipoImpianto(impianto.tipo)"
										:alt="`Immagine ${impianto.tipo}`" class="inline-block" format="webp" />
								</div>
								<NuxtLink v-if="user.isSuperAdmin" :to="`/impianti/${impianto.id}`" class="cursor-pointer">
									<UButton icon="lucide:pencil" color="warning" variant="ghost" />
								</NuxtLink>
							</template>
						</UCard>
					</UChip>
					<UButton v-if="impiantiAssociabiliFiltrati.length > 12" variant="solid" size="lg"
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

const route = useRoute()
const user = useUserStore()
const username = route.params.username as string
const loading = ref(true)
const impiantiAssociati = ref<any[]>([])
const impiantiAssociabili = ref<any[]>([])
const toast = useToast()

const mostraTuttiAssociati = ref(false)
const mostraTuttiAssociabili = ref(false)

const filtroAssociati = ref('')
const filtroAssociabili = ref('')

const utentiAccordion: AccordionItem[] = [
	{ key: 'associati', label: 'Impianti associati', icon: 'ion:ios-link' },
	{ key: 'associabili', label: 'Impianti associabili', icon: 'ion:color-wand-outline' }
]
const openPanels = ref('0')
// watch([impiantiAssociati, impiantiAssociabili], () => {
// 	openPanels.value === '0' ? openPanels.value = '1' : openPanels.value = '0'
// })
const impiantiAssociatiFiltrati = computed(() =>
	impiantiAssociati.value.filter(i =>
		i.text.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
		i.id.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
		(i.tipo && i.tipo.toLowerCase().includes(filtroAssociati.value.toLowerCase())) ||
		(i.commessa && i.commessa.toLowerCase().includes(filtroAssociati.value.toLowerCase()))
	)
)

const impiantiAssociabiliFiltrati = computed(() =>
	impiantiAssociabili.value.filter(i =>
		i.text.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
		i.id.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
		(i.tipo && i.tipo.toLowerCase().includes(filtroAssociabili.value.toLowerCase())) ||
		(i.commessa && i.commessa.toLowerCase().includes(filtroAssociabili.value.toLowerCase()))
	)
)

const { data: utente, pending, error } = await useAsyncData(() =>
	$fetch<{
		username: string
		nome: string
		cognome: string
		email: string
		categoria: string
		societa: string
		valido: boolean
		usernameresponsabile: string
	}>(`/api/remotegate/utenti/${username}`)
)

const { start, finish } = useLoadingIndicator()
onMounted(async () => {
	start({ force: true })
	const username = route.params.username
	try {
		const associati = await $fetch(`/api/remotegate/utenti/${username}/impianti`, { params: { associati: true } })
		const associabili = await $fetch(`/api/remotegate/utenti/${username}/impianti`, { params: { associati: false } })

		if (Array.isArray(associati)) impiantiAssociati.value = associati
		if (Array.isArray(associabili)) impiantiAssociabili.value = associabili
	} finally {
		loading.value = false
		finish()
	}
})

async function aggiornaAssociazioni(url: string, associare: boolean) {
	const username = route.params.username
	const body = associare ? { add: [url] } : { del: [url] }
	try {
		const res = await $fetch(`/api/remotegate/utenti/${username}/impianti`, {
			method: 'POST',
			body
		})

		if (res.success) {
			if (associare) {
				const impianto = impiantiAssociabili.value.find(i => i.id === url)
				if (impianto) {
					impiantiAssociati.value.push(impianto)
					impiantiAssociabili.value = impiantiAssociabili.value.filter(i => i.id !== url)
					toast.add({ title: 'Associazione riuscita', description: `Impianto '${impianto.text}' associato a '${utente.value?.email}'`, color: 'success', icon: 'ion:checkmark-circle-outline"' })
				}
			} else {
				const impianto = impiantiAssociati.value.find(i => i.id === url)
				if (impianto) {
					impiantiAssociabili.value.push(impianto)
					impiantiAssociati.value = impiantiAssociati.value.filter(i => i.id !== url)
					toast.add({ title: 'Dissociazione riuscita', description: `Impianto '${impianto.text}' dissociato da '${utente.value?.email}'`, color: 'success', icon: 'ion:checkmark-circle-outline"' })
				}
			}
		}
	} catch (error: any) {
		console.log("Errore", error?.data?.message ?? error?.message)
		toast.add({
			title: `${associare ? 'Associazione' : 'Dissociazione'} fallita`,
			description: `${error?.data?.message ?? 'Errore sconosciuto'}`,
			icon: 'ion:warning-outline',
			color: 'error'
		})
	}
}


const getImgTipoImpianto = (tipo: string) => {
	let imgUrl = undefined;
	if (tipo.length) {
		switch (tipo.toLowerCase()) {
			case 'pco web':
				imgUrl = '/images/logo_pweb.png'
				break;
			case 'xweb':
				imgUrl = '/images/logo_xweb.png'
				break;
			case 'plantmanager':
				imgUrl = '/images/logo_plantmanager.png'
				break;
			case 'plantmanager xs':
				imgUrl = '/images/logo_plantmanager_xs.png'
				break;
			case 'plantmanager lt':
				imgUrl = '/images/logo_plantmanager_lt.png'
				break;
			case 'plantmanager ld':
				imgUrl = '/images/logo_plantmanager_ld.png'
				break;
			case 'kis':
				imgUrl = '/images/logo_kis.png'
				break;
			case 'web server':
				imgUrl = '/images/logo_webserver.png'
				break;

			default:
				imgUrl = undefined
				break;
		}
	}
	return imgUrl
}
</script>