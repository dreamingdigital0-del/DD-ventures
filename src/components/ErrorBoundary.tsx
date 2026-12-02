import React from 'react'

type Props = { children: React.ReactNode; fallback?: React.ReactNode; onError?: () => void }

/** Keeps a failure in one subtree (e.g. the intro) from taking the whole site down. */
export class ErrorBoundary extends React.Component<Props, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError?.()
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
