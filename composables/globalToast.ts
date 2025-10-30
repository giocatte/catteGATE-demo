export const useGlobalToast = () => {
  const setToast = (color: 'success' | 'error' | 'warning', title: string, description?: string, icon?: string) => {
    const toast = useToast()
    toast.add({
      color: color,
      title: title,
      description: description ? description : undefined,
      icon: icon ? icon : color === 'error' ? 'ion:warning-outline' : 'lucide:circle-check'
    })
  }
  return { setToast }
}
