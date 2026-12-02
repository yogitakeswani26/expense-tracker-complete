// Simple event bus for real-time updates across pages
type Callback = (data?: any) => void

class EventBus {
  private events: Map<string, Set<Callback>> = new Map()

  subscribe(event: string, callback: Callback) {
    if (!this.events.has(event)) {
      this.events.set(event, new Set())
    }
    this.events.get(event)!.add(callback)

    // Return unsubscribe function
    return () => {
      this.events.get(event)?.delete(callback)
    }
  }

  emit(event: string, data?: any) {
    if (this.events.has(event)) {
      this.events.get(event)!.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error)
        }
      })
    }
  }

  clear(event: string) {
    this.events.delete(event)
  }
}

export const eventBus = new EventBus()

// Event names
export const EVENTS = {
  TRANSACTION_ADDED: 'transaction:added',
  TRANSACTION_DELETED: 'transaction:deleted',
  INCOME_ADDED: 'income:added',
  DATA_CHANGED: 'data:changed'
}
