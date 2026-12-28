---
title: "[4068] Chatting About the Hardest Logic Puzzle Ever"
date: 2019-03-04 16:11:39
updated: 2019-08-02 16:29:15
categories: Math
tags:
  - Math
  - Logic
mathjax: true
---

First off, this isn't clickbait—"The Hardest Logic Puzzle Ever" isn't my title, it's [Wikipedia's](https://en.wikipedia.org/wiki/The_Hardest_Logic_Puzzle_Ever)! The story began one evening when a bunch of exhausted PhD students were grinding through homework together, until [SFLiana](https://www.zhihu.com/people/SFLiana/activities) suddenly pulled out this puzzle—at which point everyone's eyes lit up and homework was immediately abandoned... Most of the heavy lifting was done by [Y. Huang](https://www.zhihu.com/people/y-huang-97/activities) and [SFLiana](https://www.zhihu.com/people/SFLiana/activities); I mainly followed along and digested their solution, which turned out to be so elegant that I had to write it down.

<!-- more -->

## The Puzzle

Three gods sit before you: **True**, **False**, and **Random**.

- **True** always speaks truly.
- **False** always speaks falsely.
- **Random** flips a fair coin after hearing each question to decide whether to speak truly or falsely on that turn.

You don't know which god is which. You are allowed **three yes/no questions**; each time, you state a proposition and pick one god to judge whether it is True or False (`T`/`F`). The gods understand your language perfectly and answer according to their nature, *except* they reply in their own divine language using the words **`X`** and **`Y`**—one means `T` and the other means `F`, and you have no idea which is which!

**Question: Can you determine the identities of all three gods in just three questions?**

## The Solution

The answer is: **Yes.**

In fact, we can prove a surprisingly strong tool first:

<div class="theorem">Theorem
For any statement $Q$, there exists a wrapped statement $\mathrm{P}(Q)$ such that *any* non-random god (or Random on any given coin flip!) answering $\mathrm{P}(Q)$ will—under a fixed dictionary chosen by us—give the exact truth value of $Q$ (Wait: for True and False specifically, *both* give the exact truth value of $Q$!).
</div>

We actually reverse-engineered $\mathrm{P}(Q)$ algebraically! At the time, [Y. Huang](https://www.zhihu.com/people/y-huang-97/activities) somehow recalled that such a wrapper existed, so "we" (i.e. mostly Y. Huang solo) derived $\mathrm{P}(Q)$ from scratch. Consider the pipeline
$$Q\longrightarrow \mathrm{P}(Q)\overset{\text{God}}{\longrightarrow} \{\text{X,Y}\}\overset{\mathrm{I}}{\longrightarrow} \{\text{T,F}\}$$
Here `God` maps a truth value to the god's spoken reply in $\{\text{X,Y}\}$, and $\mathrm{I}$ is *our own* chosen interpretation of the divine words. We want the composite map on truth values
$$\{\text{T,F}\}\overset{\mathrm{P}}{\longrightarrow} \{\text{T,F}\}\overset{\text{God}}{\longrightarrow} \{\text{X,Y}\}\overset{\mathrm{I}}{\longrightarrow} \{\text{T,F}\}$$
to be the identity map $\mathrm{id}$! In symbols, $\mathrm{I}\circ \text{God}\circ \mathrm{P} =\mathrm{id}$. The one thing we know about `God` (for True, False, or Random once the coin has landed!) is that it is a **bijection** between $\{\text{T,F}\}$ and $\{\text{X,Y}\}$: it sends `T` to one of `X,Y` and `F` to the other. Solving for $\mathrm{P}$ formally gives:
$$\mathrm{P}=\text{God}^{-1}\circ \mathrm{I}^{-1}$$

It feels like we're simultaneously done (we have an explicit formula!) and nowhere ($\text{God}^{-1}$?! How do we talk about $\text{God}^{-1}$ when we don't know which god it is or what `X`/`Y` mean?!).

Make two simple observations:

1. $\mathrm{I}$ is **our own choice** of dictionary, so let's just fix one once and for all: $\mathrm{I}(\text{X})=\text{F}$ and $\mathrm{I}(\text{Y})=\text{T}$. In plain English: whenever a god says `Y`, we interpret that as `T`; whenever a god says `X`, we interpret that as `F`.
2. Since every map in $\mathrm{I}\circ \text{God}\circ \mathrm{P}$ is a bijection between two 2-element sets, if it sends `T` to `T`, it *automatically* sends `F` to `F`!

So we only need $\text{God}(\mathrm{P}(\text{T}))=\mathrm{I}^{-1}(\text{T})=\text{Y}$. Now watch closely:

Saying that the proposition $\mathrm{P}(\text{T})$ is true ($\mathrm{P}(\text{T})=\text{T}$) is equivalent—because $\text{God}$ is a bijection!—to saying:
$$\mathrm{P}(\text{T})\iff \mathrm{P}(\text{T})=\text{T} \iff \text{God}(\mathrm{P}(\text{T}))=\text{God}(\text{T}) \iff \text{God}(\text{T})=\text{Y}$$
Aha!! So for $Q = \text{T}$, the statement $\mathrm{P}(\text{T})$ simply says $\text{God}(\text{T})=\text{Y}$—in plain English: **"Your response to a true statement would be `Y`."**

Let's sanity-check this with a truth table—suppose in the divine language `X` actually means `T` and `Y` means `F`:

- **If we ask True:** True's response to truth is `X`, so our statement ("your response to truth is `Y`") is *false*. Being honest, True answers "false" in divine—which is `Y`! Applying our dictionary $\mathrm{I}(\text{Y})=\text{T}$, we recover `T`!
- **If we ask False:** False lies about truth, so False's response to truth really *is* `Y`! Thus our statement is *true*. Being a liar, False answers "false" in divine—which is `Y`! Applying $\mathrm{I}(\text{Y})=\text{T}$, we again recover `T`!

Now replace `T` with *any* proposition $Q$: the wrapped statement $\mathrm{P}(Q)$ is **"Your response to the question '$Q$?' would be `Y`"** (equivalently, "$Q \leftrightarrow (\text{God}(\text{T}) = \text{Y})$"). For example, let $Q$ = "You are the True god," still assuming `X` = `T` and `Y` = `F` in divine:

- **Ask True:** $Q=\text{T}$, and by the algebra above True replies `Y`, which $\mathrm{I}$ decodes as `T`.
- **Ask False:** $Q=\text{F}$. False would normally lie about $Q$ and say `X` ("true"), so our statement ("you would say `Y` to $Q$") is *false*; False lies about our false statement and says `X` ("true"), which our dictionary $\mathrm{I}(\text{X})=\text{F}$ decodes as `F`!
- **Ask Random:** Once Random flips its coin for this turn, Random temporarily acts either like True or like False—and notice *both* True and False decode to `F` on $Q$ = "You are the True god" when they aren't True! Wait: if Random acts like True, $Q=\text{F}$ gives `X` ($\mathrm{I}(\text{X})=\text{F}$); if Random acts like False, $Q=\text{F}$ *also* gives `X` ($\mathrm{I}(\text{X})=\text{F}$)!
  (In this coin-before-answering model, *only* True ever yields `T`, regardless of Random's coin!)

<div class="theorem">Remark
Notice how powerful $\mathrm{P}(Q)$ is: not only does it neutralize whether the god tells the truth or lies, it completely eliminates the unknown vocabulary `X`/`Y`! Even if each god used a *different* private assignment of `X` and `Y`, our single fixed decoder $\mathrm{I}$ would still extract the exact truth value of $Q$!
</div>

## The Generalized (Standard) Version

In the warmup model above, Random flipped a coin to choose *which persona* (True or False) to adopt before evaluating our question—which accidentally allowed our double-negation trick $\mathrm{P}(Q)$ to cancel Random's randomness too! Naturally, Random felt left out and demanded an upgrade: **what if Random simply flips a coin to output `X` or `Y` directly, completely ignoring what you asked?** Now Random conveys zero bits of information. With three questions, can you still identify all three gods?

## Cracking It

Once Random outputs pure noise, we can no longer extract information *from* Random—we have to route around Random! (From now on, every question "$Q$?" below implicitly means asking its wrapped version $\mathrm{P}(Q)$ and decoding via $\mathrm{I}$.)

Label the three gods A, B, and C. Ask **God A** the wrapped question: **"Is B the Random god?"**

- If A is True or False, and B is *not* Random, A's decoded answer is `F`.
- If A is True or False, and B *is* Random, A's decoded answer is `T`.
- If A is Random, A's decoded answer is `T` or `F` at random.

"Wait—both `T` and `F` can happen, what did we learn?!" Look closer!

- **Suppose the decoded answer is `T`:** Then either (i) A is Random, or (ii) A is True/False and B is Random. **In both cases, C is guaranteed NOT to be Random!**
- **Suppose the decoded answer is `F`:** Then either (i) A is Random (in which case B isn't!), or (ii) A is True/False and B is not Random. **In both cases, B is guaranteed NOT to be Random!**

Either way, Question 1 **identifies a specific god (either B or C) who is 100% NOT Random!** Now spend your remaining two wrapped questions on that non-Random god:

1. Ask them who Random is (e.g., "Is A Random?").
2. Ask them whether *they* are the True god ("Are you True?").

Since they are guaranteed to be True or False, $\mathrm{P}(\cdot)$ extracts honest answers to both, uniquely pinning down all three gods!

## An Even Meaner Variant

Notice that the strategy above relies on two freedoms:

- We don't ask all three questions to the same god.
- We are allowed to ask the *same* (non-Random) god two questions.

What if we add stricter rules?

First: *Could you solve it by asking only one god all three questions?* Obviously impossible—if you happen to pick Random, all three answers are coin flips, giving zero information.

Second: *What if you are forced to ask the three gods **one question each** (say A first, then B, then C, or choosing the order dynamically without repeats)?* Our naive intuition was: **No**, because Question 1 only yields "$0.5$ gods' worth" of identity (pinpointing *one* non-Random god). If you are prohibited from asking that known non-Random god twice, consider what happens after asking A first and B second:

1. You got lucky and hit Random on Question 1 (or 2), leaving two non-Random gods for the remaining questions—great!
2. You happened to ask True and False on Questions 1 and 2, leaving **Random** for Question 3!

For example, suppose A = True, B = False, C = Random. Question 1 to A ("Is B Random?") returns `F`, telling us B is not Random. Next we must ask either B or C; naturally we ask B ("Is C Random?"), which returns `T`, revealing that C is Random while `{A, B} = {True, False}`—*except* our single remaining question *must* go to C (Random!), who outputs pure coin-flip noise and cannot distinguish whether `(A, B)` is `(True, False)` or `(False, True)`!

## References

1. [The Hardest Logic Puzzle Ever](https://en.wikipedia.org/wiki/The_Hardest_Logic_Puzzle_Ever)
