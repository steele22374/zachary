import { metres, verify } from '../src/games/chip-dash/game.ts'
import { nickname } from './nickname.mjs'

// The caller must already be an active family member. Keep one personal
// best per nickname per browser so siblings can share a tablet.
export async function races(db, owner, action, tape, send) {
  await db.exec('CREATE TABLE IF NOT EXISTS chip_dash (owner TEXT,runner TEXT,metres INTEGER,chips INTEGER,tape TEXT,PRIMARY KEY(owner,runner))')
  if (action === 'share') {
    const name = nickname(tape?.name)
    if (!name || !verify(tape)) return send({error:'This run could not be verified.'},400)
    const {version,classic,seed,ticks,taps,chips} = tape
    const saved = await db.prepare(`INSERT INTO chip_dash VALUES (?,?,?,?,?)
      ON CONFLICT(owner,runner) DO UPDATE SET metres=excluded.metres,chips=excluded.chips,tape=excluded.tape
      WHERE excluded.metres>chip_dash.metres OR (excluded.metres=chip_dash.metres AND excluded.chips>chip_dash.chips)
      RETURNING runner`).bind(owner,name.toLowerCase(),metres(ticks),chips,JSON.stringify({version,classic,name,seed,ticks,taps,chips})).first()
    return send({saved:!!saved})
  }
  if (action === 'remove') {
    const removed = await db.prepare('DELETE FROM chip_dash WHERE owner=? AND runner=? RETURNING runner')
      .bind(owner,nickname(tape?.name).toLowerCase()).first()
    return removed ? send({removed:true}) : send({error:'Only the sharing browser can remove this run.'},403)
  }
  if (action !== 'list') return send({},400)
  const {results} = await db.prepare('SELECT tape,owner=? AS mine FROM chip_dash ORDER BY metres DESC,chips DESC,rowid LIMIT 50')
    .bind(owner).all()
  return send({entries:results.map(row=>({...JSON.parse(row.tape),mine:!!row.mine}))})
}
