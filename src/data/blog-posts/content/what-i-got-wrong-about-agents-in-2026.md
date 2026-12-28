In September I wrote that I had left an agent on a UI bug for three days, and that when I checked back it had "burned through a stack of dead ends, kept a running log of what it tried, and was still inside the product." I meant that sentence as good news. Ten weeks later I published a whole post arguing that a running log of attempts is exactly what a stuck agent produces, and that activity is the one signal a loop generates for free.

Reading the September sentence now, I cannot tell whether that run was making progress or circling. The sentence cannot tell either. That is not a small edit. It is the shape of most of what I got wrong this year.

Here is the inversion. My spring and summer posts were about the moment an agent acts. What can it touch, is this answer right, can this action be undone, should this action pause, what got handed across the seam. Every one of those questions is still worth asking. But almost every failure I wrote about in the fall happened between moments: on the second attempt, across many laps of the same loop, in the gap between a read and a write, over weeks of help nobody logged, and over months of grants nobody added up. Agents are rarely dangerous in an instant. They are dangerous over time, and almost none of my early fixes had a clock in them.

This is the last post of the year, so it is a look back at my own claims, not anyone else's. Each section below names something I published, what I believed when I wrote it, and what a later post found instead.

## I Treated Every Action as One Decision Made With Fresh Facts

In July I wrote [Give Your Agent an Undo Button](/blog/give-your-agent-an-undo-button/). The core claim was that "reversibility is not a copy you keep. It is a property of each action the agent can take." Sort every tool by how hard it is to undo, and spend human attention on the red ones. A week later, [Teach Your Agent to Ask for Help](/blog/teach-your-agent-to-ask-for-help/) did the same with four tiers of trust, and in August [The Handoff Is Where Agents Break](/blog/the-handoff-is-where-agents-break/) treated the seam between two agents like an API.

I still think all of that is right. What I missed was that each post judged an action as if it happened once, on facts that were current. In November, [A Retry Is Not a Replay](/blog/a-retry-is-not-a-replay/) broke the first assumption. When an agent retries, it does not resend the same request. It makes a new decision, with less information than the first time, because it no longer knows whether the first attempt landed. A red action that happens twice is two red actions, and the second one was never anyone's decision. That post said it more precisely than I had in July: "Undo assumes you noticed the duplicate. Idempotency means there is no duplicate to notice."

In December, [The Plan Was Right When the Agent Made It](/blog/the-plan-was-right-when-the-agent-made-it/) broke the second. An agent reads the world once, plans against that snapshot, and writes much later. "Minute fifty feels exactly like minute zero, because from inside the context window it is." The seam I had drawn in August ran between two agents. This one runs between an agent and itself an hour earlier.

The embarrassing part is that I had the mechanism in July and scoped it too small. The ask for help post said to hash the proposed action at the pause and recheck it before executing, "so nothing drifts during the approval window." That is a precondition. I applied it to the minutes a human takes to click approve, and not to the much longer stretch an agent spends reasoning before every write. The fall fixes generalize it: key each side effect by intent, freeze the artifact before the write, let one layer own retries, make every write carry the version it assumed, and give every plan an expiry.

## I Budgeted for Cost When the Real Risk Was No Progress

The September post was not careless. [Let It Run for Days](/blog/let-it-run-for-days/) asked for a stop condition, a kill switch, and a budget in time, dollars, and tool calls. "A three-day run without a spend cap is a blank check," I wrote. "Caps are not pessimism. They are how you sleep." It even named context rot and asked for fresh repro evidence on a schedule.

What it did not do was separate spending from moving. [A Stuck Agent Looks Exactly Like a Busy One](/blog/a-stuck-agent-looks-exactly-like-a-busy-one/) made that separation in December, and it is the correction I find most uncomfortable, because a budget like the one I described in September is exactly the kind a loop can run under for hours. As that post put it, a spend cap on an overnight run can allow hours of looping, and when it finally trips "it reads as 'ran out of money,' which hides the real cause."

The fix was not a smaller cap. It was a different definition of progress: a state change outside the agent that the agent cannot produce by talking, fingerprinted after every step, with a no progress budget that trips when the world stops moving. A spend cap answers how much we will pay. A no progress budget answers how long we will watch nothing happen. In September I only had the first question, and I described a pile of dead ends as if it were evidence of the second.

## The Success Rate I Recommended Was Counting a Person

In June, [Agents Fail Quietly](/blog/agents-fail-quietly/) told readers to "score reliability, not vibes," and named end to end success rate as one of the honest numbers. In July the ask for help post placed humans at designed pause points, the handful of high stakes actions where a person has to say yes.

Both posts treated the human as a gate I had chosen to install. Neither one asked about the humans nobody installed. By November, writing [Half the Demos Are Fake Now](/blog/half-the-demos-are-fake-now/), I had found the uncounted person in demos: "The demo that works has a person you stopped counting." It took one more month to admit the same person lives in production. [Your Intervention Rate Is Your Real Success Rate](/blog/your-intervention-rate-is-your-real-success-rate/) argued that every quiet restart, edit, override, and reroute moves a failure out of the metrics and into someone's morning, so the success rate goes up while the system gets more fragile.

So the number I recommended in June was not wrong, but it was not measuring the agent. It was measuring the agent plus whoever was helping it. The better number is unassisted completion, with designed approvals reported separately from the touches that mean something went wrong. And the test I would now apply to any agent metric is the one from that post: would this number still be true the week the most helpful person on the team is out? Time shows up here too. One quiet fix is a favor. A quarter of quiet fixes is a part time job that nobody budgeted.

## Permissions Are Not Designed Once, They Accumulate

This is the one I came closest to getting right. In June, [Agent Permissions Are Product Design](/blog/agent-permissions-are-product-design/) argued for a deliberate permission ladder and even had a section called "Capability Should Expire." Its advice was to "grant the capability for this run. Record why it was granted. Revoke it when the task completes."

What that post did not ask is who does the revoking, and what happens when nobody does. It was about the day you design the ladder. The fifth Agents in Production post, Your Agent Has More Access Than Anyone Approved (December 22), is about what happens after. Its own framing of the gap is better than mine: "That was about the day you build the ladder. This is about month six, when everyone has climbed it and nobody has taken a rung away."

The mechanism it names is an asymmetry. Too little access fails loudly and gets fixed in minutes. Too much access fails silently, and only on the day something uses it. So each grant is approved by a real person for a real reason, and the total is never approved by anyone. In June I treated expiry as a good default to design in. In December I treated it as the only default that survives, because the cost of doing nothing has to remove access rather than keep it, and the review has to run on a schedule the agent cannot skip, delay, or write.

## What I Will Watch in 2027 Has a Clock in It

None of the early posts need to be retracted. Boundaries, undo, pause points, traces, and structured handoffs are all still load bearing. What changed is that I no longer trust a fix that only describes a single moment. So the questions I want to watch next year are all about duration.

The first claim is that a metric without a window is not a metric. Completion rate, conflict rate, interventions per hundred runs, and unused grants only mean something over a stated period, and the useful comparison is this quarter against last quarter, not this run against the demo.

The second is that every safeguard needs an expiry or a schedule to stay true. A plan expires. A grant expires. A routing override expires. A review runs whether or not anyone remembers it. Anything that depends on a person remembering to undo it will, given enough months, not be undone.

The third is that the longer agents run, the more the second attempt matters relative to the first. As runs stretch from minutes to days, the interesting failures will keep moving into retries, resumptions, and handoffs between a run and its own earlier state. I expect to spend more time on what happens when an agent picks work back up than on what it does the first time.

The last is that the honest record of an agent is its history, not its best run. Half the Demos argued that a receipt is a run someone else can replay. Next year I want to hold my own systems to the longer version of that: a record of what the agent did over months, including every person who helped it and every permission it held without using.

## The Bottom Line

The posts I wrote in the spring and summer were right about the moment an agent acts. The posts I wrote in the fall kept finding that the expensive failures live between those moments, where a retry regenerates, a loop looks like work, a helper goes uncounted, a plan goes stale, and a grant outlives its task.

A boundary tells you what an agent can do once.

A clock tells you what it will have done by the end of the quarter.
