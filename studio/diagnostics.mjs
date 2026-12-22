// Only fixed labels and validated numbers reach either status UI. Never display
// upstream response bodies, raw exceptions, source text or generated filenames.
export class BuildIssue extends Error {}

const reasons={
  'No patch':'Expected between 1 and 40 file changes. Try a smaller request.',
  'Invalid file':'Use a plain .tsx, .ts or .css filename inside this game. Studio owns index.ts.',
  'Ambiguous patch':'An edit could not find one unique match. Retry with the latest source.',
  'Restricted edit':'Generated code used a restricted operation or external resource. Request self-contained graphics and local controls.',
  'Missing game':'The response did not create Game.tsx.',
  'Game too large':'The game exceeds the 140,000 character input limit. Split the game before editing.',
  'Unknown game':'The target folder changed or the repository listing was incomplete. Check the current game.',
  'Unexpected menu':'The game list in src/menu/games.ts no longer matches the expected format.',
  'Incomplete generation':'The model did not finish its response. Try a smaller feature.',
  'Invalid idea':'Check the idea length and target game.',
  'Invalid game':'Check the title and creator.'
}

export function describe(error,stage){
  if(error instanceof BuildIssue)return error.message
  if(Object.hasOwn(reasons,error.message))return reasons[error.message]
  if(/^GitHub \d{3}$/.test(error.message)){
    const hint={
      401:'Check the Studio GitHub token and its expiration.',
      403:'Check GitHub rate limits and Studio token permissions for this operation.',
      404:'Check repository access, the requested file and branch.',
      409:'GitHub reported a conflict. Check for newer changes.',
      422:'GitHub rejected the request. Check for an existing branch or pull request.'
    }[error.message.slice(-3)]
    return error.message+'. '+(hint||'Check the repository and GitHub service status.')
  }
  return stage+' stopped unexpectedly. Check the service connection and Worker logs.'
}

export async function diagnosticTables(db){
  await db.exec('CREATE TABLE IF NOT EXISTS queue_holds (job TEXT PRIMARY KEY,token TEXT,expires INTEGER)')
  await db.exec('CREATE TABLE IF NOT EXISTS queue_order (id TEXT PRIMARY KEY,ticket INTEGER,position INTEGER)')
  await db.exec('CREATE TABLE IF NOT EXISTS build_steps (id TEXT PRIMARY KEY,stage TEXT,updated INTEGER,run INTEGER,restarted INTEGER,resumes INTEGER DEFAULT 0)')
  await db.exec('CREATE TABLE IF NOT EXISTS saved_edits (id TEXT PRIMARY KEY,edits TEXT,base TEXT,commit_sha TEXT,expires INTEGER)')
}

export async function step(db,job,stage,run=null){
  job.stage=stage
  await db.prepare(`INSERT INTO build_steps(id,stage,updated,run) VALUES (?,?,unixepoch(),?)
    ON CONFLICT(id) DO UPDATE SET stage=excluded.stage,updated=excluded.updated,run=excluded.run`)
    .bind(job.id,stage,Number.isSafeInteger(run)?run:null).run()
}

export async function resume(db,id,reply){
  if(typeof id!=='string')return reply({error:'Choose a saved build.'},400)
  // Reuse the same job, cost and original request. No model call or quota reset.
  const claimed=await db.prepare(`UPDATE jobs SET state='Resuming',error=NULL,rowid=(SELECT max(rowid)+1 FROM jobs)
    WHERE id=? AND state IN ('Needs attention','Timed out') AND pr IS NULL
    AND EXISTS(SELECT 1 FROM saved_edits s JOIN prompt_log p USING(id)
      WHERE s.id=jobs.id AND s.expires>unixepoch() AND p.flag IS NULL AND p.decision IS NULL)
    AND NOT EXISTS(SELECT 1 FROM parents WHERE paused=1)
    RETURNING id`).bind(id).first()
  if(!claimed)return reply({error:'Saved build unavailable or builds paused. Reopen the dashboard to refresh.'},409)
  return reply({saved:true})
}
