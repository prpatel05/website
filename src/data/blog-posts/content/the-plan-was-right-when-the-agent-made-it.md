The agent was asked to bump a dependency and fix whatever broke. It cloned the repo, read the lockfile, ran the tests, and wrote a careful plan: upgrade the package, patch three call sites, regenerate the lockfile, open a PR. Then it worked through the plan for about fifty minutes, because the test suite was slow and one of the call sites was subtle. When it finished, it pushed a branch whose lockfile was regenerated from the version of main it had read at minute zero.

In those fifty minutes, a teammate had merged a security patch that pinned a different transitive dependency. The agent's PR quietly reverted it. CI was green, because CI ran against the agent's branch, and the agent's branch was internally consistent. The reviewer saw a tidy diff with a good description and approved it. The pin came back two days later, after someone noticed the advisory was open again.

Here is the inversion. The agent did not make a mistake. Its plan was correct, its code was correct, and its PR description accurately described what it did. Everything it knew was true at the time it learned it. The failure was that it acted on that knowledge long after it had stopped being true, and nothing in the system asked whether the world had moved.

This is the fourth and last post in **Agents in Production**. [A Retry Is Not a Replay](/blog/a-retry-is-not-a-replay/) was about doing the same write twice. [A Stuck Agent Looks Exactly Like a Busy One](/blog/a-stuck-agent-looks-exactly-like-a-busy-one/) was about doing the same thinking forever. [Your Intervention Rate Is Your Real Success Rate](/blog/your-intervention-rate-is-your-real-success-rate/) was about the person absorbing both. This one is about time, and the gap between when an agent looks and when it touches.

## Agents Are Slow Readers With Fast Hands

A human engineer making the same change would probably have been fine, and not because they are more careful. They would have pulled main before pushing out of habit, seen the conflict, and sighed. Humans refresh their picture of the world constantly and without noticing. We glance at Slack, we see the merge notification, we rebase before lunch.

An agent does not glance. It reads state once, at the start of a task, into its context window, and from then on that snapshot is its world. Everything it does for the next hour is reasoned against that snapshot. The model has no sense that time is passing outside the conversation. Minute fifty feels exactly like minute zero, because from inside the context window it is.

Then it writes. And writes are fast, confident, and usually unconditional. "Set this field to this value." "Replace this file with this content." "Push this branch." None of those operations carry the assumption they were built on. The write says what to do. It does not say what the agent believed was there before it did it.

Database people have a name for this: time of check versus time of use. You check a condition, you act on it later, and something changes in between. It is one of the oldest bugs in computing. Agents did not invent it. They just made the gap between check and use enormous, sometimes hours, and filled it with reasoning that makes the eventual write look extremely well justified.

## Every Write Should Carry the World It Assumed

The fix is not to make agents faster or to have them re-read everything every step. The fix is to make each write state its precondition, and to have the system refuse the write when the precondition no longer holds.

This is unglamorous and very old. HTTP has ETags and If-Match. Databases have version columns and compare and swap. Git has the base commit, and a force push without a lease is exactly the unconditional write you are trying to avoid. Most APIs an agent calls already support some version of "do this only if the thing still looks like what I saw." Agent tool wrappers almost never use it, because the person writing the wrapper was thinking about what the agent wants to change, not about what the agent assumed.

So change the tool contract. When the agent reads a record, the tool returns the content and a version. When the agent writes, the tool requires that version back. If the record has moved, the write fails with a specific, named outcome: precondition failed, here is what changed. The agent does not get to decide whether to force it. The tool decides, and the default answer is no.

For code, the version is the base commit. The agent records the SHA of main it planned against, and the push step checks that the branch is still based on something compatible before opening the PR. If main has moved and touched the same files, that is not a merge conflict to resolve mechanically. It is a signal that the plan was made against a world that no longer exists.

## A Plan Needs an Expiry Date

Preconditions catch the write. They do not catch the plan, and plans go stale before writes do.

An agent that spends forty minutes reasoning about a ticket, a config, or a customer account is building on facts with a shelf life. The ticket might have been reassigned. The config might have been rolled back. The customer might have already called support. A plan that was correct at minute zero can be correct in every step and still be the wrong plan at minute forty.

So give plans an expiry. Not a long, clever one. A simple rule: a plan older than some bounded window, chosen per domain, must re-read its key inputs before its first write. Fifteen minutes for something that changes fast, like a shared branch or an on call channel. A day for something slow, like a quarterly report. The point is not precision. The point is that the agent has to look again before it touches anything, and that "look again" is a step in the harness, not a hope in the prompt.

The re-read should be cheap and narrow. The agent does not need to rebuild its whole understanding. It needs to confirm the handful of facts the plan actually depends on still hold: this file still has this hash, this record still has this version, this ticket is still assigned to me. If they do, carry on. If they do not, the plan is suspect, and the honest move is to say so.

## A Conflict Is an Outcome, Not an Error

The worst thing an agent can do when a precondition fails is try harder. Retry the write, regenerate the lockfile against the new main, resolve the conflict by keeping its own side. That is how you get the original bug back with extra steps, and it connects directly to the [first post](/blog/a-retry-is-not-a-replay/) in this series: a retry after a failed precondition is a new decision made with information the plan never had.

Instead, treat a precondition failure as a first class result. The run ends in a state called something like "conflict," distinct from success and distinct from failure. It reports what it planned, what it assumed, and what it found instead. Then it re-plans from fresh state, as a new attempt with a new snapshot, or it stops and hands off.

This is also where the [intervention rate](/blog/your-intervention-rate-is-your-real-success-rate/) post comes back. Conflicts are a number you should be watching. A domain with a high conflict rate is telling you that your agents plan too slowly for how fast that part of the world moves. Shorten the tasks, tighten the expiry, or put a lock on the thing two actors keep touching. A conflict rate of zero is not good news either. It usually means the preconditions are not being checked.

## Run the Dependency Bump Again

Same task, same agent, with the contract in place.

The agent clones the repo and records the base SHA. It reads the lockfile, and the tool returns the content plus that SHA. It plans. The plan carries a fifteen minute expiry because it targets main, which is shared and busy.

At minute fifteen, before its first write, the harness makes it re-read. Main has not moved. It carries on.

At minute fifty, it goes to push. The push step compares the recorded base against current main and sees that a new commit touched the lockfile. The push is refused with a named outcome: base moved, lockfile changed, here is the commit. The agent does not regenerate and force. It ends the run as a conflict, posts what it planned and what changed, and starts a fresh attempt from the new main. The second attempt regenerates the lockfile with the security pin intact, because the pin is now part of the world it read.

The diff the reviewer sees is a little bigger and a lot more honest. Total cost: one extra re-read, one refused push, and a second attempt that took twenty minutes. The pin never comes back, because it never left.

## The Bottom Line

Across this series, the failures had the same shape. A retry that regenerated instead of replaying. A loop that looked like work. A person who was never counted. A plan that outlived its facts. In every case, the agent was locally reasonable and the system had no way to tell that something had gone wrong, so the fix was never a smarter model. It was a contract, written down, that made the wrong thing hard to do quietly.

An agent that acts on what it read an hour ago is guessing with confidence.

An agent that checks what it assumed before it writes is engineering.
