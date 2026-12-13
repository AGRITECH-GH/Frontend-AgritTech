import { Component } from "react";
import * as Sentry from "@sentry/react";
import { logger } from "@/lib/logger";
import { isChunkLoadError, reloadForNewVersion } from "@/lib/chunkErrors";

const BUTTON = "rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90";
const LINK = "rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface";

/**
 * Shows a way out instead of a blank screen when its children crash.
 * Give it a `resetKey` (such as the address) to clear the error when that
 * key changes. A page whose code failed to download after a new deploy
 * reloads once by itself, then offers to reload.
 */
export class ErrorBoundary extends Component {
  state = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error) {
    return { error };
  }

  static getDerivedStateFromProps(props, state) {
    if (props.resetKey !== state.resetKey) return { error: null, resetKey: props.resetKey };
    return null;
  }

  componentDidCatch(error, errorInfo) {
    if (isChunkLoadError(error) && reloadForNewVersion()) return;
    logger.error("ErrorBoundary caught:", error, errorInfo);
    Sentry.captureException(error, { extra: errorInfo });
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    const isNewVersion = isChunkLoadError(error);

    return (
      <div role="alert" className="flex min-h-[400px] flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-base font-semibold text-foreground">
          {isNewVersion ? "FarmBridge has been updated" : "Something went wrong"}
        </p>
        <p className="text-sm text-muted">
          {isNewVersion
            ? "Reload the page to get the latest version."
            : import.meta.env.DEV
              ? error.message
              : "Try again, or reload the page if it keeps happening."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {isNewVersion ? (
            <button type="button" onClick={() => window.location.reload()} className={BUTTON}>
              Reload page
            </button>
          ) : (
            <button type="button" onClick={this.handleReset} className={BUTTON}>
              Try again
            </button>
          )}
          {/* A plain link: this screen may be outside the router */}
          <a href="/marketplace" className={LINK}>
            Go to marketplace
          </a>
        </div>
      </div>
    );
  }
}
