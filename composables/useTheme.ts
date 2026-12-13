import { useDark, useToggle } from '@vueuse/core'

/**
 * One source of truth for the light / dark theme.
 *
 * VueUse's `useDark` is `useColorMode` underneath: same default storage key
 * (`vueuse-color-scheme`), same target (`html`) and same attribute (`class`).
 * The only difference is the class it writes - `useDark` writes `dark` or
 * nothing, `useColorMode` writes `dark` or `light` - so the two agree on state
 * and Tailwind's `darkMode: 'class'` reads the same `dark` class either way.
 * Everything in the app goes through this composable so there is only ever one
 * watcher driving the class.
 */
export const useTheme = () => {
    const isDark = useDark()
    const toggleTheme = useToggle(isDark)
    return { isDark, toggleTheme }
}
