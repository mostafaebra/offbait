import { Component } from 'react'
import ErrorAlert from '../ErrorAlert/ErrorAlert'

/** Catches crashes while drawing a page, so the user never sees a blank screen. */
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="container narrow" style={{ paddingBlock: 40 }}>
        <ErrorAlert onRetry={() => window.location.reload()} error={{
          message: 'This page broke.',
          reason: 'Part of it failed to load or display, possibly because the site was just updated.',
          action: 'Reload the page.',
        }} />
      </div>
    )
  }
}
