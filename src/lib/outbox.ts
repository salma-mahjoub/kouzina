import { openDB, type IDBPDatabase } from 'idb'
import type { Op } from './types'

export class Outbox {
  private db: Promise<IDBPDatabase>

  constructor(name = 'recipes-outbox') {
    this.db = openDB(name, 1, {
      upgrade(db) {
        db.createObjectStore('ops', { autoIncrement: true })
      },
    })
  }

  async push(op: Op): Promise<void> {
    await (await this.db).add('ops', op)
  }

  async clear(): Promise<void> {
    await (await this.db).clear('ops')
  }

  async pending(): Promise<Op[]> {
    return (await (await this.db).getAll('ops')) as Op[]
  }

  /**
   * Sends operations in order. A failed photo upload is kept and skipped so it never blocks
   * recipe rows; any other failure stops the drain so ordering is preserved.
   */
  async drain(send: (op: Op) => Promise<void>): Promise<{ sent: number; failed: boolean }> {
    const db = await this.db
    const keys = await db.getAllKeys('ops')
    let sent = 0
    let failed = false
    for (const key of keys) {
      const op = (await db.get('ops', key)) as Op
      try {
        await send(op)
        await db.delete('ops', key)
        sent++
      } catch {
        failed = true
        if (op.kind !== 'photo') break
      }
    }
    return { sent, failed }
  }
}
