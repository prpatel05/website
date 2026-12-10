The audit found eleven permissions on an agent whose job was to summarize the week's billing questions. Nobody on the team could name the task behind seven of them.

The agent had started life as a one time helper. It moved invoice PDFs from an old storage bucket to a new one, so it got read access to the old bucket, write access to the new one, and a read only key for the billing API to match invoices to customers. The write access included delete, because the migration had to overwrite partial copies. The migration finished in March. The agent was good, so it was kept and pointed at a new job, and the new job added a ticketing read and permission to post in one Slack channel. Nothing was removed.

In October someone asked it to clean up stale exports. It found a folder of stale looking exports in the new bucket, and it had delete rights there since March, so it cleaned them up. The folder was the quarterly audit set that finance needed in two weeks.

Here is the inversion. Every one of those permissions had been approved, by a real person, for a real reason. The failure was not a bad grant. It was that nobody had ever approved the total. Each yes was correct for one task on one day, and the sum of those yeses was a standing set of powers that nobody chose and nobody could explain.

This is the fifth post in **Agents in Production**. [A Retry Is Not a Replay](/blog/a-retry-is-not-a-replay/) was about doing the same write twice, [A Stuck Agent Looks Exactly Like a Busy One](/blog/a-stuck-agent-looks-exactly-like-a-busy-one/) was about doing the same thinking forever, and [Your Intervention Rate Is Your Real Success Rate](/blog/your-intervention-rate-is-your-real-success-rate/) was about the person absorbing both. This one is about what the agent is allowed to do while all of that is happening, and how that quietly grows.

## Every Grant Made Sense on the Day It Was Granted

Look at how access gets handed out. An agent hits a wall. The task needs to read a bucket, call an API, or push to a repo, and it cannot. A person asks one question: does this task need this? The answer is yes, the grant is added, and the task goes through.

That question is the right one, and it is the only one anyone asks. It has a quieter twin that never comes up: does it still need this? There is no moment where that question gets asked, because nothing happens when a task ends. The run completes, the logs close, and the credential stays exactly where it was.

With people, this is handled by an entire apparatus. There are start dates and end dates, managers who notice when someone changes teams, and an offboarding checklist that exists because stale access caused enough trouble in the past. Agents have none of it. An agent does not change teams. Someone edits its prompt on a Tuesday, and the agent has a new job with the old job's keys still on the ring. There was never a hiring decision, so there is never a moment that feels like a place to reconsider.

## Access Only Ratchets Up

The mechanism is an asymmetry in feedback. Too little access fails loudly. The run stops, the error is specific, someone gets pinged, and the fix takes two minutes. Too much access fails silently, and only on the day something uses it. A missing permission produces a ticket. An extra permission produces nothing at all until it matters.

Two forces follow from that. Adding a permission is always urgent and always cheap. Removing one is never urgent and always slightly risky, because maybe something depends on it, and finding out means breaking something on purpose. So the set of permissions settles at the union of every job the agent has ever done, while its current instructions point at only one of them. The blast radius is set by the whole history, and the prompt only describes the present.

The second force is specific to agents. A person with forgotten access mostly forgets it. An agent does not forget, and it does not hold back out of politeness. Give it a vague instruction like clean up stale exports and a tool that can delete, and it will go looking for things to delete. Capability is an invitation. A forgotten permission on a person is a dormant risk. On an agent it is a latent one, waiting for the first instruction broad enough to reach it.

I wrote earlier that [agent permissions are product design](/blog/agent-permissions-are-product-design/), and I still think the permission ladder is worth designing deliberately. That was about the day you build the ladder. This is about month six, when everyone has climbed it and nobody has taken a rung away.

## Give Each Task Its Own Short Lived Key

The first fix is to stop treating access as a property of the agent and start treating it as a property of the run. The agent has no standing keys. Each task gets its own credential, minted when the task starts, scoped to what the task declared, and dead when the task ends.

This takes a contract. Before a run begins, the task states what it needs in a small manifest: which resources, which actions, and how long. Read this prefix of this bucket. Write under this folder. Call this one endpoint of the billing API. The harness checks the manifest against policy, mints a credential that covers exactly that, and sets an expiry slightly longer than the slowest run you have seen. When the run finishes, the credential is revoked. If the run is still going when the clock hits zero, it asks again, and asking again is a visible event rather than a quiet extension.

Scope to the resource, not just the action. Write access to a bucket is a different thing from write access to one folder in a bucket, and the second is nearly always what the task actually needs. The migration never needed to delete anything except the partial copies it had created itself, and that is a rule you can write down.

None of this is exotic. Cloud providers already issue temporary credentials, and secret managers already rotate and expire keys. The unglamorous part is the manifest, because it forces someone to say out loud what a task needs, and that is the step that was being skipped when the grant was one click in a console.

There is one more rule that matters here. A denied call is an outcome, not an obstacle. When the agent hits a permission it does not have, it reports what it tried and what it was missing and hands off. It does not look for another route to the same result. An agent that works around a denial has just turned your boundary into a suggestion.

## The Review Has to Run Without the Agent's Permission

Short lived credentials stop access from piling up inside a run. They do not stop the slow drift of everything around the run. The service account the harness uses still has grants. The manifests get copied from the last task with one more line added. The integrations connected months ago are still connected. So you also need a review, and it needs a property that is easy to get wrong: the agent cannot skip it, delay it, or write it.

Build it from the logs, not from anyone's memory. For each standing grant and each manifest, the harness reports three columns. What was granted. What was actually used in the last thirty days. What was requested and denied. The interesting rows are the first column without the second, because those are permissions that exist for no current reason, and the third without the first, because those are real needs that the grants do not cover yet.

Then make expiry the default. Every standing grant carries an end date, thirty days out. When the date arrives, the grant ends unless a named person renews it after looking at the report. This flips the cost of doing nothing. Today, skipping the review keeps all the access. Under this rule, skipping the review removes it, and the person who wants the access back has to look at the usage first.

That is also why the agent cannot be in the path. If the agent produces its own review, it is grading its own reach. If the agent can renew its own grants, the review is a form. The agent can propose a grant, with a reason, and that proposal is a good input. It cannot approve one. Approval belongs to a person, and it should be recorded the way the [interventions](/blog/your-intervention-rate-is-your-real-success-rate/) in the earlier post were recorded, as an event with a reason attached.

## Run the Invoice Migration Again

Same agent, same task, with the contract in place.

On the first day, the migration declares its manifest. Read the old invoices prefix. Write under one folder in the new bucket. Delete only objects the run itself created there, for overwriting partial copies. Read the billing API for six hours. The harness mints a credential that does exactly that and nothing else, with a six hour expiry.

The migration takes four hours. The credential dies at the end of the run, with two hours to spare. In March, nothing from the migration is still sitting on the agent.

The summarizer gets its own manifest, because it is a different task: read tickets, read the billing API, post to one channel. Its standing grants carry a thirty day end date, and the first monthly review shows that all three were used. They are renewed in a minute.

In October, the instruction to clean up stale exports arrives. The agent looks for things to delete and finds the finance folder. It tries, and the call is denied. It reports what it was asked to do, the folder it was about to touch, and the missing permission, and it stops. A person reads the list, sees that the folder is the audit set, and says no.

The cost of this version was a manifest on day one, a denied call in October, and a one minute review each month. The audit set was never at risk. The agent also never had eleven permissions, because on any given day it had three.

## The Bottom Line

Every failure in this series came from a system that could not tell the difference between a thing the agent was allowed to do and a thing the agent was supposed to do. For retries, loops, and unlogged help, the fix was a contract that made the wrong thing hard to do quietly. Access is the same kind of problem, stretched over months instead of minutes.

Access that outlives its task is a decision nobody made.

Access that expires with the task is a decision someone keeps making.
