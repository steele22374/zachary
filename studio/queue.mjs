// A submission's timestamp is for accounting. Its row order breaks ties even
// when several browsers submit in the same second. Resumes go to the back.
export const waiting="state IN ('Queued','Resuming')"
export const running="state IN ('Building','Testing','Publishing')"
export const inLine=`(${running} OR ${waiting})`
// Each resume gets a fresh rowid. Positions from earlier attempts cannot carry
// over. Newly accepted work follows any explicitly ordered waiting requests.
export const order=`CASE WHEN ${running} THEN 0 ELSE 1 END,
  (SELECT position FROM queue_order o WHERE o.id=jobs.id AND o.ticket=jobs.rowid) NULLS LAST, jobs.rowid`

// Recheck at dispatch: an earlier generation may have used the remaining budget.
const atLimit=`budget<=(SELECT coalesce(sum(usd),0) FROM charges JOIN jobs USING(id)
  WHERE stamp>=unixepoch('now','start of month'))`
// Keep defaults for existing installations without rewriting their settings.
// Both admission and the dashboard use the same UTC windows and counts.
const usage=`SELECT
  coalesce((SELECT daily FROM request_limits WHERE id=1),5) AS dailyLimit,
  coalesce((SELECT monthly FROM request_limits WHERE id=1),30) AS monthlyLimit,
  count(*) FILTER (WHERE stamp>=unixepoch('now','start of day')) AS dailyUsed,
  count(*) AS monthlyUsed
  FROM jobs WHERE stamp>=unixepoch('now','start of month')
    AND (state<>'Canceled' OR EXISTS (SELECT 1 FROM build_steps WHERE build_steps.id=jobs.id))`

export const requestUsage=db=>db.prepare(usage).first()
export const canSubmit=`NOT EXISTS (SELECT 1 FROM parents WHERE paused=1 OR ${atLimit})
  AND EXISTS (SELECT 1 FROM (${usage}) WHERE dailyUsed<dailyLimit AND monthlyUsed<monthlyLimit)`
const editing=`EXISTS (SELECT 1 FROM queue_holds h WHERE h.job=jobs.id AND h.expires>unixepoch())`
export const canStart=`NOT ${editing} AND NOT EXISTS (SELECT 1 FROM parents WHERE paused=1 OR (jobs.state='Queued' AND ${atLimit}))`

export async function blockedReason(db){
  const {reason}=await db.prepare(`SELECT CASE
    WHEN EXISTS(SELECT 1 FROM parents WHERE paused=1) THEN 'A parent paused requests. Try again after they resume.'
    WHEN EXISTS(SELECT 1 FROM parents WHERE ${atLimit}) THEN 'Studio reached the monthly budget. Ask a parent to check the limit.'
    WHEN monthlyUsed>=monthlyLimit THEN 'The monthly request limit ('||monthlyLimit||') has been reached. Ask a parent to check the limit.'
    WHEN dailyUsed>=dailyLimit THEN 'The daily request limit ('||dailyLimit||') has been reached. Ask a parent or try again tomorrow.'
    ELSE 'This request was already submitted.' END AS reason FROM (${usage})`).first()
  return reason
}

const positions=`SELECT jobs.id, state, row_number() OVER (ORDER BY ${order}) AS position,
  CASE WHEN ${editing} THEN 'Being edited' WHEN ${waiting} THEN (SELECT CASE WHEN paused=1 THEN 'Paused by a parent'
    WHEN jobs.state='Queued' AND ${atLimit} THEN 'Waiting for the monthly budget' END FROM parents WHERE id=1) END AS hold
  FROM jobs WHERE ${inLine}`

export async function place(db,id){
  return db.prepare(`SELECT position,hold FROM (${positions}) WHERE id=?`).bind(id).first()
}

// Only the authenticated parent may see the other requests.
export async function queue(db){
  return (await db.prepare(`SELECT q.id,q.state,position,hold,c.game,c.title,c.kind,p.sender,
    CASE WHEN length(p.idea)>85 THEN substr(p.idea,1,84)||'…' ELSE p.idea END AS preview
    FROM (${positions}) q LEFT JOIN charges c USING(id) LEFT JOIN prompt_log p USING(id)
    ORDER BY position`).all()).results
}

// The worker's claim and each parent edit are single conditional writes. If a
// job starts, is canceled or changes neighbors first, reject the stale edit.
export async function changeQueue(db,{action,target,expected,neighbor,direction},reply){
  const valid=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)
  if(!valid(target)||!['Queued','Resuming'].includes(expected))return reply({error:'Select a waiting request.'},400)
  let changed
  if(action==='queue-cancel'){
    changed=await db.prepare(`UPDATE jobs SET state='Canceled',payload=NULL,error=NULL
      WHERE id=? AND state=? AND ${waiting} AND NOT ${editing} RETURNING id`).bind(target,expected).first()
  }else{
    if(!valid(neighbor)||!['up','down'].includes(direction))return reply({error:'Choose a direction and a neighboring request.'},400)
    // Snapshot the current sequence before writing any ranks. No IDs, timestamps,
    // prompts or costs move between requests.
    changed=await db.prepare(`WITH pending AS MATERIALIZED (
        SELECT id,rowid AS ticket,state,row_number() OVER (ORDER BY ${order}) AS n FROM jobs WHERE ${waiting}
      ), pair AS (
        SELECT a.n AS src,b.n AS dest FROM pending a JOIN pending b ON b.n=a.n+?
        WHERE a.id=? AND a.state=? AND b.id=?
      )
      INSERT OR REPLACE INTO queue_order(id,ticket,position)
      SELECT id,ticket,CASE n WHEN src THEN dest WHEN dest THEN src ELSE n END
      FROM pending CROSS JOIN pair RETURNING id`).bind(direction==='up'?-1:1,target,expected,neighbor).first()
  }
  if(!changed)return reply({error:'The queue changed. Check the latest order and try again.'},409)
}
