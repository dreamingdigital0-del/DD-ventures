import { createContext, useContext } from 'react'

/** `active` is true while the cinematic entry is on screen; the hero waits for it before animating in. */
export const IntroContext = createContext({ active: false })
export const useIntro = () => useContext(IntroContext)
