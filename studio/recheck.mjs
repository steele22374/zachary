// Never regenerate or open a second PR when the code already exists.
export async function recheck(env,id,reply,github){
  const db=env.DB
  const reject=error=>reply({error},409)
  if(typeof id!=='string')return reject('Choose a request.')
  const job=await db.prepare(`SELECT j.* FROM jobs j JOIN prompt_log p USING(id)
    WHERE j.id=? AND j.pr IS NOT NULL AND j.state IN ('Needs attention','Timed out')
    AND p.flag IS NULL AND p.decision IS NULL`).bind(id).first()
  if(!job)return reject('This request cannot be restarted.')
  const pr=await github(env,'pulls/'+job.pr)
  if(pr.base.ref!=='main')return reject('Check the target branch on GitHub.')
  if(!pr.merged){
    if(pr.state!=='open')return reject('This pull request was closed. Review it on GitHub.')
    if(pr.mergeable===false)return reject('Resolve the conflict on GitHub first, then retry checks.')
    if(pr.head.sha!==job.sha)return reject('The code has changed. Review and merge it on GitHub, then retry here to verify publication.')
  }
  const sha=pr.merged?pr.merge_commit_sha:job.sha
  const state=pr.merged?'Publishing':'Testing'
  const event=pr.merged?'push':'pull_request'
  const runs=await github(env,'actions/workflows/458744693/runs?event='+event+'&head_sha='+sha)
  const run=runs.workflow_runs[0]
  if(!run)return reject('No checks have started. Check the pull request on GitHub for conflicts or pending approval.')
  if(run.status==='completed'&&run.conclusion!=='success'){
    try{await github(env,'actions/runs/'+run.id+'/rerun-failed-jobs',{})}
    catch{return reject('Could not restart the failed checks. Re-run them in GitHub Actions, then retry here.')}
  }
  const [result]=await db.batch([
    db.prepare(`UPDATE jobs SET state=?,sha=?,error=NULL WHERE id=? AND state=? AND sha=?
      AND NOT EXISTS(SELECT 1 FROM parents WHERE paused=1) RETURNING id`).bind(state,sha,id,job.state,job.sha),
    db.prepare(`UPDATE build_steps SET restarted=unixepoch(),updated=unixepoch(),stage=?,run=?
      WHERE id=? AND changes()=1`).bind(pr.merged?'Verify Cloudflare Pages':'Run GitHub checks',run.id,id)
  ])
  return result.results.length?reply({saved:true}):reject('Builds are paused or this request changed. Refresh and try again.')
}
